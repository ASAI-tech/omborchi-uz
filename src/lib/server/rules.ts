import type { ApprovalRule, Item } from "@/lib/data";

export interface EvalLine {
  productId: string;
  name: string;
  qty: number;
  price: number;
  kind: Item["kind"];
}

export interface Evaluation {
  /** auto_approved — qoida bo'yicha avtomatik; review — qo'lda ko'rish kerak; blocked — rad etish shart */
  status: "auto_approved" | "review" | "blocked";
  needsJustification: boolean;
  requiresSupervisor: boolean;
  totalAmount: number;
  overLimitLines: { name: string; qty: number; limit: number }[];
  ruleCodes: string[];
  message: string;
}

const FALLBACK: Record<string, { maxQty: number; maxAmount: number }> = {
  consumable: { maxQty: 10, maxAmount: 500000 },
  equipment: { maxQty: 1, maxAmount: 2000000 },
  maintenance: { maxQty: 6, maxAmount: 800000 },
};

/**
 * Tasdiqlash qoidalari dvigateli:
 *  — oddiy xarjlanuvchi limit doirasida → avtomatik tasdiqlash
 *  — qimmat jihoz → boshqaruvchi (direktor) tasdig'i shart
 *  — limitdan oshiq → qo'shimcha asos (justification) majburiy
 *  — 5 barobardan oshiq miqdor → blok (rad etish shart)
 */
export function evaluateRequest(lines: EvalLine[], rules: ApprovalRule[], justification?: string): Evaluation {
  if (!lines.length) {
    return {
      status: "blocked",
      needsJustification: false,
      requiresSupervisor: false,
      totalAmount: 0,
      overLimitLines: [],
      ruleCodes: [],
      message: "Kamida bitta mahsulot tanlang",
    };
  }

  const active = rules.filter((r) => r.active);
  const ruleCodes: string[] = [];
  const overLimitLines: Evaluation["overLimitLines"] = [];
  let totalAmount = 0;
  let requiresSupervisor = false;
  let blockedMsg = "";
  let autoAll = true;

  for (const l of lines) {
    const kind = l.kind ?? "consumable";
    const rule = active.find((r) => r.kind === kind);
    const fb = FALLBACK[kind] ?? FALLBACK.consumable;
    const maxQty = rule?.maxQty ?? fb.maxQty;
    const maxAmount = rule?.maxAmount ?? fb.maxAmount;
    if (rule) ruleCodes.push(rule.code);

    totalAmount += l.qty * l.price;

    if (l.qty > maxQty * 5) {
      blockedMsg = `"${l.name}" — ${l.qty} dona. Maksimal ${maxQty} donadan ${l.qty / Math.max(maxQty, 1)} barobar ko'p: bunday so'rov avtomatik rad etiladi.`;
    }
    if (l.qty > maxQty || l.qty * l.price > maxAmount) {
      overLimitLines.push({ name: l.name, qty: l.qty, limit: maxQty });
      autoAll = false;
      if (rule?.requiresSupervisor || kind === "equipment") requiresSupervisor = true;
    }
    if (kind === "equipment") requiresSupervisor = true;
    if (rule && !rule.autoApprove) autoAll = false;
  }

  if (blockedMsg) {
    return {
      status: "blocked",
      needsJustification: false,
      requiresSupervisor,
      totalAmount,
      overLimitLines,
      ruleCodes,
      message: blockedMsg,
    };
  }

  const overLimit = overLimitLines.length > 0;

  if (overLimit && !justification?.trim()) {
    return {
      status: "review",
      needsJustification: true,
      requiresSupervisor,
      totalAmount,
      overLimitLines,
      ruleCodes,
      message: `Limitdan oshiq so'rov: ${overLimitLines.map((o) => `${o.name} (${o.qty} > ${o.limit})`).join(", ")}. Qo'shimcha asos (justification) majburiy.`,
    };
  }

  if (overLimit) {
    return {
      status: "review",
      needsJustification: false,
      requiresSupervisor,
      totalAmount,
      overLimitLines,
      ruleCodes,
      message: requiresSupervisor
        ? "Limitdan oshiq / qimmat jihoz — direktor tasdig'i talab qilinadi."
        : "Limitdan oshiq — ombor boshqaruvchisi ko'rib chiqadi.",
    };
  }

  if (autoAll) {
    return {
      status: "auto_approved",
      needsJustification: false,
      requiresSupervisor: false,
      totalAmount,
      overLimitLines,
      ruleCodes,
      message: `Avtomatik tasdiqlandi: ${ruleCodes.join(", ") || "standart"} qoidalari doirasida.`,
    };
  }

  return {
    status: "review",
    needsJustification: false,
    requiresSupervisor,
    totalAmount,
    overLimitLines,
    ruleCodes,
    message: "Qoida bo'yicha qo'lda ko'rib chiqish talab qilinadi.",
  };
}

/* --------------------------- risk indikatorlari -------------------------- */

export interface RiskCandidate {
  code: string;
  level: "high" | "medium" | "low";
  title: string;
  detail: string;
  departmentId?: string;
  ref?: string;
  score: number;
}

const DISCLAIMER =
  " Bu indikator inson ko'rib chiqishi uchun signaldir — o'zi o'zgaruvchi yoki ayblov emas.";

/**
 * Korruptsiya riski indikatorlari (7 ta qoida). Har biri faqat shubhali
 * naqshni ko'rsatadi va avtomatik qaror qabul qilmaydi.
 */
export function detectRisks(input: {
  requests: { id: string; code: string; employeeId: string; deptId: string; status: string; createdAt: string; decidedAt?: string; justification?: string; lines: { qty: number; itemId: string }[]; history: { at: string; label: string }[] }[];
  moves: { id: string; type: string; txCode: string; productId: string; qty: number; date: string; requestId?: string; reason?: string }[];
  items: { id: string; name: string; price: number }[];
}): RiskCandidate[] {
  const out: RiskCandidate[] = [];
  const now = Date.now();
  const priceOf = new Map(input.items.map((i) => [i.id, i.price]));
  const nameOf = new Map(input.items.map((i) => [i.id, i.name]));
  const amount = (r: (typeof input.requests)[number]) =>
    r.lines.reduce((s, l) => s + l.qty * (priceOf.get(l.itemId) ?? 0), 0);

  // 1) Takroriy g'ayrioddiy katta so'rovlar
  input.requests
    .filter((r) => amount(r) > 2_000_000 || r.lines.some((l) => l.qty > 40))
    .slice(0, 5)
    .forEach((r) =>
      out.push({
        code: `LARGE-${r.code}`,
        level: "high",
        title: "G'ayrioddiy katta hajmdagi so'rov",
        detail: `${r.code} — ${amount(r).toLocaleString("ru-RU")} so'mlik buyum so'raldi. O'rtacha so'rovdan sezilarli darajada yuqori.${DISCLAIMER}`,
        departmentId: r.deptId,
        ref: r.code,
        score: 82,
      })
    );

  // 2) Bir xodimdan me'yordan ortiqcha so'rovlar
  const byEmp = new Map<string, typeof input.requests>();
  input.requests.forEach((r) => {
    const arr = byEmp.get(r.employeeId) ?? [];
    arr.push(r);
    byEmp.set(r.employeeId, arr);
  });
  byEmp.forEach((arr, emp) => {
    const recent = arr.filter((r) => now - new Date(r.createdAt).getTime() < 14 * 864e5);
    if (recent.length >= 4) {
      out.push({
        code: `EXCESS-${emp}`,
        level: "medium",
        title: "Bir xodimdan ortiqcha so'rovlar",
        detail: `So'nggi 14 kun davomida ${recent.length} ta so'rov yuborilgan (odatda 1–2 ta). Kontekstni ko'rish tavsiya etiladi.${DISCLAIMER}`,
        departmentId: recent[0].deptId,
        ref: recent[0].code,
        score: 62,
      });
    }
  });

  // 3) Takroriy zaxira tuzatishlari (inventarizatsiya)
  const adjusts = input.moves.filter((m) => m.txCode.startsWith("TZR"));
  const adjByProduct = new Map<string, typeof adjusts>();
  adjusts.forEach((m) => {
    const arr = adjByProduct.get(m.productId) ?? [];
    arr.push(m);
    adjByProduct.set(m.productId, arr);
  });
  adjByProduct.forEach((arr, pid) => {
    if (arr.length >= 2) {
      out.push({
        code: `ADJ-${pid}`,
        level: "medium",
        title: "Takroriy zaxira tuzatishlari",
        detail: `"${nameOf.get(pid) ?? pid}" mahsuloti bo'yicha ${arr.length} marta inventarizatsiya tuzatishi kiritilgan. Mustaqil fizik tekshiruv tavsiya etiladi.${DISCLAIMER}`,
        ref: arr[arr.length - 1].txCode,
        score: 58,
      });
    }
  });

  // 4) Ish vaqtidan tashqarida amaliyot
  input.requests
    .filter((r) => {
      const d = new Date(r.decidedAt ?? r.createdAt);
      const h = d.getHours();
      return h < 8 || h >= 18;
    })
    .slice(0, 4)
    .forEach((r) =>
      out.push({
        code: `OFFHOURS-${r.code}`,
        level: "low",
        title: "Ish vaqtidan tashqarida amaliyot",
        detail: `${r.code} 08:00–18:00 oralig'idan tashqarida rasmiylashtirilgan. Sababni tekshirish maqsadga muvofiq.${DISCLAIMER}`,
        departmentId: r.deptId,
        ref: r.code,
        score: 32,
      })
    );

  // 5) Tez-tez qo'lda chetlab o'tish (override)
  const overrides = input.requests.filter((r) =>
    r.history.some((h) => h.label.toLowerCase().includes("qo'lda tasdiqlash"))
  );
  if (overrides.length >= 2) {
    out.push({
      code: `OVERRIDE-${overrides.length}`,
      level: "medium",
      title: "Qo'lda chetlab o'tishlar ko'paymoqda",
      detail: `${overrides.length} ta so'rov avtomatik qoida o'rniga qo'lda tasdiqlangan. Boshqaruvchi nazorati kuchaytirilishi kerak.${DISCLAIMER}`,
      ref: overrides[overrides.length - 1].code,
      score: 66,
    });
  }

  // 6) Yaqinda berilgan mahsulot bo'yicha takroriy so'rov
  const issued = input.moves.filter((m) => m.type === "out" && m.requestId);
  issued.forEach((m) => {
    const req = input.requests.find((r) => r.id === m.requestId);
    if (!req) return;
    const again = input.requests.find(
      (r) => r.id !== req.id && r.employeeId === req.employeeId && r.lines.some((l) => l.itemId === m.productId) &&
        Math.abs(new Date(r.createdAt).getTime() - new Date(m.date).getTime()) < 48 * 36e5
    );
    if (again) {
      out.push({
        code: `REISSUE-${m.productId}-${req.employeeId}`,
        level: "medium",
        title: "Yaqinda berilgan mahsulot bo'yicha takroriy so'rov",
        detail: `"${nameOf.get(m.productId) ?? m.productId}" 48 soat ichida bir xil xodimdan qayta so'raldi (${req.code} → ${again.code}).${DISCLAIMER}`,
        departmentId: req.deptId,
        ref: again.code,
        score: 60,
      });
    }
  });

  // 7) Tizim va fizik hisob orasidagi farq
  input.moves
    .filter((m) => (m.reason ?? "").toLowerCase().includes("inventar"))
    .slice(0, 5)
    .forEach((m) =>
      out.push({
        code: `DIFF-${m.id}`,
        level: "low",
        title: "Tizim va fizik hisob farqi qayd etilgan",
        detail: `"${nameOf.get(m.productId) ?? m.productId}" bo'yicha ${m.qty} dona farq inventarizatsiya bayonnomasi bilan qayd etildi. Mustaqil tasdiqlanishi shart.${DISCLAIMER}`,
        ref: m.txCode,
        score: 41,
      })
    );

  return out;
}
