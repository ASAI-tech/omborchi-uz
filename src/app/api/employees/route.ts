import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertPerm, writeAudit, uid, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";

/** Xodim qo'shish (muassasa doirasida). */
export async function POST(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    await assertPerm(s, "employee.manage");

    const b = await req.json();
    const fio = String(b.fio ?? "").trim();
    const position = String(b.position ?? "").trim();
    const phone = String(b.phone ?? "").trim();
    const departmentId = String(b.departmentId ?? "");
    if (!fio) throw err(422, "VALIDATION", "F.I.Sh. majburiy");
    if (!departmentId) throw err(422, "VALIDATION", "Bo'lim tanlanmagan");

    const [dep] = await db.select({ id: t.departments.id }).from(t.departments).where(eq(t.departments.id, departmentId));
    if (!dep) throw err(404, "NOT_FOUND", "Bo'lim topilmadi");

    const id = uid("e");
    await db.insert(t.employees).values({
      id, institutionId: s.institutionId, departmentId, fio, position, phone,
      joined: new Date().toISOString().slice(0, 10), role: "employee", status: "active",
    });
    await writeAudit({
      institutionId: s.institutionId, actor: s.fio, actorId: String(s.userId), role: s.role,
      action: "Xodim qo'shildi", target: fio, next: JSON.stringify({ position, phone, departmentId }),
    });
    return Response.json({ ok: true, id });
  } catch (e) { return jsonResponse(e); }
}
