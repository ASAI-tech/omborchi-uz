import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertPerm, writeAudit, jsonResponse, err } from "@/lib/server/core";
import { DEFAULT_PERMS, isRole, type PermKey } from "@/lib/perms";

export const dynamic = "force-dynamic";

/** Ruxsatlar matritsasini saqlash — muassasa bo'yicha, server ham tekshiradi. */
export async function POST(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    await assertPerm(s, "settings.edit");

    const b = await req.json();
    const perm = String(b.perm ?? "") as PermKey;
    const role = b.role;
    const allowed = Boolean(b.allowed);
    if (!(perm in DEFAULT_PERMS) || !isRole(role)) throw err(422, "VALIDATION", "Noto'g'ri ruxsat");

    const [inst] = await db.select().from(t.institutions).where(eq(t.institutions.id, s.institutionId));
    if (!inst) throw err(404, "NOT_FOUND", "Muassasa topilmadi");
    const current = (inst.perms as Record<string, Record<string, boolean>> | null) ?? {};
    const prevVal = current[perm]?.[role] ?? DEFAULT_PERMS[perm][role];

    const nextMatrix: Record<string, Record<string, boolean>> = { ...current };
    if (!nextMatrix[perm]) nextMatrix[perm] = { ...DEFAULT_PERMS[perm] };
    if (allowed === DEFAULT_PERMS[perm][role]) {
      delete nextMatrix[perm][role];
      if (!Object.keys(nextMatrix[perm]).length) delete nextMatrix[perm];
    } else {
      nextMatrix[perm] = { ...nextMatrix[perm], [role]: allowed };
    }

    await db.update(t.institutions).set({ perms: nextMatrix as any }).where(eq(t.institutions.id, s.institutionId));
    await writeAudit({ institutionId: s.institutionId, actor: s.fio, actorId: String(s.userId), role: s.role,
      action: "Ruxsat o'zgartirildi", target: `${perm} / ${role}`, prev: String(prevVal), next: String(allowed), level: "warn" });
    return Response.json({ ok: true, perms: { ...DEFAULT_PERMS, ...nextMatrix } });
  } catch (e) { return jsonResponse(e); }
}
