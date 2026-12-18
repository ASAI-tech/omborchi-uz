import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, writeAudit, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

/** Murojaatni ko'rib chiqish — faqat vakolatli tergovchi. */
export async function POST(req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    if (!["super", "director"].includes(s.role)) {
      throw err(403, "FORBIDDEN", "Murojaatlarni ko'rish faqat vakolatli tergovchiga ruxsat etilgan");
    }

    const [row] = await db.select().from(t.reports).where(eq(t.reports.id, Number(id)));
    if (!row) throw err(404, "NOT_FOUND", "Murojaat topilmadi");
    if (row.institutionId !== s.institutionId && s.role !== "super") {
      throw err(403, "TENANT_DENIED", "Boshqa muassasa murojaatiga kirish taqiqlangan");
    }

    const b = await req.json();
    const status = String(b.status ?? row.status);
    if (!["new", "in_review", "resolved"].includes(status)) throw err(422, "VALIDATION", "Noto'g'ri holat");

    const resolution = b.resolution !== undefined ? String(b.resolution).slice(0, 2000) : row.resolution;
    if (status === "resolved" && !resolution) {
      throw err(422, "RESOLUTION_REQUIRED", "Yopishda xulosa majburiy — nima qilindi yozing");
    }

    await db
      .update(t.reports)
      .set({ status, resolution, assignedTo: b.assignedTo ? String(b.assignedTo) : row.assignedTo ?? s.fio, updatedAt: new Date() })
      .where(eq(t.reports.id, row.id));

    await writeAudit({
      institutionId: row.institutionId,
      actor: s.fio,
      actorId: String(s.userId),
      role: s.role,
      action: "Maxfiy murojaat ko'rib chiqildi",
      target: `MR-${String(row.id).padStart(4, "0")}`,
      prev: row.status,
      next: status,
      level: "warn",
      note: "Reportyor shaxsi oshkor qilinmadi",
    });

    return Response.json({ ok: true, status });
  } catch (e) {
    return jsonResponse(e);
  }
}
