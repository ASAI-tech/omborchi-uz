import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertTenant, jsonResponse, err } from "@/lib/server/core";
import { buildDataset } from "@/lib/server/derive";
import { DEFAULT_PERMS } from "@/lib/perms";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

/** Rol va muassasa izolyatsiyasi serverda tekshiriladi. */
export async function GET(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    const url = new URL(req.url);
    const wanted = url.searchParams.get("institutionId") || s.institutionId;
    assertTenant(s, wanted);

    const all = await db.select().from(t.institutions);
    const institutions = s.role === "super" ? all : all.filter((i) => i.id === s.institutionId);
    if (!institutions.some((i) => i.id === wanted)) {
      throw err(403, "TENANT_DENIED", "Bu muassasa sizga tegishli emas");
    }

    const dataset = await buildDataset(wanted, s.userId);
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
      institutions,
      dataset,
      perms,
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
    });
  } catch (e) {
    return jsonResponse(e);
  }
}
