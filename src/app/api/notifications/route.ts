import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";

/** Bildirishnomalarni o'qilgan qilish (faqat joriy foydalanuvchi uchun). */
export async function POST(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    const b = await req.json().catch(() => ({}) as any);
    const uidStr = String(s.userId);

    const rows = await db
      .select({ id: t.notifications.id, readBy: t.notifications.readBy })
      .from(t.notifications)
      .where(eq(t.notifications.institutionId, s.institutionId))
      .limit(300);

    const targets = b.all
      ? rows
      : rows.filter((r) => r.id === Number(b.id));
    if (!targets.length) throw err(404, "NOT_FOUND", "Bildirishnoma topilmadi");

    for (const r of targets) {
      const arr = (r.readBy as string[]) ?? [];
      if (arr.includes(uidStr) || arr.includes("*")) continue;
      await db
        .update(t.notifications)
        .set({ readBy: [...arr, uidStr] })
        .where(eq(t.notifications.id, r.id));
    }
    return Response.json({ ok: true, updated: targets.length });
  } catch (e) {
    return jsonResponse(e);
  }
}
