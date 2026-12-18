// SHAFFOF TA'MINOT — seed data + formatters
// Deterministic timestamps so server and client render identical markup.

export type Role = "super" | "director" | "manager" | "employee";

export type ReqStatus =
  | "pending"
  | "review"
  | "approved"
  | "preparing"
  | "ready"
  | "issued"
  | "confirmed"
  | "rejected"
  | "cancelled";

export type ItemStatus = "ok" | "low" | "critical" | "out";

export interface Forecast {
  method: string;
  confidence: number;
  monthly: { m: string; actual: number | null; predicted: number | null }[];
  shortages: { itemId: string; name: string; stock: number; perDay: number; daysLeft: number | null; eta: string | null }[];
  topItems: { name: string; qty: number; value: number }[];
  spikes: { name: string; current: number; baseline: number; change: number }[];
  requirements: { name: string; qty: number; cost: number; reason: string }[];
}

export interface Institution {
  id: string;
  kind?: string;
  parentId?: string;
  name: string;
  short: string;
  region: string;
  inn: string;
  status: "active" | "suspended";
  since: string;
  admin: string;
  adminPhone: string;
  employees: number;
  requestCount: number;
}

export interface Department {
  id: string;
  name: string;
  head: string;
  employees: number;
  monthly: number; // so'm, oxirgi oy sarfi
  budget: number;
}

export interface Employee {
  id: string;
  fio: string;
  position: string;
  deptId: string;
  phone: string;
  joined: string;
  role: Role;
  status: "active" | "vacation" | "blocked";
}

export interface Item {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  stock: number;
  min: number;
  price: number;
  location: string;
  issuedMonth: number;
  incoming: number;
  /** consumable — xarjlanuvchi, equipment — jihoz, maintenance — ta'mir materiali */
  kind?: "consumable" | "equipment" | "maintenance";
  warehouseId?: string;
}

export interface Warehouse {
  id: string;
  code: string;
  name: string;
  location: string;
  manager: string;
}

export interface ApprovalRule {
  id: string;
  code: string;
  name: string;
  kind: string;
  maxQty: number;
  maxAmount: number;
  autoApprove: boolean;
  requiresSupervisor: boolean;
  active: boolean;
}

export interface Verification {
  id: string;
  subjectType: string;
  subjectId: string;
  kind: string;
  byUser: string;
  byRole: string;
  note: string;
  fileId?: number;
  decision?: string;
  at: string;
}

export interface Transfer {
  id: string;
  assetId: string;
  kind: string;
  fromUser: string;
  toUser: string;
  location: string;
  reason: string;
  by: string;
  at: string;
}

export interface ReqLine {
  itemId: string;
  name: string;
  qty: number;
  issued?: number;
}

export interface HistoryEntry {
  at: string;
  label: string;
  by: string;
  note?: string;
}

export interface Req {
  id: string;
  code: string;
  location?: string;
  justification?: string;
  decidedBy?: string;
  origin?: string;
  employeeName?: string;
  employeeId: string;
  deptId: string;
  lines: ReqLine[];
  createdAt: string;
  status: ReqStatus;
  eta?: string;
  reason?: string;
  priority: "odd" | "high";
  risk?: string;
  history: HistoryEntry[];
}

export interface Movement {
  id: string;
  reason?: string;
  requestId?: string;
  prevQty?: number;
  newQty?: number;
  origin?: string;
  type: "in" | "out";
  itemId: string;
  itemName: string;
  qty: number;
  date: string;
  doc: string;
  by: string;
  deptId?: string;
}

export interface Asset {
  id: string;
  code: string;
  name: string;
  assignee: string;
  deptId: string;
  date: string;
  condition: "Yaxshi" | "O'rta" | "Yomon";
  status: "faol" | "ta'mirda" | "yozib olingan";
  location?: string;
  qr?: string;
  category?: string;
}

export interface MaintTask {
  id: string;
  assetId: string;
  assetName: string;
  type: string;
  due: string;
  status: "kutilmoqda" | "jarayonda" | "bajarildi" | "bajarildi-tasdiqlangan" | "tekshiruvda";
  assigned: string;
  building?: string;
  room?: string;
  materials?: { name: string; qty: number }[];
  note?: string;
  photoFileId?: number;
  verifiedBy?: string;
  origin?: string;
  materialsRequired?: { name: string; qty: number }[];
  materialsIssued?: { name: string; qty: number }[];
  inspector?: string;
  gps?: string;
  work?: string;
}

export interface RiskAlert {
  id: string;
  code?: string;
  level: "high" | "medium" | "low";
  category?: string;
  why?: string;
  evidence?: { label: string; ref: string; value: string }[];
  guidance?: string;
  investigator?: string;
  title: string;
  detail: string;
  deptId: string;
  date: string;
  ref: string;
  score: number;
  status: "open" | "investigating" | "closed";
}

export interface AuditEvent {
  id: string;
  at: string;
  actor: string;
  role: Role;
  action: string;
  target: string;
  ip: string;
  level: "info" | "warn" | "critical";
  prev?: string;
  next?: string;
  txRef?: string;
  origin?: "live" | "seed";
  /** yangi yaratilgan yozuv — serverga sinxronlanadi */
  fresh?: boolean;
}

export interface Notif {
  id: string;
  at: string;
  title: string;
  body: string;
  kind: "request" | "alert" | "system" | "stock";
  read: boolean;
  roles: Role[];
  code?: string;
}

export interface Dataset {
  departments: Department[];
  employees: Employee[];
  items: Item[];
  requests: Req[];
  movements: Movement[];
  assets: Asset[];
  maintenance: MaintTask[];
  risks: RiskAlert[];
  audit: AuditEvent[];
  notifications: Notif[];
  monthly: { m: string; issued: number; value: number }[];
  warehouses?: Warehouse[];
  rules?: ApprovalRule[];
  forecast?: Forecast;
  verifications?: Verification[];
  transfers?: Transfer[];
  now?: string;
}

export interface Seed {
  institutions: Institution[];
  datasets: Record<string, Dataset>;
}

/** Fixed "now" for deterministic relative-time labels. */
export const NOW = new Date("2026-02-18T10:30:00+05:00");

const t = (days: number, h = 9, min = 0) => {
  const d = new Date(NOW);
  d.setDate(d.getDate() - days);
  d.setHours(h, min, 0, 0);
  return d.toISOString();
};

export const itemStatus = (i: Item): ItemStatus => {
  if (i.stock <= 0) return "out";
  if (i.stock < i.min * 0.5) return "critical";
  if (i.stock < i.min) return "low";
  return "ok";
};

export const STATUS_LABEL: Record<ReqStatus, string> = {
  pending: "Yuborilgan",
  review: "Tekshiruvda",
  approved: "Tasdiqlangan",
  preparing: "Tayyorlanmoqda",
  ready: "Olib ketishga tayyor",
  issued: "Berildi",
  confirmed: "Qabul qilindi",
  rejected: "Rad etilgan",
  cancelled: "Bekor qilindi",
};

export const STATUS_TONE: Record<ReqStatus, "warn" | "info" | "success" | "danger" | "muted"> = {
  pending: "info",
  review: "warn",
  approved: "info",
  preparing: "info",
  ready: "info",
  issued: "success",
  confirmed: "success",
  rejected: "danger",
  cancelled: "muted",
};

/* ------------------------------- formatters ------------------------------ */

export const num = (n: number) => Math.round(n).toLocaleString("ru-RU").replace(/\u00A0/g, " ");

export const sum = (n: number) => num(n) + " so'm";

export const shortSum = (n: number) => {
  if (n >= 1e9) return (n / 1e9).toFixed(1).replace(".", ",") + " mlrd";
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(".", ",") + " mln";
  if (n >= 1e3) return Math.round(n / 1e3) + " ming";
  return String(n);
};

export const dateFmt = (iso: string) =>
  new Date(iso).toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });

export const timeFmt = (iso: string) =>
  new Date(iso).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

export const dateTimeFmt = (iso: string) => `${dateFmt(iso)} ${timeFmt(iso)}`;

export const rel = (iso: string) => {
  const diff = NOW.getTime() - new Date(iso).getTime();
  const m = Math.round(diff / 60000);
  if (m < 1) return "hozirgina";
  if (m < 60) return `${m} daqiqa oldin`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} soat oldin`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} kun oldin`;
  return dateFmt(iso);
};

export const initials = (fio: string) =>
  fio
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

export const estMinutes = (status: ReqStatus) =>
  ({ pending: 25, review: 30, approved: 18, preparing: 12, ready: 4, issued: 0, confirmed: 0, rejected: 0, cancelled: 0 })[
    status
  ];

/* --------------------------------- seed --------------------------------- */

const MV_DEPTS: Department[] = [
  { id: "d1", name: "Boshqarma", head: "Nodira Abdullayeva", employees: 14, monthly: 8420000, budget: 96000000 },
  { id: "d2", name: "Moliya va buxgalteriya", head: "Mohira Yusupova", employees: 22, monthly: 12760000, budget: 144000000 },
  { id: "d3", name: "IT va raqamli transformatsiya", head: "Sardor Nazarov", employees: 18, monthly: 19340000, budget: 210000000 },
  { id: "d4", name: "Yuridik boshqarma", head: "Bekzod Tursunov", employees: 11, monthly: 6180000, budget: 78000000 },
  { id: "d5", name: "Kadrlar boshqarmasi", head: "Gulbahor Ismoilova", employees: 13, monthly: 5940000, budget: 72000000 },
  { id: "d6", name: "Axborot-tahlil bo'limi", head: "Otabek Karimov", employees: 9, monthly: 7260000, budget: 84000000 },
];

const MV_EMPLOYEES: Employee[] = [
  { id: "e1", fio: "Aziza Rahimova", position: "Muassasa direktori", deptId: "d1", phone: "+998 71 200-11-01", joined: "2019-03-11", role: "director", status: "active" },
  { id: "e2", fio: "Jamshid Oripov", position: "Ombor boshqaruvchisi", deptId: "d1", phone: "+998 71 200-11-04", joined: "2021-08-02", role: "manager", status: "active" },
  { id: "e3", fio: "Sardor Nazarov", position: "Yetakchi tizim muhandisi", deptId: "d3", phone: "+998 71 200-11-17", joined: "2022-01-19", role: "employee", status: "active" },
  { id: "e4", fio: "Mohira Yusupova", position: "Bosh buxgalter", deptId: "d2", phone: "+998 71 200-11-08", joined: "2018-06-04", role: "employee", status: "active" },
  { id: "e5", fio: "Bekzod Tursunov", position: "Yuridik boshqarma boshlig'i", deptId: "d4", phone: "+998 71 200-11-22", joined: "2020-09-14", role: "employee", status: "active" },
  { id: "e6", fio: "Gulbahor Ismoilova", position: "Kadr bo'limi mutaxassisi", deptId: "d5", phone: "+998 71 200-11-31", joined: "2023-02-06", role: "employee", status: "active" },
  { id: "e7", fio: "Otabek Karimov", position: "Tahlilchi", deptId: "d6", phone: "+998 71 200-11-45", joined: "2021-11-23", role: "employee", status: "active" },
  { id: "e8", fio: "Nodira Abdullayeva", position: "Boshqarma boshlig'i", deptId: "d1", phone: "+998 71 200-11-02", joined: "2017-04-17", role: "employee", status: "active" },
  { id: "e9", fio: "Rustam Xolmatov", position: "Injiner", deptId: "d3", phone: "+998 71 200-11-19", joined: "2024-05-13", role: "employee", status: "active" },
  { id: "e10", fio: "Kamola Sattorova", position: "Moliya mutaxassisi", deptId: "d2", phone: "+998 71 200-11-11", joined: "2022-07-25", role: "employee", status: "vacation" },
  { id: "e11", fio: "Shuhrat Aliyev", position: "Yurist", deptId: "d4", phone: "+998 71 200-11-24", joined: "2023-10-02", role: "employee", status: "active" },
  { id: "e12", fio: "Zilola Mamatqulova", position: "Kotib", deptId: "d1", phone: "+998 71 200-11-06", joined: "2024-01-15", role: "employee", status: "active" },
  { id: "e13", fio: "Aziz Yo'ldoshev", position: "Server administratori", deptId: "d3", phone: "+998 71 200-11-21", joined: "2020-02-10", role: "employee", status: "blocked" },
];

const MV_ITEMS: Item[] = [
  { id: "i1", sku: "QGS-A4-500", name: "A4 qog'oz, 500 varaq", category: "Qog'oz", unit: "papka", stock: 148, min: 40, price: 38000, location: "A-01", issuedMonth: 62, incoming: 100 },
  { id: "i2", sku: "RCH-KK-01", name: "Ruchka, ko'k siyoh", category: "Yozuv buyumlari", unit: "dona", stock: 620, min: 200, price: 2500, location: "B-04", issuedMonth: 310, incoming: 500 },
  { id: "i3", sku: "DTR-A5-48", name: "Daftar A5, 48 varaq", category: "Daftar", unit: "dona", stock: 96, min: 120, price: 12000, location: "B-01", issuedMonth: 184, incoming: 0 },
  { id: "i4", sku: "DTR-A4-96", name: "Daftar A4, 96 varaq", category: "Daftar", unit: "dona", stock: 210, min: 60, price: 19000, location: "B-02", issuedMonth: 97, incoming: 120 },
  { id: "i5", sku: "KRM-Q-10", name: "Keramik qalam, qora", category: "Yozuv buyumlari", unit: "dona", stock: 340, min: 100, price: 3500, location: "B-05", issuedMonth: 145, incoming: 200 },
  { id: "i6", sku: "TNR-26A", name: "Toner HP 26A", category: "Aksessuar", unit: "dona", stock: 6, min: 8, price: 420000, location: "C-02", issuedMonth: 4, incoming: 0 },
  { id: "i7", sku: "PKK-40", name: "Papka-klips, 40 mm", category: "Fixatsiya", unit: "dona", stock: 180, min: 50, price: 6000, location: "A-04", issuedMonth: 76, incoming: 100 },
  { id: "i8", sku: "KSS-01", name: "Kassa ro'yxati, nashr", category: "Qog'oz", unit: "kitob", stock: 24, min: 10, price: 22000, location: "A-06", issuedMonth: 9, incoming: 20 },
  { id: "i9", sku: "STK-55", name: "Stiker varaqasi, 5x5", category: "Fixatsiya", unit: "dona", stock: 75, min: 30, price: 9000, location: "B-07", issuedMonth: 38, incoming: 60 },
  { id: "i10", sku: "MRK-Q-01", name: "Marker, qora", category: "Yozuv buyumlari", unit: "dona", stock: 42, min: 40, price: 7000, location: "B-06", issuedMonth: 51, incoming: 0 },
  { id: "i11", sku: "BAT-AA4", name: "AA batareya, 4 dona", category: "Elektronika", unit: "to'plam", stock: 58, min: 20, price: 28000, location: "C-05", issuedMonth: 17, incoming: 40 },
  { id: "i12", sku: "SQN-OP", name: "Sichqoncha, optik", category: "Elektronika", unit: "dona", stock: 12, min: 10, price: 85000, location: "C-01", issuedMonth: 6, incoming: 10 },
  { id: "i13", sku: "KLV-RL", name: "Klaviatura, rus-lotin", category: "Elektronika", unit: "dona", stock: 5, min: 6, price: 145000, location: "C-03", issuedMonth: 3, incoming: 0 },
  { id: "i14", sku: "KNV-A4-100", name: "A4 konvert, 100 dona", category: "Qog'oz", unit: "quti", stock: 30, min: 15, price: 34000, location: "A-05", issuedMonth: 12, incoming: 25 },
  { id: "i15", sku: "BGM-12", name: "Bog'ich metall, 12 mm", category: "Fixatsiya", unit: "quti", stock: 90, min: 25, price: 15000, location: "A-03", issuedMonth: 21, incoming: 50 },
  { id: "i16", sku: "SIY-CN-01", name: "Siyoh printer Canon", category: "Aksessuar", unit: "dona", stock: 3, min: 5, price: 265000, location: "C-04", issuedMonth: 2, incoming: 0 },
];

const MV_REQUESTS: Req[] = [
  {
    id: "r1", code: "REQ-2026-0417", employeeId: "e3", deptId: "d3", createdAt: t(0, 10, 12),
    status: "pending", priority: "high",
    lines: [{ itemId: "i4", name: "Daftar A4, 96 varaq", qty: 5 }, { itemId: "i2", name: "Ruchka, ko'k siyoh", qty: 2 }],
    history: [
      { at: t(0, 10, 12), label: "So'rov yaratildi", by: "Sardor Nazarov", note: "Limit doirasida: 5/10 daftar, 2/5 ruchka" },
      { at: t(0, 10, 12), label: "Avtomatik tekshiruv: zaxira va limit OK", by: "Tizim" },
    ],
  },
  {
    id: "r2", code: "REQ-2026-0416", employeeId: "e4", deptId: "d2", createdAt: t(0, 9, 4),
    status: "ready", priority: "odd",
    lines: [{ itemId: "i1", name: "A4 qog'oz, 500 varaq", qty: 4 }, { itemId: "i7", name: "Papka-klips, 40 mm", qty: 6 }],
    history: [
      { at: t(0, 9, 4), label: "So'rov yaratildi", by: "Mohira Yusupova" },
      { at: t(0, 9, 21), label: "Tasdiqlandi", by: "Jamshid Oripov" },
      { at: t(0, 9, 38), label: "Tayyorlandi", by: "Jamshid Oripov", note: "To'plandi: A-01, A-04" },
      { at: t(0, 9, 41), label: "Olib ketishga tayyor", by: "Tizim", note: "Xodimga bildirishnoma yuborildi" },
    ],
  },
  {
    id: "r3", code: "REQ-2026-0415", employeeId: "e6", deptId: "d5", createdAt: t(0, 8, 47),
    status: "issued", priority: "odd",
    lines: [{ itemId: "i3", name: "Daftar A5, 48 varaq", qty: 8, issued: 8 }, { itemId: "i5", name: "Keramik qalam, qora", qty: 4, issued: 4 }],
    eta: t(0, 11, 0),
    history: [
      { at: t(0, 8, 47), label: "So'rov yaratildi", by: "Gulbahor Ismoilova" },
      { at: t(0, 8, 55), label: "Tasdiqlandi", by: "Jamshid Oripov" },
      { at: t(0, 9, 30), label: "Tayyorlandi", by: "Jamshid Oripov" },
      { at: t(0, 10, 15), label: "Berildi", by: "Jamshid Oripov", note: "Hujjat: CHQ-2026-0912" },
    ],
  },
  {
    id: "r4", code: "REQ-2026-0414", employeeId: "e7", deptId: "d6", createdAt: t(1, 15, 10),
    status: "confirmed", priority: "odd",
    lines: [{ itemId: "i9", name: "Stiker varaqasi, 5x5", qty: 3, issued: 3 }, { itemId: "i10", name: "Marker, qora", qty: 2, issued: 2 }],
    history: [
      { at: t(1, 15, 10), label: "So'rov yaratildi", by: "Otabek Karimov" },
      { at: t(1, 15, 26), label: "Tasdiqlandi", by: "Jamshid Oripov" },
      { at: t(1, 16, 2), label: "Berildi", by: "Jamshid Oripov", note: "Hujjat: CHQ-2026-0908" },
      { at: t(1, 16, 40), label: "Qabul qilindi", by: "Otabek Karimov", note: "Miqdor va nom mos" },
    ],
  },
  {
    id: "r5", code: "REQ-2026-0413", employeeId: "e9", deptId: "d3", createdAt: t(1, 11, 25),
    status: "rejected", priority: "odd", risk: "Limitdan oshiq so'rov",
    lines: [{ itemId: "i11", name: "AA batareya, 4 dona", qty: 30 }, { itemId: "i12", name: "Sichqoncha, optik", qty: 10 }],
    reason: "Oylik limit: batareya uchun 5 dona. Sichqoncha faqat nosoz jihoz almashtirishda beriladi.",
    history: [
      { at: t(1, 11, 25), label: "So'rov yaratildi", by: "Rustam Xolmatov" },
      { at: t(1, 11, 44), label: "Rad etildi", by: "Jamshid Oripov", note: "Limitdan oshiq: 30 > 5" },
    ],
  },
  {
    id: "r6", code: "REQ-2026-0412", employeeId: "e12", deptId: "d1", createdAt: t(1, 9, 15),
    status: "preparing", priority: "odd",
    lines: [{ itemId: "i1", name: "A4 qog'oz, 500 varaq", qty: 2 }, { itemId: "i14", name: "A4 konvert, 100 dona", qty: 3 }],
    history: [
      { at: t(1, 9, 15), label: "So'rov yaratildi", by: "Zilola Mamatqulova" },
      { at: t(1, 9, 31), label: "Tasdiqlandi", by: "Jamshid Oripov" },
      { at: t(1, 9, 52), label: "Tayyorlash boshlandi", by: "Jamshid Oripov" },
    ],
  },
  {
    id: "r7", code: "REQ-2026-0411", employeeId: "e5", deptId: "d4", createdAt: t(2, 14, 5),
    status: "confirmed", priority: "odd",
    lines: [{ itemId: "i8", name: "Kassa ro'yxati, nashr", qty: 2, issued: 2 }],
    history: [
      { at: t(2, 14, 5), label: "So'rov yaratildi", by: "Bekzod Tursunov" },
      { at: t(2, 14, 20), label: "Tasdiqlandi", by: "Jamshid Oripov" },
      { at: t(2, 15, 0), label: "Berildi", by: "Jamshid Oripov", note: "Hujjat: CHQ-2026-0901" },
      { at: t(2, 15, 22), label: "Qabul qilindi", by: "Bekzod Tursunov" },
    ],
  },
  {
    id: "r8", code: "REQ-2026-0410", employeeId: "e11", deptId: "d4", createdAt: t(2, 10, 40),
    status: "cancelled", priority: "odd",
    lines: [{ itemId: "i13", name: "Klaviatura, rus-lotin", qty: 1 }],
    reason: "Xodim so'rovni o'zi bekor qildi — jihoz topildi.",
    history: [
      { at: t(2, 10, 40), label: "So'rov yaratildi", by: "Shuhrat Aliyev" },
      { at: t(2, 11, 2), label: "Bekor qilindi", by: "Shuhrat Aliyev" },
    ],
  },
  {
    id: "r9", code: "REQ-2026-0409", employeeId: "e8", deptId: "d1", createdAt: t(3, 13, 30),
    status: "pending", priority: "odd",
    lines: [{ itemId: "i15", name: "Bog'ich metall, 12 mm", qty: 4 }, { itemId: "i7", name: "Papka-klips, 40 mm", qty: 10 }],
    history: [{ at: t(3, 13, 30), label: "So'rov yaratildi", by: "Nodira Abdullayeva" }],
  },
  {
    id: "r10", code: "REQ-2026-0408", employeeId: "e10", deptId: "d2", createdAt: t(4, 16, 12),
    status: "confirmed", priority: "odd",
    lines: [{ itemId: "i4", name: "Daftar A4, 96 varaq", qty: 6, issued: 6 }],
    history: [
      { at: t(4, 16, 12), label: "So'rov yaratildi", by: "Kamola Sattorova" },
      { at: t(4, 16, 30), label: "Tasdiqlandi", by: "Jamshid Oripov" },
      { at: t(5, 9, 10), label: "Berildi", by: "Jamshid Oripov", note: "Hujjat: CHQ-2026-0894" },
      { at: t(5, 9, 44), label: "Qabul qilindi", by: "Kamola Sattorova" },
    ],
  },
  {
    id: "r11", code: "REQ-2026-0407", employeeId: "e3", deptId: "d3", createdAt: t(6, 10, 5),
    status: "confirmed", priority: "odd", risk: "Takroriy so'rov (bir xil buyum, 48 soat)",
    lines: [{ itemId: "i2", name: "Ruchka, ko'k siyoh", qty: 10, issued: 0 }],
    reason: "Limit bo'yicha qisman berildi: 5 dona.",
    history: [
      { at: t(6, 10, 5), label: "So'rov yaratildi", by: "Sardor Nazarov" },
      { at: t(6, 10, 22), label: "Rad etildi (qisman)", by: "Jamshid Oripov", note: "Limit 5 dona" },
      { at: t(6, 11, 0), label: "Berildi: 5 dona", by: "Jamshid Oripov", note: "CHQ-2026-0881" },
      { at: t(6, 11, 35), label: "Qabul qilindi", by: "Sardor Nazarov" },
    ],
  },
  {
    id: "r12", code: "REQ-2026-0406", employeeId: "e13", deptId: "d3", createdAt: t(7, 9, 45),
    status: "rejected", priority: "high", risk: "Bloklangan xodim so'rovi",
    lines: [{ itemId: "i6", name: "Toner HP 26A", qty: 5 }],
    reason: "Xodim faoliyati bloklangan (kadrlar buyrug'i №47). Ruxsat etilmagan.",
    history: [
      { at: t(7, 9, 45), label: "So'rov yaratildi", by: "Aziz Yo'ldoshev" },
      { at: t(7, 9, 46), label: "Avtomatik rad etildi", by: "Tizim", note: "Ruxsat darajasi yetarli emas" },
    ],
  },
];

const MV_MOVEMENTS: Movement[] = [
  { id: "m1", type: "in", itemId: "i1", itemName: "A4 qog'oz, 500 varaq", qty: 100, date: t(0, 8, 30), doc: "KIR-2026-0341", by: "Jamshid Oripov" },
  { id: "m2", type: "out", itemId: "i4", itemName: "Daftar A4, 96 varaq", qty: 8, date: t(0, 10, 15), doc: "CHQ-2026-0912", by: "Jamshid Oripov", deptId: "d5" },
  { id: "m3", type: "out", itemId: "i2", itemName: "Ruchka, ko'k siyoh", qty: 4, date: t(0, 10, 15), doc: "CHQ-2026-0912", by: "Jamshid Oripov", deptId: "d5" },
  { id: "m4", type: "in", itemId: "i4", itemName: "Daftar A4, 96 varaq", qty: 120, date: t(1, 9, 0), doc: "KIR-2026-0338", by: "Jamshid Oripov" },
  { id: "m5", type: "out", itemId: "i9", itemName: "Stiker varaqasi, 5x5", qty: 3, date: t(1, 16, 2), doc: "CHQ-2026-0908", by: "Jamshid Oripov", deptId: "d6" },
  { id: "m6", type: "out", itemId: "i10", itemName: "Marker, qora", qty: 2, date: t(1, 16, 2), doc: "CHQ-2026-0908", by: "Jamshid Oripov", deptId: "d6" },
  { id: "m7", type: "in", itemId: "i2", itemName: "Ruchka, ko'k siyoh", qty: 500, date: t(2, 11, 30), doc: "KIR-2026-0334", by: "Jamshid Oripov" },
  { id: "m8", type: "out", itemId: "i8", itemName: "Kassa ro'yxati, nashr", qty: 2, date: t(2, 15, 0), doc: "CHQ-2026-0901", by: "Jamshid Oripov", deptId: "d4" },
  { id: "m9", type: "out", itemId: "i1", itemName: "A4 qog'oz, 500 varaq", qty: 6, date: t(4, 9, 20), doc: "CHQ-2026-0894", by: "Jamshid Oripov", deptId: "d2" },
  { id: "m10", type: "in", itemId: "i5", itemName: "Keramik qalam, qora", qty: 200, date: t(5, 14, 10), doc: "KIR-2026-0329", by: "Jamshid Oripov" },
  { id: "m11", type: "out", itemId: "i4", itemName: "Daftar A4, 96 varaq", qty: 6, date: t(5, 9, 10), doc: "CHQ-2026-0894", by: "Jamshid Oripov", deptId: "d2" },
  { id: "m12", type: "out", itemId: "i2", itemName: "Ruchka, ko'k siyoh", qty: 5, date: t(6, 11, 0), doc: "CHQ-2026-0881", by: "Jamshid Oripov", deptId: "d3" },
  { id: "m13", type: "in", itemId: "i7", itemName: "Papka-klips, 40 mm", qty: 100, date: t(8, 10, 0), doc: "KIR-2026-0321", by: "Jamshid Oripov" },
  { id: "m14", type: "out", itemId: "i11", itemName: "AA batareya, 4 dona", qty: 5, date: t(9, 15, 45), doc: "CHQ-2026-0870", by: "Jamshid Oripov", deptId: "d3" },
];

const MV_ASSETS: Asset[] = [
  { id: "a1", code: "AK-2024-0118", name: "Dell OptiPlex 7010, ish stansiya", assignee: "Sardor Nazarov", deptId: "d3", date: "2024-03-12", condition: "Yaxshi", status: "faol" },
  { id: "a2", code: "AK-2023-0074", name: "HP LaserJet M507, printer", assignee: "Mohira Yusupova", deptId: "d2", date: "2023-07-01", condition: "O'rta", status: "faol" },
  { id: "a3", code: "AK-2025-0212", name: "Lenovo ThinkPad E14, noutbuk", assignee: "Aziza Rahimova", deptId: "d1", date: "2025-01-20", condition: "Yaxshi", status: "faol" },
  { id: "a4", code: "AK-2022-0031", name: "Sharp MX-3070, ko'paytirgich", assignee: "Boshqarma", deptId: "d1", date: "2022-05-09", condition: "Yomon", status: "ta'mirda" },
  { id: "a5", code: "AK-2024-0155", name: "Samsung 27\" monitor", assignee: "Otabek Karimov", deptId: "d6", date: "2024-09-18", condition: "Yaxshi", status: "faol" },
  { id: "a6", code: "AK-2021-0009", name: "Epson L6290, printer", assignee: "Gulbahor Ismoilova", deptId: "d5", date: "2021-11-03", condition: "O'rta", status: "faol" },
  { id: "a7", code: "AK-2023-0090", name: "Kamera konferensiya (Logitech)", assignee: "Axborot xizmati", deptId: "d1", date: "2023-02-14", condition: "Yaxshi", status: "faol" },
  { id: "a8", code: "AK-2020-0004", name: "Server HP ProLiant DL380", assignee: "Aziz Yo'ldoshev", deptId: "d3", date: "2020-06-30", condition: "O'rta", status: "yozib olingan" },
];

const MV_MAINT: MaintTask[] = [
  { id: "mt1", assetId: "a4", assetName: "Sharp MX-3070, ko'paytirgich", type: "Rejalashtirilgan ta'mir", due: t(-3), status: "jarayonda", assigned: "Texnik xizmat" },
  { id: "mt2", assetId: "a2", assetName: "HP LaserJet M507, printer", type: "Toner almashtirish", due: t(4), status: "kutilmoqda", assigned: "Jamshid Oripov" },
  { id: "mt3", assetId: "a6", assetName: "Epson L6290, printer", type: "Tozalash va kalibratsiya", due: t(9), status: "kutilmoqda", assigned: "Texnik xizmat" },
  { id: "mt4", assetId: "a1", assetName: "Dell OptiPlex 7010, ish stansiya", type: "OS yangilash", due: t(1), status: "bajarildi", assigned: "Rustam Xolmatov" },
  { id: "mt5", assetId: "a7", assetName: "Kamera konferensiya (Logitech)", type: "Firmware yangilash", due: t(12), status: "kutilmoqda", assigned: "Sardor Nazarov" },
];

const MV_RISKS: RiskAlert[] = [
  { id: "k1", level: "high", title: "Limitdan 6 barobar oshiq so'rov", detail: "Rustam Xolmatov tomonidan 30 dona AA batareya so'raldi (oylik limit — 5 dona). So'rov avtomatik bloklandi va rad etildi.", deptId: "d3", date: t(1, 11, 25), ref: "REQ-2026-0413", score: 86, status: "closed" },
  { id: "k2", level: "high", title: "Bloklangan xodimdan so'rov", detail: "Faoliyati bloklangan xodim tomonidan yuqori qiymatli tonker so'raldi. Ruxsat darajasi yetarli emas — rad etildi.", deptId: "d3", date: t(7, 9, 45), ref: "REQ-2026-0406", score: 92, status: "investigating" },
  { id: "k3", level: "medium", title: "48 soat ichida takroriy so'rov", detail: "Bir xil xodim tomonidan ikki kun davomida bir xil buyum bo'yicha ikkita so'rov. Qisman berildi.", deptId: "d3", date: t(6, 10, 5), ref: "REQ-2026-0407", score: 61, status: "open" },
  { id: "k4", level: "medium", title: "Bo'lim kesimida keskin o'sish", detail: "IT bo'limining oylik sarfi o'tgan o'rtacha ko'rsatkichdan 42% yuqori. Tushuntirish talab qilinadi.", deptId: "d3", date: t(3, 12, 0), ref: "ANOM-2026-0044", score: 58, status: "open" },
  { id: "k5", level: "low", title: "Inventarizatsiya farqi", detail: "C-04 rafida 2 dona siyoh printer fizik hisobda ko'rsatilganidan kam topildi. Hujjatlashtirish oqimi boshlandi.", deptId: "d1", date: t(2, 17, 30), ref: "INV-2026-0017", score: 37, status: "investigating" },
  { id: "k6", level: "low", title: "Ish vaqtidan tashqarida berish", detail: "CHQ-2026-0894 hujjati 09:10 da, ombor ochilishidan oldin rasmiylashtirilgan.", deptId: "d1", date: t(5, 9, 10), ref: "CHQ-2026-0894", score: 24, status: "closed" },
];

const MV_AUDIT: AuditEvent[] = [
  { id: "au1", at: t(0, 10, 15), actor: "Jamshid Oripov", role: "manager", action: "Berish hujjati yaratildi", target: "CHQ-2026-0912", ip: "10.12.4.31", level: "info" },
  { id: "au2", at: t(0, 10, 12), actor: "Sardor Nazarov", role: "employee", action: "So'rov yaratildi", target: "REQ-2026-0417", ip: "10.12.7.88", level: "info" },
  { id: "au3", at: t(0, 9, 41), actor: "Tizim", role: "manager", action: "Bildirishnoma yuborildi", target: "REQ-2026-0416", ip: "internal", level: "info" },
  { id: "au4", at: t(1, 11, 44), actor: "Jamshid Oripov", role: "manager", action: "So'rov rad etildi", target: "REQ-2026-0413", ip: "10.12.4.31", level: "warn" },
  { id: "au5", at: t(1, 11, 25), actor: "Tizim", role: "employee", action: "Risk qoidasi ishga tushdi", target: "LIMIT-OVERFLOW", ip: "internal", level: "critical" },
  { id: "au6", at: t(1, 9, 31), actor: "Jamshid Oripov", role: "manager", action: "So'rov tasdiqlandi", target: "REQ-2026-0412", ip: "10.12.4.31", level: "info" },
  { id: "au7", at: t(2, 15, 0), actor: "Jamshid Oripov", role: "manager", action: "Berish hujjati yaratildi", target: "CHQ-2026-0901", ip: "10.12.4.31", level: "info" },
  { id: "au8", at: t(2, 17, 30), actor: "Aziza Rahimova", role: "director", action: "Inventarizatsiya farqi qayd etildi", target: "INV-2026-0017", ip: "10.12.1.7", level: "warn" },
  { id: "au9", at: t(3, 12, 0), actor: "Tizim", role: "director", action: "Anomalija aniqlandi", target: "ANOM-2026-0044", ip: "internal", level: "warn" },
  { id: "au10", at: t(4, 8, 12), actor: "Aziza Rahimova", role: "director", action: "Ruxsatlar o'zgartirildi", target: "KADRLAR/berish_limiti", ip: "10.12.1.7", level: "warn" },
  { id: "au11", at: t(5, 9, 10), actor: "Jamshid Oripov", role: "manager", action: "Berish hujjati yaratildi", target: "CHQ-2026-0894", ip: "10.12.4.31", level: "info" },
  { id: "au12", at: t(6, 11, 0), actor: "Jamshid Oripov", role: "manager", action: "Qisman berish qayd etildi", target: "REQ-2026-0407", ip: "10.12.4.31", level: "warn" },
  { id: "au13", at: t(7, 9, 46), actor: "Tizim", role: "employee", action: "Ruxsat darajasi yetarli emas", target: "REQ-2026-0406", ip: "internal", level: "critical" },
  { id: "au14", at: t(8, 10, 0), actor: "Jamshid Oripov", role: "manager", action: "Kirish qabul qilindi", target: "KIR-2026-0321", ip: "10.12.4.31", level: "info" },
];

const MV_NOTIFS: Notif[] = [
  { id: "n1", at: t(0, 10, 12), title: "Yangi so'rov: REQ-2026-0417", body: "Sardor Nazarov 5 daftar va 2 ruchka so'radi. Tasdiqlash kutilmoqda.", kind: "request", read: false, roles: ["manager", "director"] },
  { id: "n2", at: t(0, 9, 41), title: "So'rov tayyorlanmoqda", body: "REQ-2026-0416 tayyorlandi va olib ketishga tayyor.", kind: "request", read: false, roles: ["employee", "director"] },
  { id: "n3", at: t(0, 8, 30), title: "Kirish qabul qilindi", body: "KIR-2026-0341: 100 dona A4 qog'oz omborga qabul qilindi.", kind: "stock", read: true, roles: ["manager", "director"] },
  { id: "n4", at: t(1, 11, 25), title: "Yuqori risk: LIMIT-OVERFLOW", body: "Oylik limitdan 6 barobar oshiq so'rov avtomatik bloklandi.", kind: "alert", read: false, roles: ["director", "manager", "super"] },
  { id: "n5", at: t(1, 16, 40), title: "Qabul qilindi", body: "REQ-2026-0414 — Otabek Karimov tovarlarni qabul qildi.", kind: "request", read: true, roles: ["manager", "director"] },
  { id: "n6", at: t(2, 17, 30), title: "Inventarizatsiya farqi", body: "C-04 rafida 2 dona siyoh printer kam topildi.", kind: "stock", read: false, roles: ["manager", "director"] },
  { id: "n7", at: t(3, 7, 30), title: "Minimal zaxira ogohlantirishi", body: "16 ta buyum minimal zaxiradan pastda. Yetkazib berishga buyurtma kerak.", kind: "stock", read: true, roles: ["manager", "director"] },
  { id: "n8", at: t(4, 8, 0), title: "Ruxsatlar o'zgartirildi", body: "Kadrlar boshqarmasi uchun berish limiti o'zgartirildi.", kind: "system", read: true, roles: ["director", "super"] },
];

const MONTHLY = [
  { m: "Mar", issued: 812, value: 41200000 },
  { m: "Apr", issued: 764, value: 38600000 },
  { m: "May", issued: 903, value: 47100000 },
  { m: "Iyn", issued: 721, value: 35900000 },
  { m: "Iyl", issued: 648, value: 31400000 },
  { m: "Avg", issued: 590, value: 28700000 },
  { m: "Sen", issued: 986, value: 52300000 },
  { m: "Okt", issued: 1042, value: 56800000 },
  { m: "Noy", issued: 977, value: 51100000 },
  { m: "Dek", issued: 1113, value: 61400000 },
  { m: "Yan", issued: 874, value: 44900000 },
  { m: "Fev", issued: 692, value: 36200000 },
];

const MV: Dataset = {
  departments: MV_DEPTS,
  employees: MV_EMPLOYEES,
  items: MV_ITEMS,
  requests: MV_REQUESTS,
  movements: MV_MOVEMENTS,
  assets: MV_ASSETS,
  maintenance: MV_MAINT,
  risks: MV_RISKS,
  audit: MV_AUDIT,
  notifications: MV_NOTIFS,
  monthly: MONTHLY,
};

/* ---------------- second institution (isolated dataset) ---------------- */

const TSH: Dataset = {
  departments: [
    { id: "t1", name: "Hokimlik apparati", head: "Feruza Qodirova", employees: 26, monthly: 9120000, budget: 110000000 },
    { id: "t2", name: "Moliya boshqarmasi", head: "Ilhom Rustamov", employees: 17, monthly: 7340000, budget: 88000000 },
    { id: "t3", name: "Aholi bilan ishlash", head: "Dilfuza Yo'ldosheva", employees: 12, monthly: 4260000, budget: 52000000 },
    { id: "t4", name: "Axborot xizmati", head: "Kamron Aliyev", employees: 8, monthly: 5180000, budget: 61000000 },
  ],
  employees: [
    { id: "te1", fio: "Feruza Qodirova", position: "Hokim o'rinbosari", deptId: "t1", phone: "+998 71 230-40-10", joined: "2018-04-02", role: "director", status: "active" },
    { id: "te2", fio: "Ilhom Rustamov", position: "Ombor mudiri", deptId: "t2", phone: "+998 71 230-40-22", joined: "2020-10-12", role: "manager", status: "active" },
    { id: "te3", fio: "Kamron Aliyev", position: "Kotib", deptId: "t4", phone: "+998 71 230-40-31", joined: "2023-03-06", role: "employee", status: "active" },
    { id: "te4", fio: "Dilfuza Yo'ldosheva", position: "Bo'lim boshlig'i", deptId: "t3", phone: "+998 71 230-40-44", joined: "2021-01-18", role: "employee", status: "active" },
    { id: "te5", fio: "Oybek Xasanov", position: "Moliya mutaxassisi", deptId: "t2", phone: "+998 71 230-40-27", joined: "2022-09-05", role: "employee", status: "active" },
    { id: "te6", fio: "Malika Ergasheva", position: "Axborot xodimi", deptId: "t4", phone: "+998 71 230-40-36", joined: "2024-02-19", role: "employee", status: "active" },
  ],
  items: [
    { id: "ti1", sku: "QGS-A4-500", name: "A4 qog'oz, 500 varaq", category: "Qog'oz", unit: "papka", stock: 64, min: 30, price: 38500, location: "A-01", issuedMonth: 38, incoming: 50 },
    { id: "ti2", sku: "RCH-KK-01", name: "Ruchka, ko'k siyoh", category: "Yozuv buyumlari", unit: "dona", stock: 240, min: 100, price: 2600, location: "B-02", issuedMonth: 128, incoming: 200 },
    { id: "ti3", sku: "DTR-A5-48", name: "Daftar A5, 48 varaq", category: "Daftar", unit: "dona", stock: 41, min: 60, price: 12500, location: "B-01", issuedMonth: 74, incoming: 0 },
    { id: "ti4", sku: "PKK-40", name: "Papka-klips, 40 mm", category: "Fixatsiya", unit: "dona", stock: 96, min: 40, price: 6200, location: "A-04", issuedMonth: 33, incoming: 60 },
    { id: "ti5", sku: "TNR-26A", name: "Toner HP 26A", category: "Aksessuar", unit: "dona", stock: 2, min: 4, price: 430000, location: "C-02", issuedMonth: 1, incoming: 0 },
    { id: "ti6", sku: "STK-55", name: "Stiker varaqasi, 5x5", category: "Fixatsiya", unit: "dona", stock: 52, min: 25, price: 9200, location: "B-07", issuedMonth: 19, incoming: 40 },
    { id: "ti7", sku: "KRM-Q-10", name: "Keramik qalam, qora", category: "Yozuv buyumlari", unit: "dona", stock: 180, min: 80, price: 3600, location: "B-05", issuedMonth: 66, incoming: 100 },
    { id: "ti8", sku: "KNV-A4-100", name: "A4 konvert, 100 dona", category: "Qog'oz", unit: "quti", stock: 18, min: 12, price: 35000, location: "A-05", issuedMonth: 7, incoming: 20 },
  ],
  requests: [
    {
      id: "tr1", code: "REQ-2026-0118", employeeId: "te3", deptId: "t4", createdAt: t(0, 9, 40),
      status: "pending", priority: "odd",
      lines: [{ itemId: "ti2", name: "Ruchka, ko'k siyoh", qty: 10 }, { itemId: "ti6", name: "Stiker varaqasi, 5x5", qty: 2 }],
      history: [{ at: t(0, 9, 40), label: "So'rov yaratildi", by: "Kamron Aliyev" }],
    },
    {
      id: "tr2", code: "REQ-2026-0117", employeeId: "te5", deptId: "t2", createdAt: t(0, 8, 20),
      status: "approved", priority: "odd",
      lines: [{ itemId: "ti1", name: "A4 qog'oz, 500 varaq", qty: 3 }],
      history: [
        { at: t(0, 8, 20), label: "So'rov yaratildi", by: "Oybek Xasanov" },
        { at: t(0, 8, 55), label: "Tasdiqlandi", by: "Ilhom Rustamov" },
      ],
    },
    {
      id: "tr3", code: "REQ-2026-0116", employeeId: "te4", deptId: "t3", createdAt: t(1, 14, 10),
      status: "confirmed", priority: "odd",
      lines: [{ itemId: "ti4", name: "Papka-klips, 40 mm", qty: 5, issued: 5 }],
      history: [
        { at: t(1, 14, 10), label: "So'rov yaratildi", by: "Dilfuza Yo'ldosheva" },
        { at: t(1, 14, 35), label: "Tasdiqlandi", by: "Ilhom Rustamov" },
        { at: t(1, 15, 20), label: "Berildi", by: "Ilhom Rustamov", note: "CHQ-2026-0311" },
        { at: t(1, 15, 50), label: "Qabul qilindi", by: "Dilfuza Yo'ldosheva" },
      ],
    },
    {
      id: "tr4", code: "REQ-2026-0115", employeeId: "te6", deptId: "t4", createdAt: t(3, 11, 5),
      status: "rejected", priority: "odd", risk: "Limitdan oshiq so'rov",
      lines: [{ itemId: "ti5", name: "Toner HP 26A", qty: 6 }],
      reason: "Toner limiti — 2 dona/oy. Zaxirada faqat 2 dona mavjud.",
      history: [
        { at: t(3, 11, 5), label: "So'rov yaratildi", by: "Malika Ergasheva" },
        { at: t(3, 11, 30), label: "Rad etildi", by: "Ilhom Rustamov", note: "Limit va zaxira yetarli emas" },
      ],
    },
    {
      id: "tr5", code: "REQ-2026-0114", employeeId: "te3", deptId: "t4", createdAt: t(5, 10, 0),
      status: "confirmed", priority: "odd",
      lines: [{ itemId: "ti7", name: "Keramik qalam, qora", qty: 4, issued: 4 }],
      history: [
        { at: t(5, 10, 0), label: "So'rov yaratildi", by: "Kamron Aliyev" },
        { at: t(5, 10, 18), label: "Tasdiqlandi", by: "Ilhom Rustamov" },
        { at: t(5, 11, 0), label: "Berildi", by: "Ilhom Rustamov", note: "CHQ-2026-0302" },
        { at: t(5, 11, 25), label: "Qabul qilindi", by: "Kamron Aliyev" },
      ],
    },
  ],
  movements: [
    { id: "tm1", type: "in", itemId: "ti1", itemName: "A4 qog'oz, 500 varaq", qty: 50, date: t(1, 9, 0), doc: "KIR-2026-0121", by: "Ilhom Rustamov" },
    { id: "tm2", type: "out", itemId: "ti4", itemName: "Papka-klips, 40 mm", qty: 5, date: t(1, 15, 20), doc: "CHQ-2026-0311", by: "Ilhom Rustamov", deptId: "t3" },
    { id: "tm3", type: "in", itemId: "ti2", itemName: "Ruchka, ko'k siyoh", qty: 200, date: t(3, 10, 30), doc: "KIR-2026-0118", by: "Ilhom Rustamov" },
    { id: "tm4", type: "out", itemId: "ti7", itemName: "Keramik qalam, qora", qty: 4, date: t(5, 11, 0), doc: "CHQ-2026-0302", by: "Ilhom Rustamov", deptId: "t4" },
    { id: "tm5", type: "in", itemId: "ti6", itemName: "Stiker varaqasi, 5x5", qty: 40, date: t(7, 14, 0), doc: "KIR-2026-0114", by: "Ilhom Rustamov" },
  ],
  assets: [
    { id: "ta1", code: "AK-2023-0402", name: "HP ProBook 450, noutbuk", assignee: "Feruza Qodirova", deptId: "t1", date: "2023-05-11", condition: "Yaxshi", status: "faol" },
    { id: "ta2", code: "AK-2022-0311", name: "Canon iR2206, ko'paytirgich", assignee: "Moliya boshqarmasi", deptId: "t2", date: "2022-08-22", condition: "O'rta", status: "faol" },
    { id: "ta3", code: "AK-2024-0517", name: "Samsung monitor 24\"", assignee: "Kamron Aliyev", deptId: "t4", date: "2024-02-01", condition: "Yaxshi", status: "faol" },
    { id: "ta4", code: "AK-2021-0140", name: "Konditsioner 12K, zal", assignee: "Hokimlik apparati", deptId: "t1", date: "2021-06-14", condition: "Yomon", status: "ta'mirda" },
  ],
  maintenance: [
    { id: "tmt1", assetId: "ta4", assetName: "Konditsioner 12K, zal", type: "Rejalashtirilgan ta'mir", due: t(-6), status: "jarayonda", assigned: "Texnik xizmat" },
    { id: "tmt2", assetId: "ta2", assetName: "Canon iR2206, ko'paytirgich", type: "Vositani almashtirish", due: t(6), status: "kutilmoqda", assigned: "Ilhom Rustamov" },
  ],
  risks: [
    { id: "tk1", level: "medium", title: "Limitdan oshiq tonker so'rovi", detail: "6 dona tonker so'raldi (limit 2 dona). Rad etildi.", deptId: "t4", date: t(3, 11, 5), ref: "REQ-2026-0115", score: 64, status: "closed" },
    { id: "tk2", level: "low", title: "Minimal zaxira buzilishi", detail: "Daftar A5 zaxirasi minimal darajadan pastda (41 < 60).", deptId: "t2", date: t(2, 8, 0), ref: "INV-2026-0009", score: 31, status: "open" },
  ],
  audit: [
    { id: "tau1", at: t(0, 9, 40), actor: "Kamron Aliyev", role: "employee", action: "So'rov yaratildi", target: "REQ-2026-0118", ip: "10.22.1.14", level: "info" },
    { id: "tau2", at: t(0, 8, 55), actor: "Ilhom Rustamov", role: "manager", action: "So'rov tasdiqlandi", target: "REQ-2026-0117", ip: "10.22.3.9", level: "info" },
    { id: "tau3", at: t(1, 15, 20), actor: "Ilhom Rustamov", role: "manager", action: "Berish hujjati yaratildi", target: "CHQ-2026-0311", ip: "10.22.3.9", level: "info" },
    { id: "tau4", at: t(3, 11, 30), actor: "Ilhom Rustamov", role: "manager", action: "So'rov rad etildi", target: "REQ-2026-0115", ip: "10.22.3.9", level: "warn" },
    { id: "tau5", at: t(4, 9, 0), actor: "Feruza Qodirova", role: "director", action: "Ruxsatlar o'zgartirildi", target: "OVB/berish_limiti", ip: "10.22.0.4", level: "warn" },
  ],
  notifications: [
    { id: "tn1", at: t(0, 9, 40), title: "Yangi so'rov: REQ-2026-0118", body: "Kamron Aliyev 10 ruchka va 2 stiker so'radi.", kind: "request", read: false, roles: ["manager", "director"] },
    { id: "tn2", at: t(2, 8, 0), title: "Minimal zaxira", body: "Daftar A5 minimal zaxiradan pastda.", kind: "stock", read: false, roles: ["manager", "director"] },
    { id: "tn3", at: t(3, 11, 5), title: "Risk: LIMIT-OVERFLOW", body: "Toner uchun limitdan oshiq so'rov rad etildi.", kind: "alert", read: true, roles: ["director", "manager", "super"] },
    { id: "tn4", at: t(5, 11, 25), title: "Qabul qilindi", body: "REQ-2026-0114 tasdiqlandi.", kind: "request", read: true, roles: ["manager"] },
  ],
  monthly: MONTHLY.map((x, i) => ({ m: x.m, issued: Math.round(x.issued * 0.34), value: Math.round(x.value * 0.31) })),
};

export const seed = (): Seed => ({
  institutions: [
    { id: "mv", name: "O'zbekiston Respublikasi Moliya vazirligi", short: "MOLIYA VZ", region: "Toshkent shahri, Shayxontohur tumani", inn: "302 456 789", status: "active", since: "2016-01-15", admin: "Dilnoza Ergasheva", adminPhone: "+998 71 200-00-01", employees: 87, requestCount: 1284 },
    { id: "tsh", name: "Toshkent shahar hokimligi", short: "TOSHKENT SHH", region: "Toshkent shahri, Mirobod tumani", inn: "301 778 220", status: "active", since: "2018-06-01", admin: "Dilnoza Ergasheva", adminPhone: "+998 71 200-00-01", employees: 63, requestCount: 612 },
    { id: "omtv", name: "Oliy va o'rta maxsus ta'lim vazirligi", short: "OMT VZ", region: "Toshkent shahri, Yunusobod tumani", inn: "305 112 904", status: "suspended", since: "2019-09-10", admin: "Saida Xakimova", adminPhone: "+998 71 235-77-10", employees: 112, requestCount: 940 },
    { id: "ssv", name: "Sog'liqni saqlash vazirligi", short: "SSV", region: "Toshkent shahri, Mirzo Ulug'bek", inn: "307 664 018", status: "active", since: "2021-03-22", admin: "Otabek Mahmudov", adminPhone: "+998 71 267-30-40", employees: 143, requestCount: 1502 },
  ],
  datasets: { mv: MV, tsh: TSH, omtv: TSH, ssv: TSH },
});
