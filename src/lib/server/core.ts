import { and, desc, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { DEFAULT_PERMS, type PermKey, type Role } from "@/lib/perms";
import type { Dataset, Req, Item, AuditEvent, RiskAlert } from "@/lib/data";

/* --------------------------------- ids ---------------------------------- */

export const uid = (p: string) => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export const MONTHS_UZ = ["Yan", "Fev", "Mar", "Apr", "May", "Iyn", "Iyl", "Avg", "Sen", "Okt", "Noy", "Dek"];

/* ------------------------------ errors ---------------------------------- */

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const err = (status: number, code: string, message: string) => new ApiError(status, code, message);

export function jsonResponse(e: unknown) {
  if (e instanceof ApiError) {
    return Response.json({ ok: false, error: e.message, code: e.code }, { status: e.status });
  }
  const msg = e instanceof Error ? e.message : "Serverda kutilmagan xatolik";
  return Response.json({ ok: false, error: msg, code: "INTERNAL" }, { status: 500 });
}

/* --------------------------------- auth --------------------------------- */

export const SESSION_COOKIE = "st_session";
const SESSION_HOURS = 8;

export function hashPassword(pw: string, salt: string = Math.random().toString(36).slice(2, 14)) {
  // scrypt — kuchli parol xeshi
  const { scryptSync } = require("node:crypto") as typeof import("node:crypto");
  return `${salt}:${scryptSync(pw, salt, 32).toString("hex")}`;
}

export function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = (stored || "").split(":");
  if (!salt || !hash) return false;
  const { scryptSync, timingSafeEqual } = require("node:crypto") as typeof import("node:crypto");
  const calc = scryptSync(pw, salt, 32);
  const buf = Buffer.from(hash, "hex");
  return buf.length === calc.length && timingSafeEqual(buf, calc);
}

export interface Session {
  token: string;
  userId: number;
  institutionId: string;
  role: Role;
  login: string;
  employeeId: string;
  fio: string;
  position: string;
  supervision: boolean;
}

function parseCookie(header: string | null, name: string) {
  if (!header) return null;
  const m = header.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : null;
}

export async function readSession(req: Request): Promise<Session | null> {
  const token = parseCookie(req.headers.get("cookie"), SESSION_COOKIE);
  if (!token || token.length !== 64) return null;
  const [s] = await db.select().from(t.sessions).where(eq(t.sessions.token, token));
  if (!s || s.expiresAt.getTime() < Date.now()) return null;
  const [u] = await db.select().from(t.users).where(eq(t.users.id, s.userId));
  if (!u || u.status !== "active") return null;
  let fio = u.login;
  let position = "";
  if (u.employeeId) {
    const [emp] = await db.select().from(t.employees).where(eq(t.employees.id, u.employeeId));
    if (emp) {
      fio = emp.fio;
      position = emp.position ?? "";
    }
  }
  return {
    token: s.token,
    userId: u.id,
    institutionId: s.institutionId,
    role: u.role as Role,
    login: u.login,
    employeeId: u.employeeId ?? "",
    fio,
    position,
    supervision: u.supervision === true,
  };
}

export async function createSession(req: Request, userId: number, institutionId: string, role: Role) {
  const { randomBytes } = require("node:crypto") as typeof import("node:crypto");
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_HOURS * 3600 * 1000);
  await db.insert(t.sessions).values({
    token,
    userId,
    institutionId,
    role,
    expiresAt: expires,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local",
    userAgent: (req.headers.get("user-agent") ?? "").slice(0, 190),
  });
  await db.update(t.users).set({ lastLogin: new Date() }).where(eq(t.users.id, userId));
  return { token, expires };
}

export async function destroySession(req: Request) {
  const token = parseCookie(req.headers.get("cookie"), SESSION_COOKIE);
  if (token) await db.delete(t.sessions).where(eq(t.sessions.token, token));
}

export function sessionCookie(token: string, expires: Date) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Expires=${expires.toUTCString()}`;
}

export function clearCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

/** Server tomonidagi ruxsat tekshiruvi — client qoidalarga tayanmaydi. */
export async function assertPerm(session: Session, perm: PermKey) {
  const fallback = DEFAULT_PERMS[perm]?.[session.role] ?? false;
  let allowed = fallback;
  try {
    // muassasa bo'yicha individual ruxsat ustuvor: o'chirish ham, qo'shish ham amal qiladi
    const [inst] = await db
      .select({ perms: t.institutions.perms })
      .from(t.institutions)
      .where(eq(t.institutions.id, session.institutionId));
    const ov = (inst?.perms as Record<string, Record<string, boolean>> | null)?.[perm];
    if (ov && session.role in ov) allowed = ov[session.role] === true;
  } catch {
    allowed = fallback;
  }
  if (!allowed) throw err(403, "FORBIDDEN", "Bu amal uchun ruxsatingiz yo'q");
}

/** Muassasa izolyatsiyasi — so'rov doim session muassasasi bo'yicha cheklanadi. */
export function assertTenant(session: Session, institutionId: string) {
  if (session.role !== "super" && session.institutionId !== institutionId) {
    throw err(403, "TENANT_DENIED", "Boshqa muassasa ma'lumotlariga kirish taqiqlangan");
  }
}

/* ------------------------------- audit ---------------------------------- */

export interface AuditInput {
  institutionId: string;
  actor: string;
  actorId?: string;
  role: Role | string;
  action: string;
  target: string;
  prev?: string | null;
  next?: string | null;
  txRef?: string | null;
  level?: "info" | "warn" | "critical";
  note?: string | null;
  origin?: "live" | "seed";
}

/** Append-only yozuv: faqat INSERT, hech qachon UPDATE/DELETE yo'q. */
export async function writeAudit(a: AuditInput) {
  await db.insert(t.auditLog).values({
    institutionId: a.institutionId,
    actor: a.actor,
    actorId: a.actorId ?? null,
    role: String(a.role),
    action: a.action,
    target: a.target,
    prevValue: a.prev ?? null,
    newValue: a.next ?? null,
    txRef: a.txRef ?? null,
    level: a.level ?? "info",
    note: a.note ?? null,
    origin: a.origin ?? "live",
  });
}

export async function notify(
  institutionId: string,
  title: string,
  body: string,
  kind: "request" | "alert" | "system" | "stock",
  roles: Role[],
  code?: string
) {
  if (code) {
    const dup = await db
      .select({ id: t.notifications.id })
      .from(t.notifications)
      .where(and(eq(t.notifications.institutionId, institutionId), eq(t.notifications.code, code)))
      .limit(1);
    if (dup.length) return;
  }
  await db.insert(t.notifications).values({
    institutionId,
    title,
    body,
    kind,
    roles: roles,
    code: code ?? null,
    readBy: [],
  });
}

/* --------------------------- dataset loader ----------------------------- */

const iso = (d: Date | string | null | undefined) => (d ? new Date(d).toISOString() : new Date().toISOString());

export async function loadDataset(institutionId: string, viewerId?: number): Promise<Dataset> {
  const [deps, emps, prods, reqs, moves, assets, maint, audits, notifs, riskRows, whs, rules, vers, transfers] =
    await Promise.all([
      db.select().from(t.departments).where(eq(t.departments.institutionId, institutionId)),
      db.select().from(t.employees).where(eq(t.employees.institutionId, institutionId)),
      db.select().from(t.products).where(eq(t.products.institutionId, institutionId)),
      db.select().from(t.requests).where(eq(t.requests.institutionId, institutionId)).orderBy(desc(t.requests.createdAt)),
      db.select().from(t.stockMoves).where(eq(t.stockMoves.institutionId, institutionId)).orderBy(desc(t.stockMoves.createdAt)).limit(300),
      db.select().from(t.assets).where(eq(t.assets.institutionId, institutionId)),
      db.select().from(t.maintenanceTasks).where(eq(t.maintenanceTasks.institutionId, institutionId)),
      db.select().from(t.auditLog).where(eq(t.auditLog.institutionId, institutionId)).orderBy(desc(t.auditLog.createdAt)).limit(300),
      db.select().from(t.notifications).where(eq(t.notifications.institutionId, institutionId)).orderBy(desc(t.notifications.createdAt)).limit(120),
      db.select().from(t.riskAlerts).where(eq(t.riskAlerts.institutionId, institutionId)).orderBy(desc(t.riskAlerts.detectedAt)),
      db.select().from(t.warehouses).where(eq(t.warehouses.institutionId, institutionId)),
      db.select().from(t.approvalRules).where(eq(t.approvalRules.institutionId, institutionId)),
      db.select().from(t.verifications).where(eq(t.verifications.institutionId, institutionId)).orderBy(desc(t.verifications.createdAt)).limit(100),
      db.select().from(t.transfers).where(eq(t.transfers.institutionId, institutionId)).orderBy(desc(t.transfers.createdAt)).limit(100),
    ]);

  const lineRows = reqs.length
    ? await db
        .select()
        .from(t.requestLines)
        .where(inArray(t.requestLines.requestId, reqs.map((r) => r.id)))
    : [];
  const prodById = new Map(prods.map((p) => [p.id, p]));
  const reqById = new Map(reqs.map((r) => [r.id, r]));

  const items: Item[] = prods.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    category: p.category,
    kind: p.kind as Item["kind"],
    unit: p.unit,
    stock: p.stock,
    min: p.min,
    price: p.price,
    location: p.location ?? "",
    warehouseId: p.warehouseId ?? "",
    issuedMonth: p.issuedMonth,
    incoming: p.incoming,
  }));

  const requests = reqs.map((r) => {
    const lines = lineRows
      .filter((l) => l.requestId === r.id)
      .map((l) => ({
        itemId: l.productId,
        name: prodById.get(l.productId)?.name ?? "O'chirilgan mahsulot",
        qty: l.qtyRequested,
        issued: l.qtyIssued || undefined,
      }));
    const emp = emps.find((e) => e.id === r.employeeId);
    return {
      id: r.id,
      code: r.code,
      employeeId: r.employeeId,
      deptId: r.departmentId,
      location: r.location ?? "",
      reason: r.rejectReason ?? r.reason ?? "",
      justification: r.justification ?? "",
      status: r.status as Req["status"],
      priority: (r.priority as "odd" | "high") ?? "odd",
      eta: iso(r.eta),
      createdAt: iso(r.createdAt),
      risk: undefined,
      decidedBy: r.decidedBy ?? "",
      origin: r.origin,
      lines,
      history: (r.history as Req["history"]) ?? [],
      employeeName: emp?.fio ?? "",
    } satisfies Req;
  });

  const movements = moves.map((m) => ({
    id: String(m.id),
    type: m.type as "in" | "out",
    itemId: m.productId,
    itemName: prodById.get(m.productId)?.name ?? "—",
    qty: m.qty,
    date: iso(m.createdAt),
    doc: m.txCode,
    by: m.userName ?? "—",
    deptId: m.requestId ? reqById.get(m.requestId)?.departmentId : undefined,
    reason: m.reason ?? "",
    requestId: m.requestId ?? undefined,
    prevQty: m.prevQty,
    newQty: m.newQty,
    origin: m.origin,
  }));

  const monthlyMap = new Map<string, { m: string; issued: number; value: number }>();
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthlyMap.set(`${d.getFullYear()}-${d.getMonth()}`, { m: MONTHS_UZ[d.getMonth()], issued: 0, value: 0 });
  }
  moves
    .filter((m) => m.type === "out")
    .forEach((m) => {
      const d = new Date(m.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const bucket = monthlyMap.get(key);
      if (bucket) {
        bucket.issued += m.qty;
        bucket.value += m.qty * (prodById.get(m.productId)?.price ?? 0);
      }
    });

  const audit: AuditEvent[] = audits.map((a) => ({
    id: String(a.id),
    at: iso(a.createdAt),
    actor: a.actor,
    role: a.role as Role,
    action: a.action,
    target: a.target,
    ip: "—",
    level: (a.level as AuditEvent["level"]) ?? "info",
    prev: a.prevValue ?? undefined,
    next: a.newValue ?? undefined,
    txRef: a.txRef ?? undefined,
    origin: (a.origin as "live" | "seed") ?? "seed",
  }));

  const notifications = notifs.map((n) => ({
    id: String(n.id),
    at: iso(n.createdAt),
    title: n.title,
    body: n.body ?? "",
    kind: (n.kind as "request" | "alert" | "system" | "stock") ?? "system",
    read: (() => {
      const arr = (n.readBy as string[]) ?? [];
      return arr.includes("*") || (viewerId !== undefined && arr.includes(String(viewerId)));
    })(),
    roles: (n.roles as Role[]) ?? [],
    code: n.code ?? undefined,
  }));

  const risks = riskRowsToDto(riskRows);

  const monthly = Array.from(monthlyMap.values());

  return {
    departments: deps.map((d) => ({ id: d.id, name: d.name, head: d.head ?? "", employees: d.employees, monthly: d.monthly, budget: d.budget })),
    employees: emps.map((e) => ({
      id: e.id,
      fio: e.fio,
      position: e.position ?? "",
      deptId: e.departmentId,
      phone: e.phone ?? "",
      joined: e.joined ?? "",
      role: e.role as Role,
      status: e.status as "active" | "vacation" | "blocked",
    })),
    items,
    requests,
    movements,
    assets: assets.map((a) => ({
      id: a.id,
      code: a.inventoryNo,
      name: a.name,
      assignee: a.assignee ?? "",
      deptId: a.departmentId ?? "",
      date: a.issuedAt ?? "",
      condition: (a.condition as "Yaxshi" | "O'rta" | "Yomon") ?? "Yaxshi",
      status: (a.status as "faol" | "ta'mirda" | "yozib olingan") ?? "faol",
      location: a.location ?? "",
      qr: a.qrToken ?? "",
      category: a.category ?? "",
    })),
    maintenance: maint.map((m) => ({
      id: String(m.id),
      assetId: m.assetId ?? "",
      assetName: m.title,
      type: m.kind ?? "Texnik xizmat",
      due: m.due ?? "",
      status: (m.status as "kutilmoqda" | "jarayonda" | "bajarildi") ?? "kutilmoqda",
      assigned: m.technician ?? "",
      building: m.building ?? "",
      room: m.room ?? "",
      materials: (m.materials as { name: string; qty: number }[]) ?? [],
      note: m.note ?? "",
      photoFileId: m.photoFileId ?? undefined,
      verifiedBy: m.verifiedBy ?? undefined,
      origin: m.origin,
      materialsRequired: (m.materialsRequired as { name: string; qty: number }[]) ?? [],
      materialsIssued: (m.materialsIssued as { name: string; qty: number }[]) ?? [],
      inspector: m.inspector ?? undefined,
      gps: m.gps ?? undefined,
      work: m.work ?? undefined,
    })),
    risks,
    audit,
    notifications,
    monthly,
    warehouses: whs.map((w) => ({ id: w.id, code: w.code, name: w.name, location: w.location, manager: w.manager ?? "" })),
    rules: rules.map((r) => ({
      id: String(r.id),
      code: r.code,
      name: r.name,
      kind: r.kind,
      maxQty: r.maxQty,
      maxAmount: r.maxAmount,
      autoApprove: r.autoApprove,
      requiresSupervisor: r.requiresSupervisor,
      active: r.active,
    })),
    verifications: vers.map((v) => ({
      id: String(v.id),
      subjectType: v.subjectType,
      subjectId: v.subjectId,
      kind: v.kind,
      byUser: v.byUser,
      byRole: v.byRole,
      note: v.note ?? "",
      fileId: v.fileId ?? undefined,
      decision: v.decision ?? undefined,
      at: iso(v.createdAt),
    })),
    transfers: transfers.map((x) => ({
      id: String(x.id),
      assetId: x.assetId,
      kind: x.kind,
      fromUser: x.fromUser ?? "",
      toUser: x.toUser ?? "",
      location: x.location ?? "",
      reason: x.reason ?? "",
      by: x.userName ?? "",
      at: iso(x.createdAt),
    })),
    now: new Date().toISOString(),
  };
}

function riskRowsToDto(rows: any[]): RiskAlert[] {
  return rows.map((r) => ({
    id: String(r.id),
    code: r.code,
    level: r.level as "high" | "medium" | "low",
    title: r.title,
    detail: r.detail ?? "",
    deptId: r.departmentId ?? "",
    date: iso(r.detectedAt),
    ref: r.ref ?? "",
    score: r.score,
    category: r.category ?? undefined,
    why: r.why ?? undefined,
    evidence: (r.evidence as { label: string; ref: string; value: string }[]) ?? undefined,
    guidance: r.guidance ?? undefined,
    investigator: r.investigator ?? undefined,
    status: (r.status as "open" | "investigating" | "closed") ?? "open",
  }));
}
