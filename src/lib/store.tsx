"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Dataset, Employee, Institution, ReqLine, Role } from "./data";
import { PERMS, DEFAULT_PERMS, ROLE_LABEL, type PermKey } from "./perms";

export { PERMS, DEFAULT_PERMS, ROLE_LABEL };
export type { PermKey, Role };

/** Demo hisoblar (parol bir xil) — kirish sahifasida ham ko'rsatiladi. */
export const DEMO_PASSWORD = "demo2026";
export const DEMO_ACCOUNTS: Record<string, Record<Role, string>> = {
  mv: { super: "super", director: "director", manager: "ombor", employee: "xodim" },
  tsh: { super: "super", director: "director2", manager: "ombor2", employee: "xodim3" },
};

export interface ToastMsg {
  id: number;
  title: string;
  desc?: string;
  tone: "success" | "warn" | "danger" | "info";
}

interface SessionUser {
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

export interface SubmitInput {
  lines: ReqLine[];
  reason?: string;
  location?: string;
  justification?: string;
  departmentId?: string;
  priority?: "odd" | "high";
}

interface Ctx {
  status: "loading" | "anon" | "auth";
  institutions: Institution[];
  inst: Institution;
  instId: string;
  setInstId: (id: string) => void;
  d: Dataset;
  role: Role;
  setRole: (r: Role) => void;
  user: SessionUser;
  perms: Record<PermKey, Record<Role, boolean>>;
  can: (k: PermKey) => boolean;
  togglePerm: (k: PermKey, r: Role) => Promise<void>;
  toasts: ToastMsg[];
  toast: (t: Omit<ToastMsg, "id">) => void;
  dismiss: (id: number) => void;
  login: (login: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  reload: () => Promise<void>;
  api: (path: string, body?: unknown, okTitle?: string) => Promise<any>;
  submitRequest: (input: ReqLine[] | SubmitInput) => Promise<string | null>;
  approve: (id: string) => Promise<void>;
  reject: (id: string, reason: string) => Promise<void>;
  startPrepare: (id: string) => Promise<void>;
  markReady: (id: string) => Promise<void>;
  issue: (id: string, lines: { itemId: string; qty: number }[]) => Promise<string | null>;
  confirmReceipt: (id: string) => Promise<void>;
  cancelRequest: (id: string) => Promise<void>;
  reportIssue: (id: string, text: string) => Promise<void>;
  adjustStock: (itemId: string, delta: number, note: string) => Promise<void>;
  receiveStock: (itemId: string, qty: number, reason: string) => Promise<void>;
  addItem: (p: { name: string; category: string; unit: string; stock: number; min: number; price: number; kind?: string; sku?: string }) => Promise<void>;
  addEmployee: (p: { fio: string; position: string; deptId: string; phone: string }) => Promise<void>;
  saveRules: (rules: { id: string; maxQty: number; maxAmount: number; autoApprove: boolean; requiresSupervisor: boolean; active: boolean }[]) => Promise<void>;
  transferAsset: (id: string, p: { action: string; toUser?: string; location?: string; reason: string }) => Promise<void>;
  maintenanceAction: (id: string, p: { action: string; note?: string; fileId?: number; decision?: string; inspector?: string; materialsIssued?: { name: string; qty: number }[] }) => Promise<void>;
  uploadFile: (file: File) => Promise<{ id: number; url: string } | null>;
  readNotif: (id: string) => Promise<void>;
  readAll: () => Promise<void>;
  setRisk: (id: string, status: "open" | "investigating" | "closed") => Promise<void>;
  toggleInstitution: (id: string) => Promise<void>;
  createInstitution: (p: { name: string; region: string; inn: string }) => Promise<void>;
}

const EMPTY: Dataset = {
  departments: [], employees: [], items: [], requests: [], movements: [], assets: [],
  maintenance: [], risks: [], audit: [], notifications: [], monthly: [],
  warehouses: [], rules: [], verifications: [], transfers: [],
};

const StoreCtx = createContext<Ctx | null>(null);

export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore must be used inside StoreProvider");
  return c;
};

let toastSeq = 1;

export function StoreProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "anon" | "auth">("loading");
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [dataset, setDataset] = useState<Dataset>(EMPTY);
  const [instId, setInstIdState] = useState("mv");
  const [perms, setPerms] = useState<Record<PermKey, Record<Role, boolean>>>(DEFAULT_PERMS);
  const [session, setSession] = useState<SessionUser | null>(null);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const bootRef = useRef(false);

  const toast = useCallback((t: Omit<ToastMsg, "id">) => {
    const id = toastSeq++;
    setToasts((p) => [...p, { ...t, id }]);
    setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 5000);
  }, []);
  const dismiss = useCallback((id: number) => setToasts((p) => p.filter((x) => x.id !== id)), []);

  const fail = useCallback(
    (data: any, status: number) => {
      const msg = data?.error ?? `Server xatosi (${status})`;
      toast({ title: "Amal bajarilmadi", desc: msg, tone: "danger" });
      return null;
    },
    [toast]
  );

  const refresh = useCallback(async (id?: string) => {
    try {
      const res = await fetch(`/api/bootstrap?institutionId=${encodeURIComponent(id ?? instId)}`, { cache: "no-store" });
      if (res.status === 401) {
        setStatus("anon");
        setSession(null);
        return null;
      }
      const data = await res.json();
      if (!res.ok || !data.ok) return fail(data, res.status);
      setInstitutions(data.institutions);
      setDataset(data.dataset);
      setPerms(data.perms);
      setSession(data.user);
      setInstIdState(id ?? instId);
      setStatus("auth");
      return data;
    } catch (e) {
      return fail({ error: "Tizim bilan aloqa uzildi" }, 0);
    }
  }, [instId, fail]);

  const reload = useCallback(async () => {
    await refresh();
  }, [refresh]);

  /* ------------------------------- auth -------------------------------- */

  const login = useCallback(
    async (lg: string, pw: string) => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ login: lg.trim().toLowerCase(), password: pw }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) return fail(data, res.status) && data.error;
        const boot = await refresh(data.institutionId);
        if (!boot) return "Ma'lumotlarni yuklab bo'lmadi";
        toast({ title: "Xush kelibsiz", desc: `${boot.user.fio} · ${boot.user.role}`, tone: "success" });
        return null;
      } catch {
        return "Tizim bilan aloqa uzildi";
      }
    },
    [refresh, fail, toast]
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* sessiya allaqachon yopilgan */
    }
    setSession(null);
    setStatus("anon");
    setDataset(EMPTY);
    router.push("/");
  }, [router]);

  const setRole = useCallback(
    async (r: Role) => {
      const acc = DEMO_ACCOUNTS[instId]?.[r];
      if (!acc) {
        toast({ title: "Demo hisob yo'q", desc: "Bu muassasa uchun ushbu rol hisobi yaratilmagan", tone: "warn" });
        return;
      }
      const err = await login(acc, DEMO_PASSWORD);
      if (!err) router.push("/app/dashboard");
    },
    [instId, login, router, toast]
  );

  const setInstId = useCallback(
    async (id: string) => {
      const data = await refresh(id);
      if (data) toast({ title: "Muassasa almashtirildi", desc: data.dataset?.requests?.length ? `${data.dataset.requests.length} ta so'rov yuklandi` : undefined, tone: "info" });
    },
    [refresh, toast]
  );

  /* ------------------------------ amallar ------------------------------- */

  const post = useCallback(
    async (url: string, body: unknown, okTitle?: string, okDesc?: string) => {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body ?? {}),
        });
        const data = await res.json().catch(() => ({ ok: false, error: "Server javob bermadi" }));
        if (!res.ok || data.ok === false) return fail(data, res.status);
        await refresh();
        if (okTitle) toast({ title: okTitle, desc: okDesc ?? data.message ?? data.doc ?? data.code, tone: "success" });
        return data;
      } catch {
        return fail({ error: "Tizim bilan aloqa uzildi" }, 0);
      }
    },
    [refresh, fail, toast]
  );

  /** Autentifikatsiyalangan umumiy so'rov — xatolik toast qiladi, hech narsa soxta bajarilmaydi. */
  const api = useCallback(
    async (path: string, body?: unknown, okTitle?: string) => {
      try {
        const res = await fetch(path, {
          method: body === undefined ? "GET" : "POST",
          headers: body === undefined ? undefined : { "Content-Type": "application/json" },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
        const data = await res.json().catch(() => ({ ok: false, error: "Server javob bermadi" }));
        if (!res.ok || data.ok === false) {
          fail(data, res.status);
          return null;
        }
        if (body !== undefined) await refresh();
        if (okTitle) toast({ title: okTitle, desc: data.ref ?? data.status ?? undefined, tone: "success" });
        return data;
      } catch {
        fail({ error: "Tizim bilan aloqa uzildi" }, 0);
        return null;
      }
    },
    [fail, refresh, toast]
  );

  const submitRequest = useCallback(
    async (input: ReqLine[] | SubmitInput) => {
      const payload: SubmitInput = Array.isArray(input) ? { lines: input } : input;
      const data = await post("/api/requests", payload);
      if (!data) return null;
      toast({
        title: `So'rov yuborildi: ${data.code}`,
        desc: data.message,
        tone: data.status === "approved" ? "success" : "info",
      });
      return data.code as string;
    },
    [post, toast]
  );

  const approve = useCallback((id: string) => post(`/api/requests/${id}`, { action: "approve" }, "So'rov tasdiqlandi"), [post]);
  const reject = useCallback(
    (id: string, reason: string) => post(`/api/requests/${id}`, { action: "reject", reason }, "So'rov rad etildi", "Sabab xodimga yuborildi"),
    [post]
  );
  const startPrepare = useCallback((id: string) => post(`/api/requests/${id}`, { action: "startPrepare" }, "Tayyorlash boshlandi"), [post]);
  const markReady = useCallback((id: string) => post(`/api/requests/${id}`, { action: "markReady" }, "Olib ketishga tayyor"), [post]);
  const issue = useCallback(
    async (id: string, lines: { itemId: string; qty: number }[]) => {
      const data = await post(`/api/requests/${id}`, { action: "issue", lines });
      if (!data) return null;
      toast({ title: "Berish qayd etildi", desc: `Hujjat: ${data.doc}`, tone: "success" });
      return data.doc as string;
    },
    [post, toast]
  );
  const confirmReceipt = useCallback((id: string) => post(`/api/requests/${id}`, { action: "confirm" }, "Qabul qilindi", "Ikkala tomon tasdiqladi"), [post]);
  const cancelRequest = useCallback((id: string) => post(`/api/requests/${id}`, { action: "cancel" }, "So'rov bekor qilindi"), [post]);
  const reportIssue = useCallback((id: string, text: string) => post(`/api/requests/${id}`, { action: "reportIssue", reason: text }, "Murojaat yuborildi", "Ombor va direktor xabardor qilindi"), [post]);

  const adjustStock = useCallback(
    (itemId: string, delta: number, note: string) => post("/api/stock", { action: "adjust", productId: itemId, qty: delta, reason: note }, "Zaxira tuzatildi"),
    [post]
  );
  const receiveStock = useCallback(
    (itemId: string, qty: number, reason: string) => post("/api/stock", { action: "receive", productId: itemId, qty, reason }, "Kirish qabul qilindi"),
    [post]
  );

  const addItem = useCallback(
    (p: { name: string; category: string; unit: string; stock: number; min: number; price: number; kind?: string; sku?: string }) =>
      post(
        "/api/products",
        { ...p, sku: p.sku || `SKU-${Date.now().toString().slice(-7)}`, kind: p.kind ?? "consumable", location: "A-00" },
        "Mahsulot qo'shildi",
        p.name
      ),
    [post]
  );

  const addEmployee = useCallback(
    (p: { fio: string; position: string; deptId: string; phone: string }) =>
      post("/api/employees", { fio: p.fio, position: p.position, departmentId: p.deptId, phone: p.phone }, "Xodim qo'shildi", p.fio),
    [post]
  );

  const saveRules = useCallback(
    (rules: { id: string; maxQty: number; maxAmount: number; autoApprove: boolean; requiresSupervisor: boolean; active: boolean }[]) =>
      post("/api/rules", { rules }, "Qoidalar saqlandi", `${rules.length} ta qoida yangilandi`),
    [post]
  );

  const transferAsset = useCallback(
    (id: string, p: { action: string; toUser?: string; location?: string; reason: string }) =>
      post(`/api/assets/${id}`, p, "Jihoz holati yangilandi"),
    [post]
  );

  const maintenanceAction = useCallback(
    (id: string, p: { action: string; note?: string; fileId?: number; decision?: string; inspector?: string; materialsIssued?: { name: string; qty: number }[] }) =>
      post(`/api/maintenance/${id}`, p, "Ta'mir oqimi yangilandi"),
    [post]
  );

  const uploadFile = useCallback(
    async (file: File) => {
      try {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json().catch(() => ({ ok: false, error: "Server javob bermadi" }));
        if (!res.ok || data.ok === false) return fail(data, res.status) as null;
        toast({ title: "Fayl yuklandi", desc: file.name, tone: "success" });
        return { id: data.id as number, url: data.url as string };
      } catch {
        fail({ error: "Yuklash amalga oshmadi" }, 0);
        return null;
      }
    },
    [fail, toast]
  );

  const readNotif = useCallback(
    async (id: string) => {
      await post("/api/notifications", { id });
    },
    [post]
  );
  const readAll = useCallback(async () => {
    await post("/api/notifications", { all: true });
  }, [post]);

  const setRisk = useCallback(
    (id: string, state: "open" | "investigating" | "closed") => post(`/api/risk/${id}`, { status: state }, "Risk holati yangilandi"),
    [post]
  );

  const toggleInstitution = useCallback(
    async (id: string) => {
      await post(`/api/institutions/${id}`, {}, "Muassasa holati o'zgartirildi");
      await refresh();
    },
    [post, refresh]
  );

  const createInstitution = useCallback(
    (p: { name: string; region: string; inn: string }) => post("/api/institutions", p, "Muassasa ro'yxatdan o'tkazildi", p.name),
    [post]
  );

  const togglePerm = useCallback(
    async (k: PermKey, r: Role) => {
      const current = perms[k]?.[r] ?? false;
      try {
        const res = await fetch("/api/permissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ perm: k, role: r, allowed: !current }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) return void fail(data, res.status);
        setPerms(data.perms);
        toast({ title: "Ruxsat yangilandi", desc: `${k} · ${ROLE_LABEL[r]}`, tone: "info" });
      } catch {
        fail({ error: "Tizim bilan aloqa uzildi" }, 0);
      }
    },
    [perms, fail, toast]
  );

  /* ----------------------------- boshlash ------------------------------- */

  useEffect(() => {
    if (bootRef.current) return;
    bootRef.current = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.status === 401) {
          setStatus("anon");
          return;
        }
        const me = await res.json();
        if (!me.ok) {
          setStatus("anon");
          return;
        }
        await refresh(me.user.institutionId);
      } catch {
        setStatus("anon");
      }
    })();
  }, [refresh]);

  const role: Role = session?.role ?? "employee";
  const user: SessionUser = useMemo(
    () =>
      session ?? {
        id: "", login: "", fio: "", role: "employee", employeeId: "", position: "", institutionId: instId, deptId: "",
      },
    [session, instId]
  );
  const withDept: SessionUser = useMemo(() => {
    if (!session) return user;
    const emp = dataset.employees.find((e) => e.id === session.employeeId);
    return { ...session, deptId: emp?.deptId ?? "" };
  }, [session, user, dataset.employees]);

  const inst = useMemo(
    () => institutions.find((i) => i.id === instId) ?? institutions[0] ?? ({
      id: instId, name: "—", short: "—", region: "—", inn: "—", status: "active", since: "", admin: "", adminPhone: "", employees: 0, requestCount: 0,
    } as Institution),
    [institutions, instId]
  );

  const can = useCallback((k: PermKey) => perms[k]?.[role] ?? false, [perms, role]);

  const value: Ctx = {
    status, institutions, inst, instId, setInstId, d: dataset, role, setRole, user: withDept, perms, can, togglePerm,
    toasts, toast, dismiss, login, logout, reload, api,
    submitRequest, approve, reject, startPrepare, markReady, issue, confirmReceipt, cancelRequest, reportIssue,
    adjustStock, receiveStock, addItem, addEmployee, saveRules, transferAsset, maintenanceAction, uploadFile,
    readNotif, readAll, setRisk, toggleInstitution, createInstitution,
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

/* ------------------------------- yordamchi ------------------------------ */

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export type { Employee };
