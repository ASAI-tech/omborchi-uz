import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, writeAudit, uid, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";

/** Yangi muassasa ro'yxatdan o'tkazish — faqat super administrator. */
export async function POST(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    if (s.role !== "super") throw err(403, "FORBIDDEN", "Faqat super administrator bajarishi mumkin");

    const b = await req.json();
    const name = String(b.name ?? "").trim();
    const region = String(b.region ?? "").trim();
    const inn = String(b.inn ?? "").trim();
    if (!name) throw err(422, "VALIDATION", "Muassasa nomi majburiy");

    const id = uid("inst");
    await db.insert(t.institutions).values({
      id, name, short: name.slice(0, 14).toUpperCase(), region: region || "—", inn: inn || "—",
      status: "active", since: new Date().toISOString().slice(0, 10),
      admin: "—", adminPhone: "—", employees: 0, requestCount: 0,
    });
    await db.insert(t.warehouses).values({ id: uid("wh"), institutionId: id, code: "OMB-1", name: "Asosiy ombor", location: "1-etaj", manager: "—" });
    await db.insert(t.approvalRules).values([
      { institutionId: id, code: "R-01", name: "Oddiy xarjlanuvchi buyumlar (limit doirasida)", kind: "consumable", maxQty: 10, maxAmount: 500000, autoApprove: true, requiresSupervisor: false, active: true },
      { institutionId: id, code: "R-02", name: "Qimmat jihoz va elektronika", kind: "equipment", maxQty: 1, maxAmount: 2000000, autoApprove: false, requiresSupervisor: true, active: true },
      { institutionId: id, code: "R-03", name: "Ta'mir materiallari", kind: "maintenance", maxQty: 6, maxAmount: 800000, autoApprove: false, requiresSupervisor: false, active: true },
    ]);
    await writeAudit({ institutionId: id, actor: s.fio, actorId: String(s.userId), role: s.role,
      action: "Muassasa ro'yxatdan o'tkazildi", target: name, next: JSON.stringify({ region, inn }), level: "warn" });
    return Response.json({ ok: true, id });
  } catch (e) { return jsonResponse(e); }
}
