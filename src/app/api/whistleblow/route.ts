import { createHash } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, writeAudit, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";

const INVESTIGATOR = new Set(["super", "director"]);

/**
 * Maxfiy murojaatlar.
 *  — xodim: faqat o'z yozuvlarini ko'radi (reportyor kaliti shifrli)
 *  — tergovchi (super/director): muassasa bo'yicha ro'yxat, reportyor kimligi oshkor qilinmaydi
 */
export async function GET(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");

    const rows = await db
      .select()
      .from(t.reports)
      .where(eq(t.reports.institutionId, s.institutionId))
      .orderBy(desc(t.reports.createdAt));

    if (INVESTIGATOR.has(s.role)) {
      return Response.json({
        ok: true,
        viewer: "investigator",
        rows: rows.map((r) => ({
          id: String(r.id),
          category: r.category,
          title: r.title,
          detail: r.detail,
          anonymous: r.anonymous,
          status: r.status,
          assignedTo: r.assignedTo ?? undefined,
          resolution: r.resolution ?? undefined,
          at: r.createdAt.toISOString(),
          updated: r.updatedAt.toISOString(),
        })),
      });
    }

    // xodim: o'z yozuvi (shifrli kalit orqali) + umumiy holat
    const key = createHash("sha256").update(`${s.institutionId}:${s.userId}`).digest("hex").slice(0, 32);
    const mine = rows.filter((r) => r.reporterKey === key || r.reporterKey === s.employeeId);
    return Response.json({
      ok: true,
      viewer: "own",
      rows: mine.map((r) => ({
        id: String(r.id),
        category: r.category,
        title: r.title,
        status: r.status,
        resolution: r.resolution ?? undefined,
        anonymous: r.anonymous,
        at: r.createdAt.toISOString(),
      })),
    });
  } catch (e) {
    return jsonResponse(e);
  }
}

export async function POST(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");

    const b = await req.json();
    const category = String(b.category ?? "").slice(0, 40);
    const title = String(b.title ?? "").trim().slice(0, 200);
    const detail = String(b.detail ?? "").trim().slice(0, 4000);
    const anonymous = b.anonymous !== false;
    if (!title || !detail) throw err(422, "VALIDATION", "Sarlavha va tavsif majburiy");

    // reportyor kaliti: anonim holatda ham shifrli (to'g'ridan-to'g'ri bog'lanmaydi)
    const reporterKey = anonymous
      ? createHash("sha256").update(`${s.institutionId}:${s.userId}`).digest("hex").slice(0, 32)
      : s.employeeId;

    const [{ id }] = await db
      .insert(t.reports)
      .values({ institutionId: s.institutionId, category, title, detail, anonymous, reporterKey, status: "new" })
      .returning({ id: t.reports.id });

    await writeAudit({
      institutionId: s.institutionId,
      actor: anonymous ? "Maxfiy reportyor" : s.fio,
      actorId: anonymous ? undefined : String(s.userId),
      role: s.role,
      action: "Maxfiy murojaat yuborildi",
      target: `MR-${String(id).padStart(4, "0")} — ${title}`,
      level: "warn",
      note: anonymous ? "Reportyor shaxsi shifrli kalitda saqlangan va oshkor qilinmaydi" : "Reportyor o'zini ochiq ko'rsatdi",
    });

    return Response.json({ ok: true, ref: `MR-${String(id).padStart(4, "0")}`, anonymous });
  } catch (e) {
    return jsonResponse(e);
  }
}
