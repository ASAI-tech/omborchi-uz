import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertPerm, writeAudit, uid, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";

/** Mahsulot ro'yxatdan o'tkazish. */
export async function POST(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    await assertPerm(s, "item.create");

    const b = await req.json();
    const name = String(b.name ?? "").trim();
    const sku = String(b.sku ?? "").trim().toUpperCase();
    const qty = Number(b.stock ?? 0);
    const min = Number(b.min ?? 0);
    const price = Number(b.price ?? 0);
    if (!name || !sku) throw err(422, "VALIDATION", "Nom va SKU majburiy");
    if (!Number.isInteger(qty) || qty < 0 || !Number.isInteger(min) || min < 0 || !Number.isInteger(price) || price < 0) {
      throw err(422, "VALIDATION", "Sonli qiymatlar noto'g'ri");
    }
    const kind = ["consumable", "equipment", "maintenance"].includes(b.kind) ? b.kind : "consumable";

    const dup = await db
      .select({ id: t.products.id })
      .from(t.products)
      .where(eq(t.products.sku, sku))
      .limit(1);
    if (dup.length) throw err(409, "SKU_EXISTS", `Bu SKU allaqachon mavjud: ${sku}`);

    const id = uid("p");
    await db.insert(t.products).values({
      id,
      institutionId: s.institutionId,
      warehouseId: b.warehouseId || null,
      sku,
      name,
      category: String(b.category ?? "Boshqa").slice(0, 60),
      kind,
      unit: String(b.unit ?? "dona").slice(0, 24),
      stock: qty,
      min,
      price,
      location: String(b.location ?? "A-00").slice(0, 24),
    });

    await writeAudit({
      institutionId: s.institutionId,
      actor: s.fio,
      actorId: String(s.userId),
      role: s.role,
      action: "Mahsulot qo'shildi",
      target: `${sku} — ${name}`,
      next: JSON.stringify({ stock: qty, min, price, kind }),
    });
    return Response.json({ ok: true, id });
  } catch (e) {
    return jsonResponse(e);
  }
}
