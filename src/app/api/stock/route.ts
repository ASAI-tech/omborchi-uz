import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertPerm, assertTenant, writeAudit, notify, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";

/** Kirish (qabul) va inventarizatsiya tuzatishlari — har biri tranzaksiya ID bilan. */
export async function POST(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    const body = await req.json();
    const action = String(body.action ?? "");
    const productId = String(body.productId ?? "");
    const qty = Number(body.qty ?? body.delta ?? 0);
    const reason = String(body.reason ?? "").trim();

    const [prod] = await db.select().from(t.products).where(eq(t.products.id, productId));
    if (!prod) throw err(404, "NOT_FOUND", "Mahsulot topilmadi");
    assertTenant(s, prod.institutionId);

    if (action === "receive") {
      await assertPerm(s, "stock.receive");
      if (!Number.isInteger(qty) || qty < 1) throw err(422, "VALIDATION", "Miqdor 1 dan katta butun son bo'lishi kerak");
      if (!reason) throw err(422, "REASON_REQUIRED", "Kirish sababi (yetkazib beruvchi/hujjat) majburiy");
      const txCode = `KIR-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
      const prev = prod.stock;
      const next = prev + qty;
      await db.update(t.products).set({ stock: next, incoming: prod.incoming + qty }).where(eq(t.products.id, prod.id));
      await db.insert(t.stockMoves).values({
        institutionId: prod.institutionId,
        txCode,
        type: "in",
        productId: prod.id,
        qty,
        prevQty: prev,
        newQty: next,
        reason,
        userId: String(s.userId),
        userName: s.fio,
        warehouseId: prod.warehouseId ?? null,
        origin: "live",
      });
      await writeAudit({
        institutionId: prod.institutionId,
        actor: s.fio,
        actorId: String(s.userId),
        role: s.role,
        action: "Kirish qabul qilindi",
        target: prod.name,
        prev: String(prev),
        next: String(next),
        txRef: txCode,
        note: reason,
      });
      return Response.json({ ok: true, txCode, stock: next });
    }

    if (action === "adjust") {
      await assertPerm(s, "stock.adjust");
      if (!Number.isInteger(qty) || qty === 0) throw err(422, "VALIDATION", "Farq noldan farq qilishi kerak");
      if (!reason) throw err(422, "REASON_REQUIRED", "Tuzatish sababi majburiy (inventarizatsiya bayonnomasi)");
      const txCode = `TZR-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
      const prev = prod.stock;
      const next = Math.max(0, prev + qty);
      await db.update(t.products).set({ stock: next }).where(eq(t.products.id, prod.id));
      await db.insert(t.stockMoves).values({
        institutionId: prod.institutionId,
        txCode,
        type: qty >= 0 ? "in" : "out",
        productId: prod.id,
        qty: Math.abs(next - prev),
        prevQty: prev,
        newQty: next,
        reason: `Inventarizatsiya: ${reason}`,
        userId: String(s.userId),
        userName: s.fio,
        warehouseId: prod.warehouseId ?? null,
        origin: "live",
      });
      await writeAudit({
        institutionId: prod.institutionId,
        actor: s.fio,
        actorId: String(s.userId),
        role: s.role,
        action: "Inventarizatsiya tuzatildi",
        target: prod.name,
        prev: String(prev),
        next: String(next),
        txRef: txCode,
        level: "warn",
        note: reason,
      });
      if (next < prod.min) {
        await notify(prod.institutionId, `Minimal zaxira: ${prod.name}`, `Qolgan ${next}, minimal ${prod.min}.`, "stock", ["manager", "director"], `LOW-${prod.sku}`);
      }
      return Response.json({ ok: true, txCode, stock: next });
    }

    throw err(422, "UNKNOWN_ACTION", "Noma'lum amal");
  } catch (e) {
    return jsonResponse(e);
  }
}
