import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { createSession, sessionCookie, verifyPassword, jsonResponse, err } from "@/lib/server/core";
import { DEFAULT_PERMS, type Role } from "@/lib/perms";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const login = String(body.login ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    if (!login || !password) throw err(422, "VALIDATION", "Login va parolni kiriting");

    const [u] = await db.select().from(t.users).where(eq(t.users.login, login));
    if (!u || !verifyPassword(password, u.passwordHash)) {
      throw err(401, "INVALID_CREDENTIALS", "Login yoki parol noto'g'ri");
    }
    if (u.status !== "active") throw err(403, "ACCOUNT_BLOCKED", "Hisob bloklangan — administratorga murojaat qiling");

    const [inst] = await db.select().from(t.institutions).where(eq(t.institutions.id, u.institutionId));
    if (inst && inst.status !== "active") {
      throw err(403, "INSTITUTION_SUSPENDED", "Muassasa faoliyati to'xtatilgan — tizimga kirish taqiqlangan");
    }

    const { token, expires } = await createSession(req, u.id, u.institutionId, u.role as Role);
    const res = Response.json({
      ok: true,
      role: u.role,
      institutionId: u.institutionId,
      perms: DEFAULT_PERMS,
    });
    res.headers.set("Set-Cookie", sessionCookie(token, expires));
    return res;
  } catch (e) {
    return jsonResponse(e);
  }
}
