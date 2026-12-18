import { sql } from "drizzle-orm";
import { db } from "@/db";

export const dynamic = "force-dynamic";

/**
 * Monitoring endpoint (ichki tarmoq uchun).
 * DB kechikishi va asosiy ko'rsatkichlarni qaytaradi — external tooling uchun.
 */
export async function GET() {
  const started = Date.now();
  let dbOk = false;
  let latencyMs = 0;
  let counts: Record<string, number> = {};
  try {
    await db.execute(sql`select 1`);
    dbOk = true;
    latencyMs = Date.now() - started;
    const rows = await db.execute(sql`
      select
        (select count(*) from institutions) as institutions,
        (select count(*) from users) as users,
        (select count(*) from requests) as requests,
        (select count(*) from stock_moves) as moves,
        (select count(*) from audit_log) as audit,
        (select count(*) from risk_alerts) as risks,
        (select count(*) from reports) as reports
    `);
    const r = (rows as any).rows?.[0] ?? (rows as any)[0] ?? {};
    counts = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Number(v)]));
  } catch {
    dbOk = false;
  }

  return Response.json(
    {
      ok: dbOk,
      service: "shaffof-taminot",
      version: "3.0.0",
      db: dbOk ? "up" : "down",
      latencyMs,
      uptimeSec: Math.round(process.uptime()),
      counts,
      checkedAt: new Date().toISOString(),
    },
    { status: dbOk ? 200 : 503, headers: { "Cache-Control": "no-store" } }
  );
}
