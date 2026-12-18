import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, writeAudit, uid, hashPassword, jsonResponse, err } from "@/lib/server/core";
import { isRole } from "@/lib/perms";

export const dynamic = "force-dynamic";

/** Administrator yaratish — faqat super administrator. */
export async function POST(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    if (s.role !== "super") throw err(403, "FORBIDDEN", "Faqat super administrator bajarishi mumkin");

    const b = await req.json();
    const fio = String(b.fio ?? "").trim();
    const login = String(b.login ?? "").trim().toLowerCase();
    const password = String(b.password ?? "");
    const institutionId = String(b.institutionId ?? "");
    const role = b.role;
    if (!fio || !login || !password) throw err(422, "VALIDATION", "F.I.Sh., login va parol majburiy");
    if (password.length < 6) throw err(422, "WEAK_PASSWORD", "Parol kamida 6 ta belgidan iborat bo'lishi kerak");
    if (!isRole(role) || role === "super") throw err(422, "VALIDATION", "Noto'g'ri rol");
    if (!institutionId) throw err(422, "VALIDATION", "Muassasa tanlanmagan");

    const dup = await db.select({ id: t.users.id }).from(t.users).where(eq(t.users.login, login)).limit(1);
    if (dup.length) throw err(409, "LOGIN_EXISTS", `Bu login allaqachon mavjud: ${login}`);

    const deps = await db.select({ id: t.departments.id }).from(t.departments).where(eq(t.departments.institutionId, institutionId));
    const empId = uid("e");
    await db.insert(t.employees).values({
      id: empId, institutionId, departmentId: deps[0]?.id ?? "—", fio,
      position: role === "director" ? "Muassasa direktori" : "Ombor boshqaruvchisi",
      phone: String(b.phone ?? "+998 "), joined: new Date().toISOString().slice(0, 10),
      role, status: "active",
    });
    await db.insert(t.users).values({ institutionId, employeeId: empId, login, passwordHash: hashPassword(password), role, status: "active" });
    await writeAudit({ institutionId, actor: s.fio, actorId: String(s.userId), role: s.role,
      action: "Administrator yaratildi", target: `${login} — ${fio}`, next: JSON.stringify({ role }), level: "warn" });
    return Response.json({ ok: true, login });
  } catch (e) { return jsonResponse(e); }
}
