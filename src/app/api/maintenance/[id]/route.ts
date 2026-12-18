import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertPerm, assertTenant, writeAudit, notify, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

/**
 * Ta'mir materiallari oqimi: boshlash → texnik tasdiqlashi (surat bilan) →
 * mustaqil tekshiruv (surat o'zi dalil emas).
 */
export async function POST(req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");

    const [task] = await db.select().from(t.maintenanceTasks).where(eq(t.maintenanceTasks.id, Number(id)));
    if (!task) throw err(404, "NOT_FOUND", "Vazifa topilmadi");
    assertTenant(s, task.institutionId);

    const b = await req.json();
    const action = String(b.action ?? "");
    const note = String(b.note ?? "").trim();
    const fileId = Number(b.fileId ?? 0) || null;

    if (action === "start") {
      await assertPerm(s, "request.approve");
      if (task.status !== "kutilmoqda") throw err(409, "INVALID_STATE", "Vazifa allaqachon boshlangan");
      await db.update(t.maintenanceTasks).set({ status: "jarayonda" }).where(eq(t.maintenanceTasks.id, task.id));
      await writeAudit({
        institutionId: task.institutionId,
        actor: s.fio,
        actorId: String(s.userId),
        role: s.role,
        action: "Ta'mir boshlandi",
        target: task.title,
        prev: "kutilmoqda",
        next: "jarayonda",
      });
      return Response.json({ ok: true, status: "jarayonda" });
    }

    if (action === "assign") {
      if (!["super", "director"].includes(s.role)) {
        throw err(403, "FORBIDDEN", "Tekshiruvchini faqat direktor biriktirishi mumkin");
      }
      const inspector = String(b.inspector ?? s.fio).slice(0, 120);
      await db
        .update(t.maintenanceTasks)
        .set({ inspector, status: task.status === "bajarildi" ? "tekshiruvda" : task.status })
        .where(eq(t.maintenanceTasks.id, task.id));
      await writeAudit({
        institutionId: task.institutionId,
        actor: s.fio,
        actorId: String(s.userId),
        role: s.role,
        action: "Mustaqil tekshiruvchi biriktirildi",
        target: task.title,
        prev: task.inspector ?? "—",
        next: inspector,
        level: "warn",
      });
      return Response.json({ ok: true, inspector });
    }

    if (action === "complete") {
      if (!note) throw err(422, "NOTE_REQUIRED", "Bajarilgan ish haqida izoh majburiy");
      if (!fileId) throw err(422, "PHOTO_REQUIRED", "Ish davomini tasdiqlovchi surat/dokument yuklanishi shart");
      if (!["jarayonda", "tekshiruvda"].includes(task.status)) {
        throw err(409, "INVALID_STATE", "Vazifa hozircha bajarilib bo'lmaydi");
      }
      const issuedMaterials: { name: string; qty: number }[] = Array.isArray(b.materialsIssued)
        ? b.materialsIssued
            .filter((x: any) => x && String(x.name).trim())
            .map((x: any) => ({ name: String(x.name).slice(0, 120), qty: Number(x.qty) || 0 }))
        : [];
      await db
        .update(t.maintenanceTasks)
        .set({ status: "bajarildi", note, photoFileId: fileId, completedAt: new Date(), materialsIssued: issuedMaterials as any })
        .where(eq(t.maintenanceTasks.id, task.id));
      await db.insert(t.verifications).values({
        institutionId: task.institutionId,
        subjectType: "maintenance",
        subjectId: String(task.id),
        kind: "technician",
        byUser: s.fio,
        byRole: s.role,
        note,
        fileId,
        decision: "completed",
      });
      await writeAudit({
        institutionId: task.institutionId,
        actor: s.fio,
        actorId: String(s.userId),
        role: s.role,
        action: "Ta'mir bajarildi (texnik tasdiqlashi)",
        target: task.title,
        prev: task.status,
        next: "bajarildi",
        note: `${note} · fayl#${fileId} · chiqarilgan materiallar: ${issuedMaterials.map((m) => `${m.name}×${m.qty}`).join(", ") || "yo'q"} — surat yakuniy dalil emas, mustaqil tekshiruv talab qilinadi`,
        level: "warn",
      });
      await notify(
        task.institutionId,
        `Tekshiruv kerak: ${task.title}`,
        "Texnik tasdiqladi. Surat o'zi dalil emas — mustaqil tekshiruvchi tasdiqlashi shart.",
        "alert",
        ["director", "manager"],
        `MV-${task.id}`
      );
      return Response.json({ ok: true, status: "bajarildi" });
    }

    if (action === "verify") {
      await assertPerm(s, "verify.independent");
      const decision = String(b.decision ?? "");
      if (!["confirmed", "rejected"].includes(decision)) throw err(422, "VALIDATION", "Tasdiq qarori noto'g'ri");
      if (task.status !== "bajarildi") throw err(409, "INVALID_STATE", "Faqat bajarilgan vazifani mustaqil tekshirish mumkin");
      if (task.technician && task.technician === s.fio) {
        throw err(403, "NOT_INDEPENDENT", "Mustaqil tekshiruvchi bajaruvchi bo'lishi mumkin emas");
      }
      if (decision === "confirmed" && !note) throw err(422, "NOTE_REQUIRED", "Tekshiruv xulosasi majburiy");

      const nextStatus = decision === "confirmed" ? "bajarildi-tasdiqlangan" : "jarayonda";
      await db
        .update(t.maintenanceTasks)
        .set({
          status: nextStatus,
          verifiedBy: decision === "confirmed" ? s.fio : null,
          verifiedAt: decision === "confirmed" ? new Date() : null,
        })
        .where(eq(t.maintenanceTasks.id, task.id));
      await db.insert(t.verifications).values({
        institutionId: task.institutionId,
        subjectType: "maintenance",
        subjectId: String(task.id),
        kind: "independent",
        byUser: s.fio,
        byRole: s.role,
        note,
        fileId,
        decision,
      });
      await writeAudit({
        institutionId: task.institutionId,
        actor: s.fio,
        actorId: String(s.userId),
        role: s.role,
        action: decision === "confirmed" ? "Mustaqil tekshiruv: tasdiqlandi" : "Mustaqil tekshiruv: rad etildi",
        target: task.title,
        prev: task.status,
        next: nextStatus,
        level: decision === "confirmed" ? "info" : "warn",
        note,
      });
      return Response.json({ ok: true, status: nextStatus });
    }

    throw err(422, "UNKNOWN_ACTION", "Noma'lum amal");
  } catch (e) {
    return jsonResponse(e);
  }
}
