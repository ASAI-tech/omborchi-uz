/**
 * SHAFFOF TA'MINOT — boshlang'ich ma'lumotni PostgreSQLga yuklash.
 * Ishga tushirish:  node --experimental-strip-types scripts/seed.ts
 */
import "dotenv/config";
import { scryptSync, randomBytes } from "node:crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { eq } from "drizzle-orm";
import * as t from "../src/db/schema.ts";
import { seed, type Seed } from "../src/lib/data.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL topilmadi");
const db = drizzle(new Pool({ connectionString: url }));

const hash = (pw: string) => {
  const salt = randomBytes(12).toString("hex");
  return `${salt}:${scryptSync(pw, salt, 32).toString("hex")}`;
};
const PW = process.env.SEED_PASSWORD ?? "demo2026";

async function clear() {
  const tables = [
    "verifications", "transfers", "maintenance_tasks", "assets", "risk_alerts", "notifications",
    "audit_log", "stock_moves", "request_lines", "requests", "approval_rules", "products",
    "sessions", "users", "employees", "departments", "warehouses", "files", "institutions",
  ];
  for (const tbl of tables) await db.execute(`TRUNCATE ${tbl} RESTART IDENTITY CASCADE`);
}

async function main() {
  const data: Seed = seed();
  await clear();

  /* ------------------------------ muassasalar ----------------------------- */
  const KIND: Record<string, { kind: string; parent: string | null }> = {
    mv: { kind: "ministry", parent: null },
    tsh: { kind: "regional", parent: null },
    omtv: { kind: "ministry", parent: null },
    ssv: { kind: "ministry", parent: null },
    mirobod: { kind: "district", parent: "tsh" },
    school1: { kind: "school", parent: "mirobod" },
    hosp1: { kind: "hospital", parent: "ssv" },
  };
  const EXTRA = [
    { id: "mirobod", name: "Mirobod tumani maktab va maktabgacha ta'lim bo'limi", short: "MIROBOD TT", region: "Toshkent shahri, Mirobod tumani", inn: "308 445 102", admin: "Shahnoza Karimova", adminPhone: "+998 71 238-11-20", employees: 420 },
    { id: "school1", name: "28-maktab", short: "28-MAKTAB", region: "Toshkent shahri, Mirobod tumani", inn: "308 445 118", admin: "Gulnora Sodiqova", adminPhone: "+998 71 238-14-05", employees: 64 },
    { id: "hosp1", name: "3-shahar klinik kasalxonasi", short: "3-SKK", region: "Toshkent shahri, Mirzo Ulug'bek", inn: "306 771 903", admin: "Otabek Nazarov", adminPhone: "+998 71 264-70-11", employees: 310 },
  ];
  for (const i of [...data.institutions, ...EXTRA]) {
    const meta = KIND[i.id] ?? { kind: "other", parent: null };
    await db.insert(t.institutions).values({
      id: i.id, name: i.name, short: i.short, region: i.region, inn: i.inn,
      status: "active", since: (i as any).since ?? "2022-01-10",
      admin: i.admin, adminPhone: i.adminPhone,
      employees: (i as any).employees ?? 0, requestCount: 0,
      kind: meta.kind, parentId: meta.parent,
    });
  }

  const datasets = ["mv", "tsh"] as const;
  const warehouseFor = (inst: string) => (inst === "mv" ? ["wh-mv-a", "wh-mv-b"] : ["wh-tsh-a"]);

  for (const inst of datasets) {
    const d = data.datasets[inst];
    const whs = warehouseFor(inst);
    await db.insert(t.warehouses).values(
      whs.map((id, idx) => ({
        id,
        institutionId: inst,
        code: idx === 0 ? "OMB-1" : "OMB-2",
        name: idx === 0 ? "Asosiy ombor" : "Bo'lim ombori",
        location: idx === 0 ? "A–C raf, 1-etaj" : "B raf, 3-xona",
        manager: inst === "mv" ? "Jamshid Oripov" : "Ilhom Rustamov",
      }))
    );

    await db.insert(t.departments).values(
      d.departments.map((x) => ({ ...x, institutionId: inst }))
    );
    await db.insert(t.employees).values(
      d.employees.map((e) => ({
        id: e.id,
        institutionId: inst,
        departmentId: e.deptId,
        fio: e.fio,
        position: e.position,
        phone: e.phone,
        joined: e.joined,
        role: e.role,
        status: e.status,
      }))
    );

    const kindOf = (sku: string, category: string) =>
      category === "Elektronika" ? "equipment" : /^(TNR|SIY)/.test(sku) ? "maintenance" : "consumable";

    await db.insert(t.products).values(
      d.items.map((i, idx) => ({
        id: i.id,
        institutionId: inst,
        warehouseId: whs[idx % whs.length],
        sku: i.sku,
        name: i.name,
        category: i.category,
        kind: kindOf(i.sku, i.category),
        unit: i.unit,
        stock: i.stock,
        min: i.min,
        price: i.price,
        location: i.location,
        issuedMonth: i.issuedMonth,
        incoming: i.incoming,
      }))
    );

    await db.insert(t.approvalRules).values([
      { institutionId: inst, code: "R-01", name: "Oddiy xarjlanuvchi buyumlar (limit doirasida)", kind: "consumable", maxQty: 10, maxAmount: 500000, autoApprove: true, requiresSupervisor: false, active: true },
      { institutionId: inst, code: "R-02", name: "Qimmat jihoz va elektronika", kind: "equipment", maxQty: 1, maxAmount: 2000000, autoApprove: false, requiresSupervisor: true, active: true },
      { institutionId: inst, code: "R-03", name: "Ta'mir materiallari", kind: "maintenance", maxQty: 6, maxAmount: 800000, autoApprove: false, requiresSupervisor: false, active: true },
    ]);

    /* -------------------------------- so'rovlar ---------------------------- */
    for (const r of d.requests) {
      const rejected = r.status === "rejected";
      await db.insert(t.requests).values({
        id: r.id,
        institutionId: inst,
        code: r.code,
        employeeId: r.employeeId,
        departmentId: r.deptId,
        location: "3-xona, 2-etaj",
        reason: rejected ? "Ish uchun buyum kerak" : "Kundalik ish ta'minoti",
        justification: r.risk ? "Shoshilinch ish uchun — boshqaruvchi bilan kelishilgan" : null,
        status: r.status,
        priority: r.priority,
        rejectReason: rejected ? r.reason : null,
        history: r.history,
        origin: "seed",
        createdAt: new Date(r.createdAt),
        updatedAt: new Date(r.history[r.history.length - 1]?.at ?? r.createdAt),
      });
      await db.insert(t.requestLines).values(
        r.lines.map((l) => ({
          requestId: r.id,
          productId: l.itemId,
          qtyRequested: l.qty,
          qtyIssued: l.issued ?? 0,
          priceAt: d.items.find((i) => i.id === l.itemId)?.price ?? 0,
        }))
      );
    }

    /* ------------------------------ harakatlar ----------------------------- */
    for (const m of d.movements) {
      const prod = d.items.find((i) => i.id === m.itemId);
      const cur = prod?.stock ?? 0;
      const prev = m.type === "in" ? Math.max(0, cur - m.qty) : cur + m.qty;
      await db.insert(t.stockMoves).values({
        institutionId: inst,
        txCode: m.doc,
        type: m.type,
        productId: m.itemId,
        qty: m.qty,
        prevQty: prev,
        newQty: m.type === "in" ? prev + m.qty : Math.max(0, prev - m.qty),
        reason: m.type === "in" ? "Yetkazib beruvchidan qabul" : `So'rov bo'yicha berish`,
        requestId: null,
        userId: null,
        userName: m.by,
        warehouseId: whs[0],
        origin: "seed",
        createdAt: new Date(m.date),
      });
    }

    /* -------------------------------- aktivlar ----------------------------- */
    await db.insert(t.assets).values(
      d.assets.map((a) => ({
        id: a.id,
        institutionId: inst,
        inventoryNo: a.code,
        name: a.name,
        category: "Elektronika",
        departmentId: a.deptId,
        assignee: a.assignee,
        location: a.deptId === "d3" || a.deptId === "t4" ? "3-xona, 2-etaj" : "1-etaj, 12-xona",
        condition: a.condition,
        status: a.status,
        issuedAt: a.date,
        qrToken: randomBytes(16).toString("hex"),
      }))
    );

    /* ------------------------------- ta'mir -------------------------------- */
    await db.insert(t.maintenanceTasks).values(
      d.maintenance.map((m) => ({
        institutionId: inst,
        title: m.assetName,
        kind: m.type,
        building: "Boshqa bino",
        room: "2-etaj, 14-xona",
        assetId: m.assetId,
        departmentId: d.departments[0].id,
        technician: m.assigned,
        due: m.due.slice(0, 10),
        status: m.status === "bajarildi" ? "bajarildi-tasdiqlangan" : m.status,
        materials: [{ name: "Ta'mir komplekti", qty: 1 }],
        note: m.status === "bajarildi" ? "Ish yakunlandi va mustaqil tekshirildi" : null,
        verifiedBy: m.status === "bajarildi" ? "Aziza Rahimova" : null,
        origin: "seed",
      }))
    );

    /* --------------------------- bildirishnomalar -------------------------- */
    await db.insert(t.notifications).values(
      d.notifications.map((n, idx) => ({
        institutionId: inst,
        title: n.title,
        body: n.body,
        kind: n.kind,
        roles: n.roles,
        code: `SEED-${inst}-${idx}`,
        readBy: n.read ? ["*"] : [],
        createdAt: new Date(n.at),
      }))
    );

    /* ------------------------------ audit jurnali -------------------------- */
    await db.insert(t.auditLog).values(
      d.audit.map((a) => ({
        institutionId: inst,
        actor: a.actor,
        actorId: null,
        role: a.role,
        action: a.action,
        target: a.target,
        prevValue: null,
        newValue: null,
        txRef: null,
        level: a.level,
        note: null,
        origin: "seed",
        createdAt: new Date(a.at),
      }))
    );
  }

  /* -------------------------------- foydalanuvchilar ---------------------- */
  const accounts: { login: string; inst: string; emp?: string; role: string }[] = [
    { login: "super", inst: "mv", role: "super" },
    { login: "director", inst: "mv", emp: "e1", role: "director" },
    { login: "ombor", inst: "mv", emp: "e2", role: "manager" },
    { login: "xodim", inst: "mv", emp: "e3", role: "employee" },
    { login: "xodim2", inst: "mv", emp: "e7", role: "employee" },
    { login: "director2", inst: "tsh", emp: "te1", role: "director" },
    { login: "ombor2", inst: "tsh", emp: "te2", role: "manager" },
    { login: "xodim3", inst: "tsh", emp: "te3", role: "employee" },
  ];
  await db.insert(t.users).values(
    accounts.map((a) => ({
      institutionId: a.inst,
      employeeId: a.emp ?? null,
      login: a.login,
      passwordHash: hash(PW),
      role: a.role,
      status: "active",
      // faqat aniq vakolat berilgan foydalanuvchilar agregat ko'rinishini oladi
      supervision: a.role === "super" || a.login === "director",
    }))
  );

  /* ---------------------- maxfiy murojaatlar (seed) ---------------------- */
  await db.insert(t.reports).values([
    {
      institutionId: "mv", category: "unfair", title: "Bo'limlar kesimida tengsiz taqsimot",
      detail: "IT bo'limiga oylik 3 marta berilganda, kadrlar bo'limiga 1 marta berilmoqda. Sabab ko'rsatilmadi.",
      anonymous: true, reporterKey: "anonzmn1", status: "in_review", assignedTo: "Aziza Rahimova",
      createdAt: new Date(Date.now() - 3 * 864e5),
    },
    {
      institutionId: "mv", category: "refusal", title: "Sababsiz rad etish",
      detail: "REQ-2026-0413 rad etilganda sabab sifatida faqat «limit» deb yozilgan, qoida ko'rsatilmagan.",
      anonymous: false, reporterKey: "e7", status: "new",
      createdAt: new Date(Date.now() - 1 * 864e5),
    },
    {
      institutionId: "mv", category: "misuse", title: "Institut jihozidan shaxsiy foydalanish",
      detail: "Umumiy foydalanishdagi printer uchun tonker faqat bitta bo'limda ishlatilayotgani ko'zga tashlanmoqda.",
      anonymous: true, reporterKey: "anonzmn2", status: "resolved",
      resolution: "Inventarizatsiya o'tkazildi, tonker umumiy rafga ko'chirildi, qoida e'lon qilindi.",
      assignedTo: "Aziza Rahimova", createdAt: new Date(Date.now() - 9 * 864e5),
    },
  ]);

  /* ------------------------- integratsiyalar (seed) ---------------------- */
  await db.insert(t.integrations).values([
    { institutionId: "mv", system: "Buxgalteriya tizimi (1C:Enterprise)", kind: "accounting", endpoint: "https://api.buxgalteriya.uz/v2", authType: "OAuth2 / mTLS", status: "not_configured", config: { docType: "TTR", sync: "nightly" } },
    { institutionId: "mv", system: "HR — xodimlar ma'lumotnomasi", kind: "hr", endpoint: "hr://intranet/api/employees", authType: "API key (X-HR-Key)", status: "configured", config: { sync: "hourly", fields: ["fio", "department", "position"] }, lastTest: new Date(Date.now() - 3600e3), lastResult: "200 OK — 87 ta yozuv" },
    { institutionId: "mv", system: "Hukumat autentifikatsiyasi (ID)", kind: "auth", endpoint: "https://id.gov.uz/oauth/authorize", authType: "OIDC (authorization code)", status: "external_required", config: { clientId: "shaffof-taminot" } },
    { institutionId: "mv", system: "Elektron hujjat aylantirish (EDM)", kind: "edm", endpoint: "https://edm.gov.uz/api/v1/documents", authType: "Sertifikat + imzo", status: "external_required", config: { sign: "qualified" } },
    { institutionId: "mv", system: "Xarid va davlat xaridlari portali", kind: "procurement", endpoint: "https://procurement.uz/api/open/v1", authType: "API key", status: "not_configured", config: { category: "office" } },
    { institutionId: "mv", system: "SHAFFOF TA'MINOT — ochiq API (v1)", kind: "internal", endpoint: "/api/v1", authType: "X-API-Key (platforma ichki)", status: "ready", config: { scope: "read:requests,read:stock" } },
  ]);

  /* ------------------- hisoblangan ko'rsatkichlarni yangilash -------------- */
  for (const inst of datasets) {
    const deps = await db.select().from(t.departments).where(eq(t.departments.institutionId, inst));
    const reqs = await db.select({ code: t.requests.code }).from(t.requests).where(eq(t.requests.institutionId, inst));
    await db
      .update(t.institutions)
      .set({ employees: deps.reduce((s, x) => s + x.employees, 0), requestCount: reqs.length })
      .where(eq(t.institutions.id, inst));
  }

  const counts = await db.select().from(t.users);
  console.log(`✓ Seed yakunlandi: ${counts.length} ta foydalanuvchi, parol = "${PW}"`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
