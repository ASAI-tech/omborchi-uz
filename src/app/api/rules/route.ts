import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertPerm, assertTenant, writeAudit, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";

/** Tasdiqlash qoidalarini saqlash (har bir o'zgarish auditda avvalgi/yangi qiymat bilan). */
export async function POST(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    await assertPerm(s, "settings.edit");

    const b = await req.json();
    const list: any[] = Array.isArray(b.rules) ? b.rules : [];
    if (!list.length) throw err(422, "VALIDATION", "Qoidalar yuborilmadi");

    let updated = 0;
    for (const r of list) {
      const [row] = await db.select().from(t.approvalRules).where(eq(t.approvalRules.id, Number(r.id)));
      if (!row) continue;
      assertTenant(s, row.institutionId);
      const prev = {
        maxQty: row.maxQty,
        maxAmount: row.maxAmount,
        autoApprove: row.autoApprove,
        requiresSupervisor: row.requiresSupervisor,
        active: row.active,
      };
      const next = {
        maxQty: Math.max(1, Number(r.maxQty ?? row.maxQty)),
        maxAmount: Math.max(0, Number(r.maxAmount ?? row.maxAmount)),
        autoApprove: Boolean(r.autoApprove),
        requiresSupervisor: Boolean(r.requiresSupervisor),
        active: r.active === undefined ? row.active : Boolean(r.active),
      };
      await db.update(t.approvalRules).set(next).where(eq(t.approvalRules.id, row.id));
      await writeAudit({
        institutionId: row.institutionId,
        actor: s.fio,
        actorId: String(s.userId),
        role: s.role,
        action: "Tasdiqlash qoidasi o'zgartirildi",
        target: `${row.code} — ${row.name}`,
        prev: JSON.stringify(prev),
        next: JSON.stringify(next),
        level: "warn",
      });
      updated++;
    }
    return Response.json({ ok: true, updated });
  } catch (e) {
    return jsonResponse(e);
  }
}
