import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { analyze, forecast } from "./ai";
import type { Dataset } from "@/lib/data";
import { loadDataset } from "./core";

/** Risk indikatorlarini hisoblaydi va bazaga saqlaydi (mavjud yozuv holatini buzmaydi). */
export async function syncRisks(institutionId: string, d: Dataset) {
  const candidates = analyze(d);

  const existing = await db.select().from(t.riskAlerts).where(eq(t.riskAlerts.institutionId, institutionId));
  const have = new Map(existing.map((r) => [r.code, r]));
  for (const c of candidates) {
    if (have.has(c.code)) continue;
    await db.insert(t.riskAlerts).values({
      institutionId,
      code: c.code,
      level: c.level,
      category: c.category,
      why: c.why,
      title: c.title,
      detail: c.what,
      evidence: c.evidence as any,
      guidance: c.guidance,
      investigator: c.investigator,
      departmentId: c.departmentId ?? null,
      ref: c.ref ?? null,
      score: c.score,
      status: "open",
    });
    if (c.level !== "low") {
      await notifyOnce(institutionId, c.title, c.what, "alert", ["director", "manager"], `RISK-${c.code}`);
    }
  }
}

async function notifyOnce(
  institutionId: string,
  title: string,
  body: string,
  kind: "request" | "alert" | "system" | "stock",
  roles: string[],
  code: string
) {
  const dup = await db
    .select({ id: t.notifications.id })
    .from(t.notifications)
    .where(and(eq(t.notifications.institutionId, institutionId), eq(t.notifications.code, code)))
    .limit(1);
  if (dup.length) return;
  await db.insert(t.notifications).values({
    institutionId,
    title,
    body,
    kind,
    roles: roles,
    code,
    readBy: [],
  });
}

/** Kechikkan so'rovlar, kam qolgan zaxira va tekshiruv muddatlari bo'yicha xabarlar. */
export async function ensureDerivedNotifications(institutionId: string, d: Dataset) {
  const now = Date.now();
  for (const r of d.requests) {
    if (!["pending", "review", "approved", "preparing"].includes(r.status)) continue;
    const ageMin = (now - new Date(r.createdAt).getTime()) / 60000;
    if (ageMin > 45) {
      await notifyOnce(
        institutionId,
        `Kechikayotgan so'rov: ${r.code}`,
        `${ageMin.toFixed(0)} daqiqa davomida javob kutilmoqda — ko'rib chiqing.`,
        "alert",
        ["manager", "director", "employee"],
        `DELAY-${r.code}`
      );
    }
  }
  for (const i of d.items) {
    if (i.stock < i.min) {
      await notifyOnce(
        institutionId,
        `Minimal zaxira: ${i.name}`,
        `Qolgan ${i.stock} ${i.unit}, minimal ${i.min}. Yetkazib berish buyurtmasi kerak.`,
        "stock",
        ["manager", "director"],
        `LOW-${i.sku}`
      );
    }
  }
  for (const m of d.maintenance) {
    if (m.status !== "bajarildi-tasdiqlangan" && m.due && new Date(m.due) < new Date()) {
      await notifyOnce(
        institutionId,
        `Tekshiruv muddati o'tdi: ${m.assetName}`,
        `${m.building ?? ""} ${m.room ?? ""} — tasdiqlash kutilmoqda.`,
        "alert",
        ["manager", "director"],
        `VDUE-${m.id}`
      );
    }
  }
}

/** Bootstrap uchun to'liq, izolyatsiyalangan ma'lumot to'plami. */
export async function buildDataset(institutionId: string, viewerId?: number) {
  let d = await loadDataset(institutionId, viewerId);
  await syncRisks(institutionId, d);
  await ensureDerivedNotifications(institutionId, d);
  d = await loadDataset(institutionId, viewerId);
  d.forecast = forecast(d);
  return d;
}
