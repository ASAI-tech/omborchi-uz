import {
  pgTable,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  serial,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

/* ------------------------------- tenants -------------------------------- */

export const institutions = pgTable("institutions", {
  id: varchar("id", { length: 32 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  short: varchar("short", { length: 32 }).notNull(),
  region: varchar("region", { length: 255 }).notNull(),
  inn: varchar("inn", { length: 32 }),
  status: varchar("status", { length: 16 }).notNull().default("active"),
  since: varchar("since", { length: 16 }),
  admin: varchar("admin", { length: 120 }),
  adminPhone: varchar("admin_phone", { length: 32 }),
  employees: integer("employees").notNull().default(0),
  requestCount: integer("request_count").notNull().default(0),
  perms: jsonb("perms"),
  /** tashkilot turi: ministry | regional | district | school | university | hospital | other | private */
  kind: varchar("kind", { length: 24 }).notNull().default("other"),
  /** ierarxiya: yuqori tashkilot (masalan tuman → viloyat → vazirlik) */
  parentId: varchar("parent_id", { length: 32 }),
  /** saqlash siyosati va integratsiya sozlamalari */
  settings: jsonb("settings"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const warehouses = pgTable("warehouses", {
  id: varchar("id", { length: 32 }).primaryKey(),
  institutionId: varchar("institution_id", { length: 32 }).notNull(),
  code: varchar("code", { length: 16 }).notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  location: varchar("location", { length: 160 }).notNull(),
  manager: varchar("manager", { length: 120 }),
});

export const departments = pgTable("departments", {
  id: varchar("id", { length: 32 }).primaryKey(),
  institutionId: varchar("institution_id", { length: 32 }).notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  head: varchar("head", { length: 120 }),
  employees: integer("employees").notNull().default(0),
  monthly: integer("monthly").notNull().default(0),
  budget: integer("budget").notNull().default(0),
});

export const employees = pgTable("employees", {
  id: varchar("id", { length: 32 }).primaryKey(),
  institutionId: varchar("institution_id", { length: 32 }).notNull(),
  departmentId: varchar("department_id", { length: 32 }).notNull(),
  fio: varchar("fio", { length: 120 }).notNull(),
  position: varchar("position", { length: 140 }),
  phone: varchar("phone", { length: 32 }),
  joined: varchar("joined", { length: 16 }),
  role: varchar("role", { length: 16 }).notNull().default("employee"),
  status: varchar("status", { length: 16 }).notNull().default("active"),
});

/* -------------------------------- auth ---------------------------------- */

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    institutionId: varchar("institution_id", { length: 32 }).notNull(),
    employeeId: varchar("employee_id", { length: 32 }),
    login: varchar("login", { length: 64 }).notNull(),
    passwordHash: varchar("password_hash", { length: 200 }).notNull(),
    role: varchar("role", { length: 16 }).notNull(),
    status: varchar("status", { length: 16 }).notNull().default("active"),
    /** faqat bu bayroq yoqilgan foydalanuvchi agregat (milliy) ko'rinishini oladi */
    supervision: boolean("supervision").notNull().default(false),
    lastLogin: timestamp("last_login", { withTimezone: true }),
  },
  (t) => [uniqueIndex("users_login_key").on(t.login)]
);

export const sessions = pgTable(
  "sessions",
  {
    token: varchar("token", { length: 64 }).primaryKey(),
    userId: integer("user_id").notNull(),
    institutionId: varchar("institution_id", { length: 32 }).notNull(),
    role: varchar("role", { length: 16 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ip: varchar("ip", { length: 48 }),
    userAgent: varchar("user_agent", { length: 200 }),
  },
  (t) => [index("sessions_user_idx").on(t.userId)]
);

/* ------------------------------- inventory ------------------------------ */

export const products = pgTable(
  "products",
  {
    id: varchar("id", { length: 32 }).primaryKey(),
    institutionId: varchar("institution_id", { length: 32 }).notNull(),
    warehouseId: varchar("warehouse_id", { length: 32 }),
    sku: varchar("sku", { length: 32 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    category: varchar("category", { length: 60 }).notNull(),
    kind: varchar("kind", { length: 24 }).notNull().default("consumable"),
    unit: varchar("unit", { length: 24 }).notNull(),
    stock: integer("stock").notNull().default(0),
    min: integer("min").notNull().default(0),
    price: integer("price").notNull().default(0),
    location: varchar("location", { length: 24 }),
    issuedMonth: integer("issued_month").notNull().default(0),
    incoming: integer("incoming").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("products_inst_idx").on(t.institutionId), index("idx_products_inst_kind").on(t.institutionId, t.kind)]
);

export const stockMoves = pgTable(
  "stock_moves",
  {
    id: serial("id").primaryKey(),
    institutionId: varchar("institution_id", { length: 32 }).notNull(),
    txCode: varchar("tx_code", { length: 32 }).notNull(),
    type: varchar("type", { length: 16 }).notNull(),
    productId: varchar("product_id", { length: 32 }).notNull(),
    qty: integer("qty").notNull(),
    prevQty: integer("prev_qty").notNull().default(0),
    newQty: integer("new_qty").notNull().default(0),
    reason: text("reason"),
    requestId: varchar("request_id", { length: 32 }),
    userId: varchar("user_id", { length: 32 }),
    userName: varchar("user_name", { length: 120 }),
    warehouseId: varchar("warehouse_id", { length: 32 }),
    origin: varchar("origin", { length: 16 }).notNull().default("live"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("moves_inst_idx").on(t.institutionId), index("idx_moves_inst_date").on(t.institutionId, t.createdAt)]
);

export const approvalRules = pgTable("approval_rules", {
  id: serial("id").primaryKey(),
  institutionId: varchar("institution_id", { length: 32 }).notNull(),
  code: varchar("code", { length: 16 }).notNull(),
  name: varchar("name", { length: 140 }).notNull(),
  kind: varchar("kind", { length: 24 }).notNull().default("consumable"),
  maxQty: integer("max_qty").notNull().default(10),
  maxAmount: integer("max_amount").notNull().default(500000),
  autoApprove: boolean("auto_approve").notNull().default(false),
  requiresSupervisor: boolean("requires_supervisor").notNull().default(false),
  active: boolean("active").notNull().default(true),
});

/* ------------------------------- requests ------------------------------- */

export const requests = pgTable(
  "requests",
  {
    id: varchar("id", { length: 32 }).primaryKey(),
    institutionId: varchar("institution_id", { length: 32 }).notNull(),
    code: varchar("code", { length: 32 }).notNull(),
    employeeId: varchar("employee_id", { length: 32 }).notNull(),
    departmentId: varchar("department_id", { length: 32 }).notNull(),
    location: varchar("location", { length: 160 }),
    reason: text("reason"),
    justification: text("justification"),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    priority: varchar("priority", { length: 12 }).notNull().default("odd"),
    eta: timestamp("eta", { withTimezone: true }),
    rejectReason: text("reject_reason"),
    decidedBy: varchar("decided_by", { length: 120 }),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    history: jsonb("history").notNull().default([]),
    origin: varchar("origin", { length: 16 }).notNull().default("live"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("requests_inst_idx").on(t.institutionId), index("idx_requests_inst_status").on(t.institutionId, t.status)]
);

export const requestLines = pgTable(
  "request_lines",
  {
    id: serial("id").primaryKey(),
    requestId: varchar("request_id", { length: 32 }).notNull(),
    productId: varchar("product_id", { length: 32 }).notNull(),
    qtyRequested: integer("qty_requested").notNull(),
    qtyIssued: integer("qty_issued").notNull().default(0),
    priceAt: integer("price_at").notNull().default(0),
  },
  (t) => [index("lines_request_idx").on(t.requestId)]
);

/* ------------------------- assets / verification ------------------------ */

export const assets = pgTable("assets", {
  id: varchar("id", { length: 32 }).primaryKey(),
  institutionId: varchar("institution_id", { length: 32 }).notNull(),
  inventoryNo: varchar("inventory_no", { length: 40 }).notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  category: varchar("category", { length: 60 }),
  departmentId: varchar("department_id", { length: 32 }),
  assignee: varchar("assignee", { length: 120 }),
  location: varchar("location", { length: 160 }),
  condition: varchar("condition", { length: 16 }),
  status: varchar("status", { length: 20 }),
  issuedAt: varchar("issued_at", { length: 16 }),
  qrToken: varchar("qr_token", { length: 64 }),
});

export const transfers = pgTable("transfers", {
  id: serial("id").primaryKey(),
  institutionId: varchar("institution_id", { length: 32 }).notNull(),
  assetId: varchar("asset_id", { length: 32 }).notNull(),
  kind: varchar("kind", { length: 16 }).notNull(),
  fromUser: varchar("from_user", { length: 120 }),
  toUser: varchar("to_user", { length: 120 }),
  location: varchar("location", { length: 160 }),
  reason: text("reason"),
  userName: varchar("user_name", { length: 120 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const maintenanceTasks = pgTable("maintenance_tasks", {
  id: serial("id").primaryKey(),
  institutionId: varchar("institution_id", { length: 32 }).notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  kind: varchar("kind", { length: 40 }),
  building: varchar("building", { length: 120 }),
  room: varchar("room", { length: 60 }),
  assetId: varchar("asset_id", { length: 32 }),
  departmentId: varchar("department_id", { length: 32 }),
  technician: varchar("technician", { length: 120 }),
  due: varchar("due", { length: 16 }),
  status: varchar("status", { length: 32 }).notNull().default("kutilmoqda"),
  materials: jsonb("materials").notNull().default([]),
  materialsRequired: jsonb("materials_required").notNull().default([]),
  materialsIssued: jsonb("materials_issued").notNull().default([]),
  inspector: varchar("inspector", { length: 120 }),
  gps: varchar("gps", { length: 64 }),
  work: text("work"),
  note: text("note"),
  photoFileId: integer("photo_file_id"),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  verifiedBy: varchar("verified_by", { length: 120 }),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  origin: varchar("origin", { length: 16 }).notNull().default("live"),
});

export const verifications = pgTable("verifications", {
  id: serial("id").primaryKey(),
  institutionId: varchar("institution_id", { length: 32 }).notNull(),
  subjectType: varchar("subject_type", { length: 24 }).notNull(),
  subjectId: varchar("subject_id", { length: 40 }).notNull(),
  kind: varchar("kind", { length: 24 }).notNull(),
  byUser: varchar("by_user", { length: 120 }).notNull(),
  byRole: varchar("by_role", { length: 24 }).notNull(),
  note: text("note"),
  fileId: integer("file_id"),
  decision: varchar("decision", { length: 24 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/* --------------------------- system / control --------------------------- */

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  institutionId: varchar("institution_id", { length: 32 }).notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  body: text("body"),
  kind: varchar("kind", { length: 16 }).notNull().default("system"),
  roles: jsonb("roles").notNull().default([]),
  code: varchar("code", { length: 64 }),
  readBy: jsonb("read_by").notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const riskAlerts = pgTable(
  "risk_alerts",
  {
    id: serial("id").primaryKey(),
    institutionId: varchar("institution_id", { length: 32 }).notNull(),
    code: varchar("code", { length: 64 }).notNull(),
    level: varchar("level", { length: 12 }).notNull(),
    title: varchar("title", { length: 180 }).notNull(),
    detail: text("detail"),
    departmentId: varchar("department_id", { length: 32 }),
    ref: varchar("ref", { length: 64 }),
    score: integer("score").notNull().default(30),
    category: varchar("category", { length: 40 }),
    why: text("why"),
    /** nima bo'lgani / nima uchun belgilandi / qo'llab-quvvatlovchi yozuvlar */
    evidence: jsonb("evidence"),
    guidance: text("guidance"),
    investigator: varchar("investigator", { length: 120 }),
    status: varchar("status", { length: 20 }).notNull().default("open"),
    detectedAt: timestamp("detected_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("risk_code_key").on(t.institutionId, t.code)]
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: serial("id").primaryKey(),
    institutionId: varchar("institution_id", { length: 32 }).notNull().default("mv"),
    actor: varchar("actor", { length: 120 }).notNull(),
    actorId: varchar("actor_id", { length: 32 }),
    role: varchar("role", { length: 16 }).notNull(),
    action: varchar("action", { length: 200 }).notNull(),
    target: varchar("target", { length: 120 }).notNull(),
    prevValue: text("prev_value"),
    newValue: text("new_value"),
    txRef: varchar("tx_ref", { length: 64 }),
    level: varchar("level", { length: 16 }).notNull().default("info"),
    note: text("note"),
    origin: varchar("origin", { length: 16 }).notNull().default("live"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("audit_inst_idx").on(t.institutionId), index("idx_audit_inst_date").on(t.institutionId, t.createdAt)]
);

/** Maxfiy (whistleblowing) murojaatlar — reportyor shaxsi cheklanadi. */
export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  institutionId: varchar("institution_id", { length: 32 }).notNull(),
  category: varchar("category", { length: 40 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  detail: text("detail").notNull(),
  anonymous: boolean("anonymous").notNull().default(true),
  /** shifrli reportyor identifikatori — ochiq matnda saqlanmaydi */
  reporterKey: varchar("reporter_key", { length: 64 }),
  status: varchar("status", { length: 20 }).notNull().default("new"),
  assignedTo: varchar("assigned_to", { length: 120 }),
  resolution: text("resolution"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/** Tashqi tizimlar bilan integratsiya konfiguratsiyasi (API-only, autentifikatsiya talab qiladi). */
export const integrations = pgTable("integrations", {
  id: serial("id").primaryKey(),
  institutionId: varchar("institution_id", { length: 32 }).notNull(),
  system: varchar("system", { length: 60 }).notNull(),
  kind: varchar("kind", { length: 40 }).notNull(),
  endpoint: text("endpoint"),
  authType: varchar("auth_type", { length: 40 }),
  status: varchar("status", { length: 24 }).notNull().default("not_configured"),
  config: jsonb("config"),
  lastTest: timestamp("last_test", { withTimezone: true }),
  lastResult: varchar("last_result", { length: 120 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const files = pgTable("files", {
  id: serial("id").primaryKey(),
  institutionId: varchar("institution_id", { length: 32 }).notNull(),
  path: text("path").notNull(),
  filename: varchar("filename", { length: 200 }).notNull(),
  mime: varchar("mime", { length: 80 }),
  size: integer("size").notNull().default(0),
  uploadedBy: varchar("uploaded_by", { length: 120 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
