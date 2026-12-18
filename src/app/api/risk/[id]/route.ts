import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertPerm, assertTenant, writeAudit, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

/** Risk indikatorini inson ko'rib chiqishi: ochiq → tekshiruvda → yopilgan. */
export async function POST(req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    await assertPerm(s, "risk.close");

    const [row] = await db.select().from(t.riskAlerts).where(eq(t.riskAlerts.id, Number(id)));
    if (!row) throw err(404, "NOT_FOUND", "Risk yozuvi topilmadi");
    assertTenant(s, row.institutionId);

    const b = await req.json();
    const status = String(b.status ?? "");
    if (!["open", "investigating", "closed"].includes(status)) {
      throw err(422, "VALIDATION", "Noto'g'ri holat");
    }
    await db.update(t.riskAlerts).set({ status, updatedAt: new Date() }).where(eq(t.riskAlerts.id, row.id));
    await writeAudit({
      institutionId: row.institutionId,
      actor: s.fio,
      actorId: String(s.userId),
      role: s.role,
      action: "Risk indikatori holati o'zgartirildi",
      target: `${row.code} — ${row.title}`,
      prev: row.status,
      next: status,
      level: status === "closed" ? "info" : "warn",
      note: "Indikator — inson ko'rib chiqishi uchun signal, ayblov emas",
    });
    return Response.json({ ok: true, status });
  } catch (e) {
    return jsonResponse(e);
  }
}
