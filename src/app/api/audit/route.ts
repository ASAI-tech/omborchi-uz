import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertTenant, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";

/**
 * Audit jurnali — faqat o'qish (append-only).
 * Bu yerda UPDATE/DELETE yo'q: tuzatishlar faqat yangi yozuv sifatida qayd etiladi.
 */
export async function GET(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    const url = new URL(req.url);
    const wanted = url.searchParams.get("institutionId") || s.institutionId;
    assertTenant(s, wanted);

    const rows = await db
      .select()
      .from(t.auditLog)
      .where(eq(t.auditLog.institutionId, wanted))
      .orderBy(desc(t.auditLog.createdAt))
      .limit(300);

    return Response.json({
      ok: true,
      rows: rows.map((a) => ({
        id: String(a.id),
        at: a.createdAt.toISOString(),
        actor: a.actor,
        role: a.role,
        action: a.action,
        target: a.target,
        prev: a.prevValue ?? undefined,
        next: a.newValue ?? undefined,
        txRef: a.txRef ?? undefined,
        level: a.level,
        origin: a.origin,
      })),
    });
  } catch (e) {
    return jsonResponse(e);
  }
}
