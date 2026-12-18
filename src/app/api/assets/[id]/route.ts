import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertPerm, assertTenant, writeAudit, notify, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

/** Jihozni ko'chirish / qaytarish — mas'ul shaxs o'zgarishi auditda qayd etiladi. */
export async function POST(req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    await assertPerm(s, "asset.transfer");

    const [asset] = await db.select().from(t.assets).where(eq(t.assets.id, id));
    if (!asset) throw err(404, "NOT_FOUND", "Jihoz topilmadi");
    assertTenant(s, asset.institutionId);

    const b = await req.json();
    const action = String(b.action ?? "");
    const reason = String(b.reason ?? "").trim();
    if (!reason) throw err(422, "REASON_REQUIRED", "Amal sababi majburiy");

    const prev = `${asset.assignee ?? "—"} · ${asset.location ?? "—"}`;
    let nextAssignee = asset.assignee ?? "";
    let nextLocation = asset.location ?? "";
    let nextStatus = asset.status ?? "faol";

    if (action === "transfer") {
      const to = String(b.toUser ?? "").trim();
      const loc = String(b.location ?? "").trim();
      if (!to) throw err(422, "VALIDATION", "Yangi mas'ul shaxs ko'rsatilmagan");
      nextAssignee = to;
      nextLocation = loc || nextLocation;
      nextStatus = "faol";
    } else if (action === "return") {
      nextAssignee = "Ombor (saqlanmoqda)";
      nextLocation = b.location ? String(b.location) : "Ombor";
      nextStatus = "yozib olingan";
    } else if (action === "repair") {
      nextStatus = "ta'mirda";
    } else {
      throw err(422, "UNKNOWN_ACTION", "Noma'lum amal");
    }

    await db
      .update(t.assets)
      .set({ assignee: nextAssignee, location: nextLocation, status: nextStatus })
      .where(eq(t.assets.id, asset.id));

    await db.insert(t.transfers).values({
      institutionId: asset.institutionId,
      assetId: asset.id,
      kind: action,
      fromUser: asset.assignee ?? "",
      toUser: nextAssignee,
      location: nextLocation,
      reason,
      userName: s.fio,
    });

    await writeAudit({
      institutionId: asset.institutionId,
      actor: s.fio,
      actorId: String(s.userId),
      role: s.role,
      action: action === "transfer" ? "Jihoz ko'chirildi" : action === "return" ? "Jihoz qaytarildi" : "Jihoz ta'mirga yuborildi",
      target: `${asset.inventoryNo} — ${asset.name}`,
      prev,
      next: `${nextAssignee} · ${nextLocation}`,
      txRef: asset.inventoryNo,
      level: "warn",
      note: reason,
    });
    await notify(
      asset.institutionId,
      `Jihoz holati o'zgardi: ${asset.name}`,
      `${prev} → ${nextAssignee}. Sabab: ${reason}`,
      "request",
      ["director", "manager"],
      `ASSET-${asset.id}-${Date.now()}`
    );
    return Response.json({ ok: true, assignee: nextAssignee, location: nextLocation, status: nextStatus });
  } catch (e) {
    return jsonResponse(e);
  }
}
