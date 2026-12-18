import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, writeAudit, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

/** Muassasani to'xtatish / faollashtirish — faqat super administrator. */
export async function POST(req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    if (s.role !== "super") throw err(403, "FORBIDDEN", "Faqat super administrator bajarishi mumkin");

    const [row] = await db.select().from(t.institutions).where(eq(t.institutions.id, id));
    if (!row) throw err(404, "NOT_FOUND", "Muassasa topilmadi");

    const next = row.status === "active" ? "suspended" : "active";
    await db.update(t.institutions).set({ status: next }).where(eq(t.institutions.id, id));
    if (next === "suspended") await db.delete(t.sessions).where(eq(t.sessions.institutionId, id));

    await writeAudit({ institutionId: row.id, actor: s.fio, actorId: String(s.userId), role: s.role,
      action: next === "suspended" ? "Muassasa to'xtatildi" : "Muassasa faollashtirildi",
      target: row.name, prev: row.status, next, level: "warn" });
    return Response.json({ ok: true, status: next });
  } catch (e) { return jsonResponse(e); }
}
