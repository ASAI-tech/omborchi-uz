import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertTenant, writeAudit, notify, uid, jsonResponse, err } from "@/lib/server/core";
import { evaluateRequest } from "@/lib/server/rules";

export const dynamic = "force-dynamic";

/** Xodim tomonidan yangi so'rov yaratish — qoidalar serverda tekshiriladi. */
export async function POST(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");

    const body = await req.json();
    const rawLines: any[] = Array.isArray(body.lines) ? body.lines : [];
    if (!rawLines.length) throw err(422, "VALIDATION", "Kamida bitta mahsulot tanlang");

    const ids = Array.from(new Set(rawLines.map((l) => String(l.itemId))));
    const prods = await db
      .select()
      .from(t.products)
      .where(and(eq(t.products.institutionId, s.institutionId), inArray(t.products.id, ids)));
    if (prods.length !== ids.length) {
      throw err(404, "NOT_FOUND", "Ba'zi mahsulotlar topilmadi yoki boshqa muassasaga tegishli");
    }

    const lines = rawLines.map((l) => {
      const p = prods.find((x) => x.id === String(l.itemId))!;
      const qty = Number(l.qty);
      if (!Number.isInteger(qty) || qty < 1 || qty > 1000) {
        throw err(422, "VALIDATION", `Noto'g'ri miqdor: ${p.name}`);
      }
      return { productId: p.id, name: p.name, qty, price: p.price, kind: p.kind as any };
    });

    const ruleRows = await db.select().from(t.approvalRules).where(eq(t.approvalRules.institutionId, s.institutionId));
    const rules = ruleRows.map((r) => ({ id: String(r.id), code: r.code, name: r.name, kind: r.kind, maxQty: r.maxQty, maxAmount: r.maxAmount, autoApprove: r.autoApprove, requiresSupervisor: r.requiresSupervisor, active: r.active }));
    const ev = evaluateRequest(lines, rules, String(body.justification ?? ""));
    if (ev.status === "blocked") throw err(422, "HARD_LIMIT", ev.message);
    if (ev.needsJustification) throw err(422, "JUSTIFICATION_REQUIRED", ev.message);

    const short = lines.filter((l) => (prods.find((p) => p.id === l.productId)?.stock ?? 0) < l.qty);
    if (short.length) {
      throw err(
        422,
        "STOCK_INSUFFICIENT",
        `Zaxira yetarli emas: ${short.map((x) => `${x.name} (qolgan ${prods.find((p) => p.id === x.productId)?.stock})`).join(", ")}`
      );
    }

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(t.requests)
      .where(eq(t.requests.institutionId, s.institutionId));
    const code = `REQ-${new Date().getFullYear()}-${String(Number(count) + 1).padStart(4, "0")}`;
    const now = new Date();
    const status = ev.status === "auto_approved" ? "approved" : "review";
    const location = String(body.location ?? "").slice(0, 160);
    const reason = String(body.reason ?? "").slice(0, 600);
    const justification = String(body.justification ?? "").slice(0, 800);

    const history = [
      { at: now.toISOString(), label: "So'rov yaratildi", by: s.fio, note: [location, reason].filter(Boolean).join(" · ") },
      status === "approved"
        ? { at: now.toISOString(), label: `Avtomatik tasdiqlash (${ev.ruleCodes.join(", ") || "standart"})`, by: "Tizim", note: ev.message }
        : { at: now.toISOString(), label: "Tasdiqlash uchun yuborildi", by: "Tizim", note: ev.message },
    ];

    const id = uid("req");
    await db.insert(t.requests).values({
      id,
      institutionId: s.institutionId,
      code,
      employeeId: s.employeeId || "unknown",
      departmentId: String(body.departmentId || ""),
      location,
      reason,
      justification,
      status,
      priority: body.priority === "high" ? "high" : "odd",
      history: history,
      origin: "live",
    });
    await db.insert(t.requestLines).values(
      lines.map((l) => ({ requestId: id, productId: l.productId, qtyRequested: l.qty, qtyIssued: 0, priceAt: l.price }))
    );

    await writeAudit({
      institutionId: s.institutionId,
      actor: s.fio,
      actorId: String(s.userId),
      role: s.role,
      action: "So'rov yaratildi",
      target: code,
      prev: null,
      next: JSON.stringify({ status, items: lines.map((l) => `${l.qty} × ${l.name}`), amount: ev.totalAmount }),
      txRef: code,
      level: "info",
      note: ev.message,
    });
    await notify(
      s.institutionId,
      `Yangi so'rov: ${code}`,
      `${s.fio}: ${lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}. ${ev.message}`,
      "request",
      ["manager", "director"],
      `NEW-${code}`
    );

    return Response.json({ ok: true, code, status, message: ev.message, amount: ev.totalAmount });
  } catch (e) {
    return jsonResponse(e);
  }
}
