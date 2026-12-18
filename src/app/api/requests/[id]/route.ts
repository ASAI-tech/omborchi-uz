import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertPerm, assertTenant, writeAudit, notify, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const nowIso = () => new Date().toISOString();

/**
 * So'rov oqimi: tasdiqlash / rad etish / tayyorlash / berish / qabul / bekor qilish.
 * Har bir o'tish serverda ruxsat va holat tekshiruvi orqali o'tadi,
 * avvalgi va yangi qiymatlar auditga yoziladi (tarix o'zgarmaydi).
 */
export async function POST(req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");

    const [row] = await db.select().from(t.requests).where(eq(t.requests.id, id));
    if (!row) throw err(404, "NOT_FOUND", "So'rov topilmadi");
    assertTenant(s, row.institutionId);

    const body = await req.json().catch(() => ({}) as any);
    const action = String(body.action ?? "");
    const inst = row.institutionId;

    const lineRows = await db.select().from(t.requestLines).where(eq(t.requestLines.requestId, row.id));
    const prodIds = lineRows.map((l) => l.productId);
    const prods = prodIds.length
      ? await db.select().from(t.products).where(eq(t.products.institutionId, inst))
      : [];
    const isEquipment = lineRows.some((l) => prods.find((p) => p.id === l.productId)?.kind === "equipment");

    const history = (row.history as any[]) ?? [];
    const append = (label: string, note?: string) => [
      ...history,
      { at: nowIso(), label, by: s.fio, note },
    ];

    const patch = async (
      nextStatus: string,
      label: string,
      opts: { note?: string; level?: "info" | "warn" | "critical"; extra?: Record<string, any>; actionName?: string } = {}
    ) => {
      await db
        .update(t.requests)
        .set({
          status: nextStatus,
          history: append(label, opts.note),
          updatedAt: new Date(),
          ...opts.extra,
        })
        .where(eq(t.requests.id, row.id));
      await writeAudit({
        institutionId: inst,
        actor: s.fio,
        actorId: String(s.userId),
        role: s.role,
        action: opts.actionName ?? label,
        target: row.code,
        prev: row.status,
        next: nextStatus,
        txRef: row.code,
        level: opts.level ?? "info",
        note: opts.note ?? null,
      });
    };

    switch (action) {
      case "approve": {
        await assertPerm(s, "request.approve");
        if (!["pending", "review"].includes(row.status)) {
          throw err(409, "INVALID_STATE", `Hozirgi holatda tasdiqlab bo'lmaydi (${row.status})`);
        }
        if (isEquipment && s.role === "manager") {
          throw err(403, "SUPERVISOR_REQUIRED", "Jihoz (equipment) so'rovi — direktor tasdig'i talab qiladi");
        }
        const override = row.status === "review";
        await patch("approved", override ? "Qo'lda tasdiqlash (override)" : "Tasdiqlandi", {
          note: override ? `Asos: ${body.note ?? row.justification ?? "qo'lda ko'rib chiqildi"}` : undefined,
          level: override ? "warn" : "info",
          extra: { decidedBy: s.fio, decidedAt: new Date() },
          actionName: override ? "So'rov qo'lda tasdiqlandi (override)" : "So'rov tasdiqlandi",
        });
        await notify(inst, `So'rov tasdiqlandi: ${row.code}`, "Ombor tayyorlashni boshlaydi.", "request", ["employee"], `APR-${row.code}`);
        return Response.json({ ok: true, status: "approved", override });
      }

      case "reject": {
        await assertPerm(s, "request.reject");
        const reason = String(body.reason ?? "").trim();
        if (!reason) throw err(422, "REASON_REQUIRED", "Rad etish uchun sabab majburiy");
        if (!["pending", "review", "approved"].includes(row.status)) {
          throw err(409, "INVALID_STATE", "Bu so'rovni rad etib bo'lmaydi");
        }
        await patch("rejected", "Rad etildi", {
          note: reason,
          level: "warn",
          extra: { rejectReason: reason, decidedBy: s.fio, decidedAt: new Date() },
          actionName: "So'rov rad etildi",
        });
        await notify(inst, `So'rov rad etildi: ${row.code}`, reason, "alert", ["employee"], `REJ-${row.code}`);
        return Response.json({ ok: true, status: "rejected" });
      }

      case "startPrepare": {
        await assertPerm(s, "request.approve");
        if (row.status !== "approved") throw err(409, "INVALID_STATE", "Faqat tasdiqlangan so'rovni tayyorlash mumkin");
        await patch("preparing", "Tayyorlash boshlandi");
        return Response.json({ ok: true, status: "preparing" });
      }

      case "markReady": {
        await assertPerm(s, "request.approve");
        if (row.status !== "preparing") throw err(409, "INVALID_STATE", "Tayyorlash boshlanmagan");
        await patch("ready", "Olib ketishga tayyor", { note: "Xodimga bildirishnoma yuborildi" });
        await notify(inst, `Buyumlar tayyor: ${row.code}`, "Ombordan olib ketishingiz mumkin.", "request", ["employee"], `READY-${row.code}`);
        return Response.json({ ok: true, status: "ready" });
      }

      case "issue": {
        await assertPerm(s, "request.issue");
        if (row.status !== "ready") throw err(409, "INVALID_STATE", "Faqat tayyor turuvchi so'rovni berish mumkin");
        const actual: { itemId: string; qty: number }[] = Array.isArray(body.lines) ? body.lines : [];
        if (!actual.length) throw err(422, "VALIDATION", "Berilgan miqdorlar kiritilmagan");

        const doc = `CHQ-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
        const movements: any[] = [];
        const lineUpdates: any[] = [];

        for (const a of actual) {
          const qty = Number(a.qty);
          const line = lineRows.find((l) => l.productId === a.itemId);
          const prod = prods.find((p) => p.id === a.itemId);
          if (!line || !prod) throw err(404, "NOT_FOUND", "Mahsulot topilmadi");
          if (!Number.isInteger(qty) || qty < 0) throw err(422, "VALIDATION", "Noto'g'ri miqdor");
          if (qty > line.qtyRequested) {
            throw err(422, "OVER_ISSUE", `${prod.name}: so'ralgan ${line.qtyRequested} dan ko'p berib bo'lmaydi`);
          }
          if (qty > prod.stock) {
            throw err(422, "STOCK_INSUFFICIENT", `${prod.name}: zaxirada ${prod.stock} dona — ${qty} dona berilmaydi`);
          }
          if (qty > 0) {
            movements.push({
              institutionId: inst,
              txCode: doc,
              type: "out",
              productId: prod.id,
              qty,
              prevQty: prod.stock,
              newQty: prod.stock - qty,
              reason: `So'rov bo'yicha berish (${row.code})`,
              requestId: row.id,
              userId: String(s.userId),
              userName: s.fio,
              warehouseId: prod.warehouseId ?? null,
              origin: "live",
            });
            await db
              .update(t.products)
              .set({ stock: prod.stock - qty, issuedMonth: prod.issuedMonth + qty })
              .where(eq(t.products.id, prod.id));
            lineUpdates.push(db.update(t.requestLines).set({ qtyIssued: qty }).where(eq(t.requestLines.id, line.id)));
          }
        }
        await Promise.all(lineUpdates);
        await db.insert(t.stockMoves).values(movements);

        await patch("issued", `Berildi (${doc})`, {
          note: actual.map((a) => `${a.qty} × ${prods.find((p) => p.id === a.itemId)?.name}`).join(", "),
          extra: { decidedBy: s.fio, decidedAt: new Date() },
          actionName: "Berish hujjati yaratildi",
        });
        await notify(inst, `Berildi: ${row.code}`, `Hujjat ${doc}. Qabul qilishni tasdiqlang.`, "request", ["employee"], `ISS-${row.code}`);
        return Response.json({ ok: true, status: "issued", doc });
      }

      case "confirm": {
        if (!s.employeeId || s.employeeId !== row.employeeId) {
          throw err(403, "NOT_OWNER", "Qabulni faqat so'rov egasi tasdiqlashi mumkin");
        }
        if (row.status !== "issued") throw err(409, "INVALID_STATE", "Hozircha qabul qilish mumkin emas");
        await patch("confirmed", "Qabul qilindi", { note: "Miqdor va nom mos — ikkala tomon tasdiqladi" });
        await db.insert(t.verifications).values({
          institutionId: inst,
          subjectType: "request",
          subjectId: row.id,
          kind: "receipt",
          byUser: s.fio,
          byRole: s.role,
          note: "Xodim tomonidan qabul tasdig'i (ikkinchi imzo)",
          decision: "confirmed",
        });
        await notify(inst, `Qabul qilindi: ${row.code}`, "Tranzaksiya yakunlandi.", "request", ["manager", "director"], `CONF-${row.code}`);
        return Response.json({ ok: true, status: "confirmed" });
      }

      case "cancel": {
        if (!s.employeeId || s.employeeId !== row.employeeId) {
          throw err(403, "NOT_OWNER", "So'rovni faqat egasi bekor qilishi mumkin");
        }
        if (!["pending", "review"].includes(row.status)) throw err(409, "INVALID_STATE", "Ko'rib chiqishdan o'tgan so'rovni bekor qilib bo'lmaydi");
        await patch("cancelled", "Bekor qilindi", { note: body.reason ? String(body.reason) : "Xodim o'zi bekor qildi", actionName: "So'rov bekor qilindi" });
        return Response.json({ ok: true, status: "cancelled" });
      }

      case "reportIssue": {
        if (!s.employeeId || s.employeeId !== row.employeeId) {
          throw err(403, "NOT_OWNER", "Murojaatni faqat so'rov egasi yuborishi mumkin");
        }
        const text = String(body.reason ?? "").trim();
        if (!text) throw err(422, "REASON_REQUIRED", "Muammoni tasvirlab yozing");
        await db.insert(t.riskAlerts).values({
          institutionId: inst,
          code: `ISSUE-${row.code}-${Date.now()}`,
          level: "medium",
          title: "Xodim nochor yoki noto'g'ri buyum haqida xabar berdi",
          detail: text,
          departmentId: row.departmentId,
          ref: row.code,
          score: 48,
          status: "open",
        });
        await db
          .update(t.requests)
          .set({ history: append("Nochorlik bildirildi", text), updatedAt: new Date() })
          .where(eq(t.requests.id, row.id));
        await writeAudit({
          institutionId: inst,
          actor: s.fio,
          actorId: String(s.userId),
          role: s.role,
          action: "Nochorlik bildirildi",
          target: row.code,
          prev: row.status,
          next: row.status,
          level: "warn",
          note: text,
        });
        await notify(inst, `Nochorlik: ${row.code}`, text, "alert", ["manager", "director"], `ISSUE-${row.code}`);
        return Response.json({ ok: true });
      }

      default:
        throw err(422, "UNKNOWN_ACTION", "Noma'lum amal");
    }
  } catch (e) {
    return jsonResponse(e);
  }
}
