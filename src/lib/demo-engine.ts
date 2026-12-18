import { seed, type Dataset, type Institution, type ReqLine, type Role } from "./data";
import { DEFAULT_PERMS, type PermKey } from "./perms";

export interface DemoUser {
  id: string;
  login: string;
  fio: string;
  role: Role;
  employeeId: string;
  position: string;
  institutionId: string;
  deptId: string;
  supervision?: boolean;
}

export const DEMO_USERS: Record<string, DemoUser> = {
  director: {
    id: "u-director",
    login: "director",
    fio: "Aziza Rahimova",
    role: "director",
    employeeId: "e2",
    position: "Direktor",
    institutionId: "mv",
    deptId: "d1",
  },
  ombor: {
    id: "u-ombor",
    login: "ombor",
    fio: "Jamshid Oripov",
    role: "manager",
    employeeId: "e3",
    position: "Ombor boshqaruvchisi",
    institutionId: "mv",
    deptId: "d1",
  },
  xodim: {
    id: "u-xodim",
    login: "xodim",
    fio: "Sardor Nazarov",
    role: "employee",
    employeeId: "e1",
    position: "Bosh mutaxassis",
    institutionId: "mv",
    deptId: "d2",
  },
  super: {
    id: "u-super",
    login: "super",
    fio: "Dilnoza Ergasheva",
    role: "super",
    employeeId: "e2",
    position: "Super administrator",
    institutionId: "mv",
    deptId: "d1",
  },
  director2: {
    id: "u-director2",
    login: "director2",
    fio: "Feruza Qodirova",
    role: "director",
    employeeId: "te2",
    position: "Direktor",
    institutionId: "tsh",
    deptId: "t1",
  },
  ombor2: {
    id: "u-ombor2",
    login: "ombor2",
    fio: "Ilhom Rustamov",
    role: "manager",
    employeeId: "te3",
    position: "Ombor boshqaruvchisi",
    institutionId: "tsh",
    deptId: "t1",
  },
  xodim3: {
    id: "u-xodim3",
    login: "xodim3",
    fio: "Kamron Aliyev",
    role: "employee",
    employeeId: "te1",
    position: "Mutaxassis",
    institutionId: "tsh",
    deptId: "t2",
  },
};

export interface DemoState {
  institutions: Institution[];
  datasets: Record<string, Dataset>;
  perms: Record<PermKey, Record<Role, boolean>>;
  integrations: Record<string, any[]>;
  whistleblow: Record<string, any[]>;
  currentLogin: string | null;
  currentInstId: string;
}

const STORAGE_KEY = "shaffof_taminot_demo_v3";

const DEFAULT_INTEGRATIONS = [
  { id: "int-1c", code: "1c-enterprise", name: "1C:Enterprise / Buxgalteriya", category: "ERP", status: "connected", endpoint: "https://erp.internal/1c/odata", lastSync: "2026-02-18T09:15:00+05:00", latencyMs: 42 },
  { id: "int-oneid", code: "oneid-gov", name: "OneID (Yagona identifikatsiya)", category: "Auth", status: "connected", endpoint: "https://sso.egov.uz/oauth2", lastSync: "2026-02-18T10:00:00+05:00", latencyMs: 28 },
  { id: "int-eimzo", code: "e-imzo", name: "E-IMZO Elektron raqamli imzo", category: "Signature", status: "configured", endpoint: "https://e-imzo.uz/verify", lastSync: "2026-02-17T16:40:00+05:00", latencyMs: 65 },
  { id: "int-uzasbo", code: "uzasbo", name: "UzASBO G'aznachilik", category: "Finance", status: "disconnected", endpoint: "https://uzasbo.mf.uz/api", lastSync: null, latencyMs: null },
];

const DEFAULT_WHISTLEBLOW = [
  { id: "wb-1", code: "WB-2026-014", category: "unfair", title: "Ombor navbatidan tashqari berish holati", detail: "O'tgan hafta kartrijlar navbatda turgan xodimlar qolib, boshqa bo'limga ustunlik berilgani kuzatildi.", status: "in_review", anonymous: true, createdAt: "2026-02-16T11:20:00+05:00", resolution: null },
  { id: "wb-2", code: "WB-2026-011", category: "quality", title: "Qog'oz sifati shartnomaga mos emas", detail: "Yangi partiya A4 qog'ozlar printerda tiqilib qolmoqda, tekshiruv zarur.", status: "resolved", anonymous: false, createdAt: "2026-02-11T14:05:00+05:00", resolution: "Yetkazib beruvchiga dalolatnoma tuzilib, partiya almashtirildi." },
];

export function createInitialDemoState(): DemoState {
  const s = seed();
  return {
    institutions: s.institutions,
    datasets: s.datasets,
    perms: JSON.parse(JSON.stringify(DEFAULT_PERMS)),
    integrations: {
      mv: JSON.parse(JSON.stringify(DEFAULT_INTEGRATIONS)),
      tsh: JSON.parse(JSON.stringify(DEFAULT_INTEGRATIONS)),
    },
    whistleblow: {
      mv: JSON.parse(JSON.stringify(DEFAULT_WHISTLEBLOW)),
      tsh: JSON.parse(JSON.stringify(DEFAULT_WHISTLEBLOW)),
    },
    currentLogin: null,
    currentInstId: "mv",
  };
}

export function loadDemoState(): DemoState {
  if (typeof window === "undefined") return createInitialDemoState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDemoState();
    const parsed = JSON.parse(raw) as DemoState;
    if (!parsed?.datasets || !parsed?.institutions) return createInitialDemoState();
    return parsed;
  } catch {
    return createInitialDemoState();
  }
}

export function saveDemoState(state: DemoState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function resetDemoState(): DemoState {
  const fresh = createInitialDemoState();
  saveDemoState(fresh);
  return fresh;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function addAuditEntry(
  ds: Dataset,
  user: DemoUser,
  action: string,
  target: string,
  level: "info" | "warn" | "critical" = "info"
) {
  ds.audit.unshift({
    id: `au-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    at: nowIso(),
    actor: user.fio,
    role: user.role,
    action,
    target,
    ip: "127.0.0.1 (Demo)",
    level,
  });
}

export function applyRequestLines(
  ds: Dataset,
  lines: ReqLine[],
  user: DemoUser,
  meta: { reason?: string; location?: string; justification?: string; departmentId?: string; priority?: "odd" | "high" }
) {
  const code = `REQ-2026-${String(1200 + ds.requests.length).padStart(4, "0")}`;
  const totalQty = lines.reduce((a, l) => a + l.qty, 0);
  const totalValue = lines.reduce((a, l) => {
    const it = ds.items.find((x) => x.id === l.itemId);
    return a + (it ? it.price * l.qty : 0);
  }, 0);

  const activeRule = (ds.rules ?? []).find((r) => r.active);
  const maxQty = activeRule?.maxQty ?? 20;
  const maxAmount = activeRule?.maxAmount ?? 15000000;
  const autoApprove = Boolean(activeRule?.autoApprove) && totalQty <= maxQty && totalValue <= maxAmount;

  const status = autoApprove ? "approved" : "pending";
  const newReq = {
    id: `r-${Date.now()}`,
    code,
    employeeId: user.employeeId || ds.employees[0]?.id || "e1",
    employeeName: user.fio,
    deptId: meta.departmentId || user.deptId || ds.departments[0]?.id || "d1",
    createdAt: nowIso(),
    lines,
    status: status as any,
    reason: meta.reason || "Bo'lim ehtiyoji uchun",
    location: meta.location || "Bosh bino",
    justification: meta.justification,
    priority: meta.priority || "odd",
    decidedBy: autoApprove ? "Avtomatik qoida" : undefined,
    history: [
      { at: nowIso(), label: "So'rov yaratildi", by: user.fio },
      ...(autoApprove
        ? [{ at: nowIso(), label: "Avtomatik tasdiqlandi", by: "Qoida dvigateli" }]
        : []),
    ],
  };

  ds.requests.unshift(newReq);

  if (totalQty > maxQty || totalValue > maxAmount) {
    ds.risks.unshift({
      id: `rk-${Date.now()}`,
      level: "high",
      title: `Limitdan oshiq so'rov: ${code}`,
      detail: `${user.fio} ${totalQty} birlik (${totalValue.toLocaleString()} so'm) so'radi.`,
      deptId: newReq.deptId,
      date: nowIso(),
      ref: code,
      score: 78,
      status: "open",
    });
  }

  ds.notifications.unshift({
    id: `n-${Date.now()}`,
    at: nowIso(),
    title: `Yangi so'rov: ${code}`,
    body: `${user.fio} yangi so'rov yubordi (${lines.length} pozitsiya).`,
    kind: "request",
    read: false,
    roles: ["director", "manager"],
  });

  addAuditEntry(ds, user, "So'rov yaratildi", code, totalQty > maxQty ? "warn" : "info");
  return { code, status, message: autoApprove ? "Avtomatik tasdiqlandi" : "Tasdiqlash kutilmoqda" };
}
