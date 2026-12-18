import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, jsonResponse, err } from "@/lib/server/core";
import { DEFAULT_PERMS } from "@/lib/perms";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Sessiya muddati tugagan — qayta kiring");
    const institutions = await db.select().from(t.institutions);
    const [instRow] = await db
      .select({ perms: t.institutions.perms })
      .from(t.institutions)
      .where(eq(t.institutions.id, s.institutionId));
    const ov = (instRow?.perms as Record<string, Record<string, boolean>> | null) ?? {};
    const perms = Object.fromEntries(
      Object.entries(DEFAULT_PERMS).map(([k, v]) => [k, { ...v, ...(ov[k] ?? {}) }])
    );
    return Response.json({
      ok: true,
      user: {
        id: s.userId,
        login: s.login,
        fio: s.fio,
        role: s.role,
        employeeId: s.employeeId,
        position: s.position,
        institutionId: s.institutionId,
        supervision: s.supervision,
      },
      perms,
      institutions:
        s.role === "super"
          ? institutions
          : institutions.filter((i) => i.id === s.institutionId),
      suspended: institutions.filter((i) => i.status !== "active").map((i) => i.id),
    });
  } catch (e) {
    return jsonResponse(e);
  }
}
