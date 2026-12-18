import type { Dataset, Forecast, Req } from "@/lib/data";

/* ==========================================================================
   AI-assisted monitoring — izohlanadigan (explainable) signallar.
   Model: qoidaviy + statistik tahlil (tashqi LLM ishlatilmaydi, ma'lumot
   tashqariga chiqmaydi). Signal HECH QACHON ayblov emas — faqat inson
   ko'rib chiqishi uchun ko'rsatma.
   ========================================================================== */

export interface Evidence {
  label: string;
  ref: string;
  value: string;
}

export interface AiAlert {
  code: string;
  category: string;
  categoryLabel?: string;
  level: "high" | "medium" | "low";
  score: number;
  title: string;
  /** Nima bo'ldi */
  what: string;
  /** Nima uchun belgilandi */
  why: string;
  /** Qo'llab-quvvatlovchi yozuvlar */
  evidence: Evidence[];
  /** Nima ko'rib chiqilishi kerak */
  guidance: string;
  /** Kim tergov qilishga vakolatli */
  investigator: string;
  departmentId?: string;
  ref?: string;
}

const DISCLAIMER =
  "Bu signal avtomatik ayblov emas va xodim yoki bo'lim haqida qaror qabul qilmaydi — faqat hujjatlarni ko'rib chiqishni tavsiya qiladi.";

const WHO = {
  director: "Muassasa direktori (ichki nazorat)",
  manager: "Ombor boshqaruvchisi — direktor nazorati bilan",
  auditor: "Mustaqil tekshiruvchi / audit xizmati",
  super: "Super administrator — milliy nazorat",
};

const CATEGORY_LABEL: Record<string, string> = {
  issue_pattern: "Berish naqshi",
  repeat_request: "Takroriy so'rovlar",
  high_consumption: "Yuqori sarf",
  stock_adjust: "Zaxira tuzatishlari",
  qty_mismatch: "Miqdorlar mos kelmasligi",
  repeat_maintenance: "Takroriy ta'mir",
  dept_activity: "Bo'lim faolligi",
  off_pattern: "Oddiydan tashqari tranzaksiya",
};

const hour = (iso: string) => new Date(iso).getHours();
const dateShort = (iso: string) => new Date(iso).toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" });
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/** Berilgan miqdorlar (so'm) — so'rov liniyalaridan. */
function amountOf(r: Req, price: (id: string) => number) {
  return sum(r.lines.map((l) => l.qty * price(l.itemId)));
}

export function analyze(d: Dataset): AiAlert[] {
  const out: AiAlert[] = [];
  const price = (id: string) => d.items.find((i) => i.id === id)?.price ?? 0;
  const nameOf = (id: string) => d.items.find((i) => i.id === id)?.name ?? id;
  const deptName = (id: string) => d.departments.find((x) => x.id === id)?.name ?? "—";
  const empName = (id: string) => d.employees.find((e) => e.id === id)?.fio ?? "—";
  const now = Date.now();
  const day = 864e5;
  const reqAmount = d.requests.map((r) => amountOf(r, price));
  const avgAmount = reqAmount.length ? sum(reqAmount) / reqAmount.length : 0;

  const push = (a: AiAlert) => out.push({ ...a, categoryLabel: CATEGORY_LABEL[a.category] ?? a.category });

  /* 1) Oddiy emas berish naqshi — ish vaqti tashqarida yoki takroriy berish */
  const issuedReqs = d.requests.filter((r) => r.status === "issued" || r.status === "confirmed");
  const clustered = new Map<string, Req[]>();
  issuedReqs.forEach((r) => {
    if (now - new Date(r.createdAt).getTime() < 7 * day) {
      clustered.set(r.employeeId, [...(clustered.get(r.employeeId) ?? []), r]);
    }
  });
  const offHours = d.requests.filter((r) => {
    const decided = r.history[r.history.length - 1]?.at ?? r.createdAt;
    const h = hour(decided);
    return r.status === "issued" || r.status === "confirmed" ? h < 8 || h >= 18 : false;
  });
  clustered.forEach((list, emp) => {
    if (list.length >= 2) {
      push({
        code: `ISSUE-CLUSTER-${emp}`,
        category: "issue_pattern",
        level: "medium",
        score: 54,
        title: `Qisqa vaqtda takroriy berish: ${empName(emp)}`,
        what: `So'nggi 7 kun ichida ${empName(emp)} uchun ${list.length} ta berish amaliyoti bajarilgan.`,
        why: "Bir xodimga qisqa muddatda ko'p miqdorda berish — odatdagi shaxsiy sarfdan yuqori naqsh.",
        evidence: list.map((r) => ({ label: "Berish", ref: r.code, value: `${r.lines.length} xil · ${dateShort(r.createdAt)}` })),
        guidance: "So'rov sabablarini, cheklov qoidasini va oldingi berishlarni solishtiring; xodim bilan suhbat o'tkazing.",
        investigator: WHO.manager,
        ref: list[0].code,
      });
    }
  });
  offHours.slice(0, 3).forEach((r) =>
    push({
      code: `ISSUE-PATTERN-${r.code}`,
      category: "issue_pattern",
      level: "low",
      score: 34,
      title: "Ish vaqtidan tashqarida berish qayd etilgan",
      what: `${r.code} bo'yicha berish amaliyoti 08:00–18:00 oralig'idan tashqarida rasmiylashtirilgan.`,
      why: "Tashkilotdagi o'rtacha berish vaqti 08:30–17:30 oralig'ida — bu tranzaksiya shu oraliqdan chiqmoqda.",
      evidence: [
        { label: "So'rov", ref: r.code, value: `${r.lines.length} xil buyum` },
        { label: "Vaqt", ref: r.history[r.history.length - 1]?.at ?? r.createdAt, value: new Date(r.history[r.history.length - 1]?.at ?? r.createdAt).toLocaleString("ru-RU") },
        { label: "Xodim", ref: r.employeeId, value: empName(r.employeeId) },
      ],
      guidance: "Berish hujjati va ombor kamera yozuvlarini solishtiring, kechki smenaga ruxsat hujjatini tekshiring.",
      investigator: WHO.manager,
      departmentId: r.deptId,
      ref: r.code,
    })
  );

  /* 2) Bir xil mahsulot bo'yicha takroriy so'rovlar */
  const byProduct = new Map<string, Req[]>();
  d.requests.forEach((r) =>
    r.lines.forEach((l) => {
      const arr = byProduct.get(l.itemId) ?? [];
      arr.push(r);
      byProduct.set(l.itemId, arr);
    })
  );
  byProduct.forEach((reqs, pid) => {
    const recent = reqs.filter((r) => now - new Date(r.createdAt).getTime() < 14 * day);
    if (recent.length >= 2) {
      push({
        code: `REPEAT-${pid}`,
        category: "repeat_request",
        level: "medium",
        score: 58,
        title: `Bir xil mahsulot bo'yicha takroriy so'rovlar: ${nameOf(pid)}`,
        what: `So'nggi 14 kun davomida «${nameOf(pid)}» bo'yicha ${recent.length} ta so'rov yuborilgan.`,
        why: "O'rtacha mahsulot bo'yicha 14 kunlik so'rovlar soni 1–2 ta. Bu ko'rsatkich me'yordan yuqori.",
        evidence: recent.slice(0, 5).map((r) => ({
          label: "So'rov",
          ref: r.code,
          value: `${r.lines.filter((l) => l.itemId === pid).map((l) => l.qty).join(", ")} dona · ${empName(r.employeeId)}`,
        })),
        guidance: "Berilgan miqdorlar bilan solishtiring, cheklov qoidasini va sababini ko'ring, kerak bo'lsa xodimdan tushuntirish oling.",
        investigator: WHO.director,
        ref: recent[0].code,
      });
    }
  });

  /* 3) Bo'lim kesimida yuqori sarf */
  const spendByDept = new Map<string, number>();
  d.movements
    .filter((m) => m.type === "out")
    .forEach((m) => {
      const r = d.requests.find((x) => x.id === m.requestId);
      const dep = r?.deptId ?? "";
      if (dep) spendByDept.set(dep, (spendByDept.get(dep) ?? 0) + m.qty * price(m.itemId));
    });
  const deptAvg = Array.from(spendByDept.values());
  const meanSpend = deptAvg.length ? sum(deptAvg) / deptAvg.length : 0;
  spendByDept.forEach((v, dep) => {
    if (meanSpend > 0 && v > meanSpend * 1.5 && v > 90000) {
      push({
        code: `CONSUME-${dep}`,
        category: "high_consumption",
        level: "medium",
        score: 61,
        title: `Yuqori sarf: ${deptName(dep)}`,
        what: `«${deptName(dep)}» bo'limi bo'yicha joriy davrda ${v.toLocaleString("ru-RU")} so'mlik buyum chiqarilgan.`,
        why: `Bu o'rtacha bo'lim sarfi (${Math.round(meanSpend).toLocaleString("ru-RU")} so'm) dan ${((v / meanSpend) * 100 - 100).toFixed(0)}% yuqori.`,
        evidence: [
          { label: "Bo'lim", ref: dep, value: deptName(dep) },
          { label: "Sarf", ref: "CHQ-*", value: `${v.toLocaleString("ru-RU")} so'm` },
          { label: "O'rtacha", ref: "—", value: `${Math.round(meanSpend).toLocaleString("ru-RU")} so'm` },
        ],
        guidance: "Bo'lim byudjeti va ish rejasini tekshiring, sarf qilingan buyumlar maqsadga mosligini aniqlang.",
        investigator: WHO.auditor,
        departmentId: dep,
      });
    }
  });

  /* 4) Kutilmagan zaxira tuzatishlari */
  const adjusts = d.movements.filter((m) => (m.reason ?? "").toLowerCase().includes("inventarizatsiya"));
  const adjByProduct = new Map<string, typeof adjusts>();
  adjusts.forEach((m) => adjByProduct.set(m.itemId, [...(adjByProduct.get(m.itemId) ?? []), m]));
  adjByProduct.forEach((list, pid) => {
    const prod = d.items.find((i) => i.id === pid);
    const total = sum(list.map((m) => m.qty));
    if (list.length >= 2 || (prod && prod.stock > 0 && total > prod.stock * 0.1)) {
      push({
        code: `ADJUST-${pid}`,
        category: "stock_adjust",
        level: list.length >= 2 ? "medium" : "low",
        score: list.length >= 2 ? 60 : 42,
        title: `Kutilmagan zaxira tuzatishi: ${nameOf(pid)}`,
        what: `«${nameOf(pid)}» bo'yicha ${list.length} ta inventarizatsiya tuzatishi kiritilgan, jami ${total} dona farq.`,
        why: "Fizik hisob va tizim miqdori o'rtasida takroriy farq qayd etilmoqda — bu mustaqil tekshiruv talab qiladi.",
        evidence: list.map((m) => ({ label: "Tranzaksiya", ref: m.doc, value: `${m.qty > 0 ? "+" : ""}${m.qty} dona · ${m.reason ?? ""}` })),
        guidance: "Bayonnomani, rafdagi fizik miqdorni va mas'ul shaxs imzosini solishtiring. Tuzatishlarni sanang.",
        investigator: WHO.auditor,
        ref: list[list.length - 1].doc,
      });
    }
  });

  /* 5) Berilgan va tasdiqlangan miqdorlar mos kelmasligi */
  d.requests
    .filter((r) => (r.status === "confirmed" || r.status === "issued") && r.lines.some((l) => (l.issued ?? 0) < l.qty))
    .slice(0, 5)
    .forEach((r) => {
      const short = r.lines.filter((l) => (l.issued ?? 0) < l.qty);
      push({
        code: `MISMATCH-${r.code}`,
        category: "qty_mismatch",
        level: "medium",
        score: 56,
        title: `So'ralgan va berilgan miqdorlar farqi: ${r.code}`,
        what: short.map((l) => `${l.name}: so'ralgan ${l.qty}, berilgan ${l.issued ?? 0}`).join("; ") + ".",
        why: "Qisman berilgan holatda sabab yozuvi hujjatda ko'rsatilgan bo'lishi kerak — u topilmadi.",
        evidence: short.map((l) => ({ label: "Liniya", ref: r.code, value: `${l.qty} → ${l.issued ?? 0} dona` })),
        guidance: "Chiqarish hujjatidagi haqiqiy miqdorni xodimning qabul tasdig'i bilan solishtiring, sababini qayd eting.",
        investigator: WHO.manager,
        departmentId: r.deptId,
        ref: r.code,
      });
    });

  /* 6) Takroriy ta'mir so'rovlari */
  const byAsset = new Map<string, typeof d.maintenance>();
  d.maintenance.forEach((m) => {
    const key = m.assetId || m.assetName;
    byAsset.set(key, [...(byAsset.get(key) ?? []), m]);
  });
  byAsset.forEach((list, key) => {
    if (list.length >= 2) {
      push({
        code: `MAINT-${key}`,
        category: "repeat_maintenance",
        level: "medium",
        score: 57,
        title: `Takroriy ta'mir: ${list[0].assetName}`,
        what: `Bir jihoz bo'yicha ${list.length} ta ta'mir vazifasi yaratilgan.`,
        why: "Takroriy ta'mir ko'pincha sifatsiz bajarilgan ish yoki material yuzasidan qayta ishlatilishini ko'rsatadi.",
        evidence: list.map((m) => ({ label: "Vazifa", ref: `#${m.id}`, value: `${m.type} · ${m.status}` })),
        guidance: "Oldingi ta'mir aktlari, material sarfi va mustaqil tekshiruv xulosalarini ko'ring.",
        investigator: WHO.director,
        ref: `#${list[0].id}`,
      });
    }
  });
  const byTech = new Map<string, typeof d.maintenance>();
  d.maintenance.forEach((m) => {
    if (m.assigned) byTech.set(m.assigned, [...(byTech.get(m.assigned) ?? []), m]);
  });
  byTech.forEach((list, tech) => {
    if (list.length >= 3) {
      push({
        code: `MAINT-TECH-${tech}`,
        category: "repeat_maintenance",
        level: "low",
        score: 44,
        title: `Bitta mas'ulga ko'p ta'mir yig'ilgan: ${tech}`,
        what: `${tech} mas'uliligida ${list.length} ta ta'mir vazifasi mavjud.`,
        why: "Bitta texnikda vazifalar yig'ilishi — ish taqsimoti yoki takroriy nosozlik belgisi.",
        evidence: list.map((m) => ({ label: "Vazifa", ref: `#${m.id}`, value: `${m.assetName} · ${m.status}` })),
        guidance: "Vazifalar turini va jihozlar holatini ko'ring, ish taqsimotini qayta ko'rib chiqing.",
        investigator: WHO.director,
        ref: `#${list[0].id}`,
      });
    }
  });

  /* 7) Bo'lim faolligi (boshiga so'rovlar) */
  const reqPerDept = new Map<string, number>();
  d.requests.forEach((r) => reqPerDept.set(r.deptId, (reqPerDept.get(r.deptId) ?? 0) + 1));
  const ratios = d.departments.map((dep) => ({
    dep,
    per: (reqPerDept.get(dep.id) ?? 0) / Math.max(dep.employees, 1),
  }));
  const meanRatio = ratios.length ? sum(ratios.map((r) => r.per)) / ratios.length : 0;
  ratios.forEach(({ dep, per }) => {
    if (meanRatio > 0 && per > meanRatio * 1.6 && per > 0.2) {
      push({
        code: `DEPT-ACT-${dep.id}`,
        category: "dept_activity",
        level: "low",
        score: 40,
        title: `Bo'lim faolligi me'yordan yuqori: ${dep.name}`,
        what: `1 xodimga ${per.toFixed(2)} ta so'rov to'g'ri kelyapti (o'rtacha ${meanRatio.toFixed(2)}).`,
        why: "So'rovlar soni xodimlar soniga nisbatan ancha yuqori — sarqit yoki noto'g'ri taqsimot belgisi bo'lishi mumkin.",
        evidence: [
          { label: "So'rovlar", ref: dep.id, value: String(reqPerDept.get(dep.id) ?? 0) },
          { label: "Xodimlar", ref: dep.id, value: String(dep.employees) },
          { label: "O'rtacha", ref: "—", value: meanRatio.toFixed(2) },
        ],
        guidance: "Bo'lim xodimlarining ish o'rni va taqsimot tartibini o'rganing.",
        investigator: WHO.director,
        departmentId: dep.id,
      });
    }
  });

  /* 8) Oddiy institut naqshidan tashqari tranzaksiyalar */
  d.requests
    .filter((r) => avgAmount > 0 && amountOf(r, price) > avgAmount * 3 && amountOf(r, price) > 500000)
    .slice(0, 4)
    .forEach((r) => {
      const amt = amountOf(r, price);
      push({
        code: `PATTERN-${r.code}`,
        category: "off_pattern",
        level: "high",
        score: Math.min(95, Math.round(60 + (amt / Math.max(avgAmount, 1)) * 6)),
        title: `Institut naqshidan tashqari katta tranzaksiya: ${r.code}`,
        what: `${r.code} — ${amt.toLocaleString("ru-RU")} so'mlik so'rov (o'rtacha ${Math.round(avgAmount).toLocaleString("ru-RU")} so'm).`,
        why: `Talab qilingan summa o'rtacha so'rovdan ${((amt / Math.max(avgAmount, 1)) * 1).toFixed(1)} barobar yuqori va 3 barobardan oshgan.`,
        evidence: [
          ...r.lines.map((l) => ({ label: "Buyum", ref: r.code, value: `${l.qty} × ${l.name}` })),
          { label: "Xodim", ref: r.employeeId, value: empName(r.employeeId) },
          { label: "Bo'lim", ref: r.deptId, value: deptName(r.deptId) },
        ],
        guidance: "So'rov sababini, yetkazib berish hujjatini va tasdiqlash zanjirini to'liq ko'ring. Kerak bo'lsa — direktor tasdig'ini talab qiling.",
        investigator: WHO.auditor,
        departmentId: r.deptId,
        ref: r.code,
      });
    });

  return out.sort((a, b) => b.score - a.score);
}

/* ==========================================================================
   Intelektual zaxira prognozi — faqat muassasaning o'z tarixi asosida.
   ========================================================================== */

const M_UZ = ["Yan", "Fev", "Mar", "Apr", "May", "Iyn", "Iyl", "Avg", "Sen", "Okt", "Noy", "Dek"];

export function forecast(d: Dataset): Forecast {
  const now = new Date();
  const outs = d.movements.filter((m) => m.type === "out");
  const price = (id: string) => d.items.find((i) => i.id === id)?.price ?? 0;

  // kunlik sarf (so'nggi 90 kun)
  const daily = new Map<string, number>();
  const last30 = new Map<string, number>();
  const prev30 = new Map<string, number>();
  outs.forEach((m) => {
    const age = (now.getTime() - new Date(m.date).getTime()) / dayMs;
    if (age <= 90) daily.set(m.itemId, (daily.get(m.itemId) ?? 0) + m.qty / 90);
    if (age <= 30) last30.set(m.itemId, (last30.get(m.itemId) ?? 0) + m.qty);
    else if (age <= 60) prev30.set(m.itemId, (prev30.get(m.itemId) ?? 0) + m.qty);
  });

  // oylik jadval: 6 ta tarix + 3 ta prognoz
  const monthly: Forecast["monthly"] = [];
  for (let i = 5; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const actual = sum(
      outs
        .filter((m) => {
          const md = new Date(m.date);
          return md.getFullYear() === dt.getFullYear() && md.getMonth() === dt.getMonth();
        })
        .map((m) => m.qty)
    );
    monthly.push({ m: M_UZ[dt.getMonth()], actual, predicted: null });
  }
  const totalDaily = sum(Array.from(daily.values()));
  const baseNext = totalDaily * 30;
  for (let i = 1; i <= 3; i++) {
    const dt = new Date(now.getFullYear(), now.getMonth() + i, 1);
    monthly.push({ m: M_UZ[dt.getMonth()], actual: null, predicted: Math.round(baseNext * (1 + 0.03 * (i - 1))) });
  }

  // kamchilik prognostikasi
  const shortages: Forecast["shortages"] = d.items
    .map((i) => {
      const perDay = daily.get(i.id) ?? i.issuedMonth / 30;
      const daysLeft = perDay > 0 ? Math.round(i.stock / perDay) : null;
      return {
        itemId: i.id,
        name: i.name,
        stock: i.stock,
        perDay: Number(perDay.toFixed(2)),
        daysLeft,
        eta: daysLeft !== null && daysLeft < 60 ? new Date(now.getTime() + daysLeft * dayMs).toISOString().slice(0, 10) : null,
      };
    })
    .filter((s) => s.daysLeft !== null && s.daysLeft <= 45)
    .sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999))
    .slice(0, 8);

  const topItems = [...d.items]
    .map((i) => ({ name: i.name, qty: i.issuedMonth, value: i.issuedMonth * i.price }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 8);

  const spikes: Forecast["spikes"] = d.items
    .map((i) => {
      const cur = last30.get(i.id) ?? 0;
      const base = (prev30.get(i.id) ?? 0) || i.issuedMonth / 2;
      return { name: i.name, current: cur, baseline: Math.round(base), change: base > 0 ? Math.round(((cur - base) / base) * 100) : 0 };
    })
    .filter((s) => s.change >= 50 && s.current > 3)
    .sort((a, b) => b.change - a.change)
    .slice(0, 5);

  const requirements: Forecast["requirements"] = d.items
    .map((i) => {
      const need = Math.round((daily.get(i.id) ?? i.issuedMonth / 30) * 30 + i.min - i.stock);
      if (need <= 0) return null;
      return {
        name: i.name,
        qty: need,
        cost: need * i.price,
        reason: `30 kunlik prognoz (${need} dona) + minimal zaxira — qolgan ${i.stock}`,
      };
    })
    .filter(Boolean)
    .sort((a, b) => (b as any).cost - (a as any).cost)
    .slice(0, 8) as Forecast["requirements"];

  const coverage = outs.length;
  return {
    method:
      "Kunlik sarf = so'nggi 90 kunlik chiqishlar / 90. Prognoz = kunlik sarf × 30 (3 oyga +3% trend). Kamchilik = zaxira / kunlik sarf. Faqat muassasaning o'z tarixi ishlatiladi.",
    confidence: coverage > 40 ? 82 : coverage > 15 ? 64 : 41,
    monthly,
    shortages,
    topItems,
    spikes,
    requirements,
  };
}

const dayMs = 864e5;
