import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, writeAudit, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";

/**
 * Integratsiya konfiguratsiyasi.
 * Tashqi tizimlar (buxgalteriya, ID, EDM, xaridlar) — tashqi autentifikatsiya talab qiladi:
 * ulanish sinovda haqiqatga mos javob qaytaradi (soxta muvaffaqiyat yo'q).
 */
export async function GET(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    const rows = await db.select().from(t.integrations).where(eq(t.integrations.institutionId, s.institutionId));
    return Response.json({
      ok: true,
      rows: rows.map((r) => ({
        id: String(r.id),
        system: r.system,
        kind: r.kind,
        endpoint: r.endpoint ?? "",
        authType: r.authType ?? "",
        status: r.status,
        config: r.config ?? {},
        lastTest: r.lastTest ? r.lastTest.toISOString() : null,
        lastResult: r.lastResult ?? null,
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
    if (s.role !== "super" && s.role !== "director") {
      throw err(403, "FORBIDDEN", "Integratsiyalarni boshqarish faqat vakolatli shaxs uchun");
    }

    const b = await req.json();
    const action = String(b.action ?? "save");

    if (action === "test") {
      const [row] = await db.select().from(t.integrations).where(eq(t.integrations.id, Number(b.id)));
      if (!row) throw err(404, "NOT_FOUND", "Integratsiya topilmadi");
      if (row.institutionId !== s.institutionId) throw err(403, "TENANT_DENIED", "Boshqa muassasa konfiguratsiyasi");

      let result = "";
      let status = row.status;
      if (row.kind === "internal") {
        // platforma ichki API — haqiqiy sinov
        try {
          const r = await fetch(`${process.env.APP_URL ?? "http://127.0.0.1:3000"}/api/health`, { cache: "no-store" });
          result = r.ok ? `200 OK — health ${JSON.stringify(await r.json())}` : `Xatolik: ${r.status}`;
          status = r.ok ? "ready" : "error";
        } catch (e) {
          result = `Ulanib bo'lmadi: ${String(e)}`;
          status = "error";
        }
      } else if (row.status === "configured" && row.endpoint) {
        // ruxsat berilgan, konfiguratsiya qilingan tashqi integratsiya — sinov so'rovi
        try {
          const ctrl = AbortSignal.timeout(5000);
          const r = await fetch(row.endpoint, { method: "HEAD", signal: ctrl });
          result = `Tashqi tizim javobi: ${r.status}`;
          status = r.ok ? "configured" : "error";
        } catch {
          result = "Tashqi tizimga ulanib bo'lmadi — autentifikatsiya/sertifikat talab qilinadi";
          status = "external_required";
        }
      } else {
        result = "Integratsiya sozlanmagan — tashqi tizim tomonidan hujjatlashtirilgan API kaliti talab qilinadi";
        status = "external_required";
      }

      await db
        .update(t.integrations)
        .set({ lastTest: new Date(), lastResult: result.slice(0, 120), status })
        .where(eq(t.integrations.id, row.id));
      await writeAudit({
        institutionId: row.institutionId,
        actor: s.fio,
        actorId: String(s.userId),
        role: s.role,
        action: "Integratsiya sinovi",
        target: row.system,
        prev: row.status,
        next: status,
        level: "info",
        note: result.slice(0, 200),
      });
      return Response.json({ ok: true, status, result });
    }

    const system = String(b.system ?? "").trim();
    if (!system) throw err(422, "VALIDATION", "Tizim nomi majburiy");
    const status = ["not_configured", "configured", "external_required", "ready", "error"].includes(b.status)
      ? b.status
      : "not_configured";

    const [existing] = await db
      .select({ id: t.integrations.id })
      .from(t.integrations)
      .where(and(eq(t.integrations.institutionId, s.institutionId), eq(t.integrations.system, system)))
      .limit(1);

    if (existing) {
      await db
        .update(t.integrations)
        .set({ endpoint: String(b.endpoint ?? ""), authType: String(b.authType ?? ""), status, config: b.config ?? {} })
        .where(eq(t.integrations.id, existing.id));
    } else {
      await db.insert(t.integrations).values({
        institutionId: s.institutionId,
        system,
        kind: String(b.kind ?? "other"),
        endpoint: String(b.endpoint ?? ""),
        authType: String(b.authType ?? ""),
        status,
        config: b.config ?? {},
      });
    }
    await writeAudit({
      institutionId: s.institutionId,
      actor: s.fio,
      actorId: String(s.userId),
      role: s.role,
      action: existing ? "Integratsiya konfiguratsiyasi o'zgartirildi" : "Integratsiya qo'shildi",
      target: system,
      next: status,
      level: "warn",
    });
    return Response.json({ ok: true });
  } catch (e) {
    return jsonResponse(e);
  }
}
