"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Dataset, Employee, Institution, ReqLine, Role } from "./data";
import { PERMS, DEFAULT_PERMS, ROLE_LABEL, type PermKey } from "./perms";
import {
  DEMO_USERS,
  loadDemoState,
  saveDemoState,
  nowIso,
  addAuditEntry,
  applyRequestLines,
  type DemoState,
  type DemoUser,
} from "./demo-engine";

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
  const [demoState, setDemoState] = useState<DemoState>(() => loadDemoState());
  const [session, setSession] = useState<SessionUser | null>(() => {
    const st = loadDemoState();
    return st.currentLogin ? DEMO_USERS[st.currentLogin] ?? null : null;
  });
  const [status, setStatus] = useState<"loading" | "anon" | "auth">(() => {
    const st = loadDemoState();
    return st.currentLogin && DEMO_USERS[st.currentLogin] ? "auth" : "anon";
  });
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  const toast = useCallback((t: Omit<ToastMsg, "id">) => {
    const id = toastSeq++;
    setToasts((p) => [...p, { ...t, id }]);
    setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 5000);
  }, []);

  const dismiss = useCallback((id: number) => setToasts((p) => p.filter((x) => x.id !== id)), []);

  const commit = useCallback((updater: (draft: DemoState) => void) => {
    setDemoState((prev) => {
      const next: DemoState = JSON.parse(JSON.stringify(prev));
      updater(next);
      saveDemoState(next);
      return next;
    });
  }, []);

  const currentUserObj = useCallback(
    (st: DemoState): DemoUser | null => {
      if (!st.currentLogin) return null;
      return DEMO_USERS[st.currentLogin] ?? null;
    },
    []
  );

  const reload = useCallback(async () => {
    const loaded = loadDemoState();
    setDemoState(loaded);
  }, []);

  /* ------------------------------- auth -------------------------------- */

  const login = useCallback(
    async (lg: string, pw: string) => {
      const key = lg.trim().toLowerCase();
      const found = DEMO_USERS[key];
      if (!found) {
        const msg = "Login topilmadi (masalan: director, ombor, xodim)";
        toast({ title: "Kirish rad etildi", desc: msg, tone: "danger" });
        return msg;
      }
      if (pw !== DEMO_PASSWORD) {
        const msg = `Parol noto'g'ri (demo parol: ${DEMO_PASSWORD})`;
        toast({ title: "Kirish rad etildi", desc: msg, tone: "danger" });
        return msg;
      }
      const inst = demoState.institutions.find((i) => i.id === found.institutionId);
      if (inst?.status === "suspended") {
        const msg = "Muassasa faoliyati vaqtincha to'xtatilgan";
        toast({ title: "Kirish bloklandi", desc: msg, tone: "danger" });
        return msg;
      }

      commit((draft) => {
        draft.currentLogin = found.login;
        draft.currentInstId = found.institutionId;
      });
      setSession(found);
      setStatus("auth");
      toast({ title: "Xush kelibsiz", desc: `${found.fio} · ${ROLE_LABEL[found.role]}`, tone: "success" });
      return null;
    },
    [demoState.institutions, commit, toast]
  );

  const logout = useCallback(async () => {
    commit((draft) => {
      draft.currentLogin = null;
    });
    setSession(null);
    setStatus("anon");
    router.push("/");
  }, [commit, router]);

  const setRole = useCallback(
    async (r: Role) => {
      const acc = DEMO_ACCOUNTS[demoState.currentInstId]?.[r] ?? DEMO_ACCOUNTS.mv[r];
      if (!acc) {
        toast({ title: "Demo hisob yo'q", desc: "Ushbu rol hisobi topilmadi", tone: "warn" });
        return;
      }
      const err = await login(acc, DEMO_PASSWORD);
      if (!err) router.push("/app/dashboard");
    },
    [demoState.currentInstId, login, router, toast]
  );

  const setInstId = useCallback(
    async (id: string) => {
      commit((draft) => {
        draft.currentInstId = id;
      });
      const count = demoState.datasets[id]?.requests?.length ?? 0;
      toast({ title: "Muassasa almashtirildi", desc: `${count} ta so'rov yuklandi`, tone: "info" });
    },
    [commit, demoState.datasets, toast]
  );

  /* ------------------------------ amallar ------------------------------- */

  const api = useCallback(
    async (path: string, body?: unknown, okTitle?: string) => {
      const instKey = demoState.currentInstId;
      if (path === "/api/integrations") {
        if (body === undefined) {
          return { ok: true, rows: demoState.integrations[instKey] ?? demoState.integrations.mv ?? [] };
        }
        const payload = body as any;
        commit((draft) => {
          const list = draft.integrations[instKey] ?? (draft.integrations[instKey] = []);
          const idx = list.findIndex((x) => x.id === payload.id);
          if (payload.action === "test" && idx >= 0) {
            list[idx].lastSync = nowIso();
            list[idx].latencyMs = 24 + Math.floor(Math.random() * 35);
            list[idx].status = "connected";
          } else if (payload.action === "save" && idx >= 0) {
            list[idx] = { ...list[idx], ...payload };
          }
        });
        toast({ title: okTitle ?? "Aloqa tekshirildi", desc: "Integratsiya holati yangilandi", tone: "success" });
        return { ok: true };
      }

      if (path.startsWith("/api/whistleblow")) {
        if (body === undefined) {
          return { ok: true, rows: demoState.whistleblow[instKey] ?? demoState.whistleblow.mv ?? [] };
        }
        const payload = body as any;
        if (path === "/api/whistleblow") {
          const code = `WB-2026-${String(100 + (demoState.whistleblow[instKey]?.length ?? 0)).padStart(3, "0")}`;
          commit((draft) => {
            const list = draft.whistleblow[instKey] ?? (draft.whistleblow[instKey] = []);
            list.unshift({
              id: `wb-${Date.now()}`,
              code,
              category: payload.category || "unfair",
              title: payload.title,
              detail: payload.detail,
              status: "open",
              anonymous: Boolean(payload.anonymous),
              createdAt: nowIso(),
              resolution: null,
            });
          });
          toast({ title: okTitle ?? "Murojaat yuborildi", desc: code, tone: "success" });
          return { ok: true, ref: code };
        }
        const id = path.split("/").pop();
        commit((draft) => {
          const list = draft.whistleblow[instKey] ?? [];
          const row = list.find((x) => x.id === id);
          if (row) {
            row.status = payload.status || row.status;
            if (payload.resolution) row.resolution = payload.resolution;
          }
        });
        toast({ title: okTitle ?? "Yangilandi", tone: "success" });
        return { ok: true };
      }

      return { ok: true };
    },
    [demoState.currentInstId, demoState.integrations, demoState.whistleblow, commit, toast]
  );

  const submitRequest = useCallback(
    async (input: ReqLine[] | SubmitInput) => {
      const u = currentUserObj(demoState) ?? DEMO_USERS.xodim;
      const payload: SubmitInput = Array.isArray(input) ? { lines: input } : input;
      let result: { code: string; status: string; message: string } | null = null;
      commit((draft) => {
        const ds = draft.datasets[draft.currentInstId];
        if (!ds) return;
        result = applyRequestLines(ds, payload.lines, u, payload);
      });
      if (!result) return null;
      const r = result as { code: string; status: string; message: string };
      toast({
        title: `So'rov yuborildi: ${r.code}`,
        desc: r.message,
        tone: r.status === "approved" ? "success" : "info",
      });
      return r.code;
    },
    [demoState, currentUserObj, commit, toast]
  );

  const updateRequest = useCallback(
    (id: string, fn: (req: Dataset["requests"][number], ds: Dataset, u: DemoUser) => void, okTitle: string, okDesc?: string) => {
      const u = currentUserObj(demoState) ?? DEMO_USERS.director;
      commit((draft) => {
        const ds = draft.datasets[draft.currentInstId];
        const req = ds?.requests.find((r) => r.id === id);
        if (req && ds) fn(req, ds, u);
      });
      toast({ title: okTitle, desc: okDesc, tone: "success" });
    },
    [demoState, currentUserObj, commit, toast]
  );

  const approve = useCallback(
    async (id: string) =>
      updateRequest(
        id,
        (req, ds, u) => {
          req.status = "approved";
          req.decidedBy = u.fio;
          req.history.push({ at: nowIso(), label: "Tasdiqlandi", by: u.fio });
          addAuditEntry(ds, u, "So'rov tasdiqlandi", req.code);
        },
        "So'rov tasdiqlandi"
      ),
    [updateRequest]
  );

  const reject = useCallback(
    async (id: string, reason: string) =>
      updateRequest(
        id,
        (req, ds, u) => {
          req.status = "rejected";
          req.decidedBy = u.fio;
          req.reason = reason;
          req.history.push({ at: nowIso(), label: "Rad etildi", by: u.fio, note: reason });
          addAuditEntry(ds, u, "So'rov rad etildi", req.code, "warn");
        },
        "So'rov rad etildi",
        "Sabab xodimga yuborildi"
      ),
    [updateRequest]
  );

  const startPrepare = useCallback(
    async (id: string) =>
      updateRequest(
        id,
        (req, ds, u) => {
          req.status = "preparing";
          req.history.push({ at: nowIso(), label: "Tayyorlash boshlandi", by: u.fio });
          addAuditEntry(ds, u, "Tayyorlash boshlandi", req.code);
        },
        "Tayyorlash boshlandi"
      ),
    [updateRequest]
  );

  const markReady = useCallback(
    async (id: string) =>
      updateRequest(
        id,
        (req, ds, u) => {
          req.status = "ready";
          req.history.push({ at: nowIso(), label: "Olib ketishga tayyor", by: u.fio });
          addAuditEntry(ds, u, "Olib ketishga tayyor", req.code);
        },
        "Olib ketishga tayyor"
      ),
    [updateRequest]
  );

  const issue = useCallback(
    async (id: string, lines: { itemId: string; qty: number }[]) => {
      const u = currentUserObj(demoState) ?? DEMO_USERS.ombor;
      const doc = `CHQ-2026-${String(400 + Math.floor(Math.random() * 500))}`;
      commit((draft) => {
        const ds = draft.datasets[draft.currentInstId];
        const req = ds?.requests.find((r) => r.id === id);
        if (!req || !ds) return;
        req.status = "issued";
        req.history.push({ at: nowIso(), label: `Berildi (${doc})`, by: u.fio });

        for (const l of lines) {
          const item = ds.items.find((i) => i.id === l.itemId);
          if (item) {
            const prevQty = item.stock;
            item.stock = Math.max(0, item.stock - l.qty);
            item.issuedMonth += l.qty;
            ds.movements.unshift({
              id: `mv-${Date.now()}-${l.itemId}`,
              date: nowIso(),
              type: "out",
              itemId: item.id,
              itemName: item.name,
              qty: l.qty,
              prevQty,
              newQty: item.stock,
              by: u.fio,
              doc,
              reason: `${req.code} bo'yicha berildi`,
            });
          }
        }
        addAuditEntry(ds, u, "Berish hujjati yaratildi", doc);
      });
      toast({ title: "Berish qayd etildi", desc: `Hujjat: ${doc}`, tone: "success" });
      return doc;
    },
    [demoState, currentUserObj, commit, toast]
  );

  const confirmReceipt = useCallback(
    async (id: string) =>
      updateRequest(
        id,
        (req, ds, u) => {
          req.status = "confirmed";
          req.history.push({ at: nowIso(), label: "Qabul tasdiqlandi", by: u.fio });
          addAuditEntry(ds, u, "Qabul tasdiqlandi", req.code);
        },
        "Qabul qilindi",
        "Ikkala tomon tasdiqladi"
      ),
    [updateRequest]
  );

  const cancelRequest = useCallback(
    async (id: string) =>
      updateRequest(
        id,
        (req, ds, u) => {
          req.status = "cancelled";
          req.history.push({ at: nowIso(), label: "Bekor qilindi", by: u.fio });
          addAuditEntry(ds, u, "So'rov bekor qilindi", req.code, "warn");
        },
        "So'rov bekor qilindi"
      ),
    [updateRequest]
  );

  const reportIssue = useCallback(
    async (id: string, text: string) =>
      updateRequest(
        id,
        (req, ds, u) => {
          req.history.push({ at: nowIso(), label: "Muammo bildirildi", by: u.fio, note: text });
          ds.risks.unshift({
            id: `rk-${Date.now()}`,
            level: "high",
            title: `Qabulda muammo: ${req.code}`,
            detail: text,
            deptId: req.deptId,
            date: nowIso(),
            ref: req.code,
            score: 82,
            status: "open",
          });
          addAuditEntry(ds, u, "Muammo bildirildi", req.code, "critical");
        },
        "Murojaat yuborildi",
        "Ombor va direktor xabardor qilindi"
      ),
    [updateRequest]
  );

  const adjustStock = useCallback(
    async (itemId: string, delta: number, note: string) => {
      const u = currentUserObj(demoState) ?? DEMO_USERS.ombor;
      commit((draft) => {
        const ds = draft.datasets[draft.currentInstId];
        const item = ds?.items.find((i) => i.id === itemId);
        if (!item || !ds) return;
        const prevQty = item.stock;
        item.stock = Math.max(0, item.stock + delta);
        ds.movements.unshift({
          id: `mv-${Date.now()}`,
          date: nowIso(),
          type: delta >= 0 ? "in" : "out",
          itemId: item.id,
          itemName: item.name,
          qty: Math.abs(delta),
          prevQty,
          newQty: item.stock,
          by: u.fio,
          doc: `TUZ-${String(Date.now()).slice(-4)}`,
          reason: note,
        });
        addAuditEntry(ds, u, "Zaxira tuzatildi", `${item.name} (${delta})`, "warn");
      });
      toast({ title: "Zaxira tuzatildi", tone: "success" });
    },
    [demoState, currentUserObj, commit, toast]
  );

  const receiveStock = useCallback(
    async (itemId: string, qty: number, reason: string) => {
      const u = currentUserObj(demoState) ?? DEMO_USERS.ombor;
      commit((draft) => {
        const ds = draft.datasets[draft.currentInstId];
        const item = ds?.items.find((i) => i.id === itemId);
        if (!item || !ds) return;
        const prevQty = item.stock;
        item.stock += qty;
        ds.movements.unshift({
          id: `mv-${Date.now()}`,
          date: nowIso(),
          type: "in",
          itemId: item.id,
          itemName: item.name,
          qty,
          prevQty,
          newQty: item.stock,
          by: u.fio,
          doc: `KIR-${String(Date.now()).slice(-4)}`,
          reason,
        });
        addAuditEntry(ds, u, "Kirim qabul qilindi", `${item.name} +${qty}`);
      });
      toast({ title: "Kirish qabul qilindi", tone: "success" });
    },
    [demoState, currentUserObj, commit, toast]
  );

  const addItem = useCallback(
    async (p: { name: string; category: string; unit: string; stock: number; min: number; price: number; kind?: string; sku?: string }) => {
      const u = currentUserObj(demoState) ?? DEMO_USERS.ombor;
      commit((draft) => {
        const ds = draft.datasets[draft.currentInstId];
        if (!ds) return;
        ds.items.unshift({
          id: `i-${Date.now()}`,
          sku: p.sku || `SKU-${Date.now().toString().slice(-6)}`,
          name: p.name,
          category: p.category,
          unit: p.unit,
          stock: p.stock,
          min: p.min,
          price: p.price,
          location: "A-01",
          issuedMonth: 0,
          incoming: 0,
          kind: (p.kind as any) ?? "consumable",
        });
        addAuditEntry(ds, u, "Mahsulot qo'shildi", p.name);
      });
      toast({ title: "Mahsulot qo'shildi", desc: p.name, tone: "success" });
    },
    [demoState, currentUserObj, commit, toast]
  );

  const addEmployee = useCallback(
    async (p: { fio: string; position: string; deptId: string; phone: string }) => {
      const u = currentUserObj(demoState) ?? DEMO_USERS.director;
      commit((draft) => {
        const ds = draft.datasets[draft.currentInstId];
        if (!ds) return;
        ds.employees.unshift({
          id: `e-${Date.now()}`,
          fio: p.fio,
          position: p.position,
          deptId: p.deptId,
          phone: p.phone,
          joined: nowIso().slice(0, 10),
          role: "employee",
          status: "active",
        });
        addAuditEntry(ds, u, "Xodim qo'shildi", p.fio);
      });
      toast({ title: "Xodim qo'shildi", desc: p.fio, tone: "success" });
    },
    [demoState, currentUserObj, commit, toast]
  );

  const saveRules = useCallback(
    async (rules: { id: string; maxQty: number; maxAmount: number; autoApprove: boolean; requiresSupervisor: boolean; active: boolean }[]) => {
      const u = currentUserObj(demoState) ?? DEMO_USERS.director;
      commit((draft) => {
        const ds = draft.datasets[draft.currentInstId];
        if (!ds) return;
        for (const r of rules) {
          const target = (ds.rules ?? []).find((x) => x.id === r.id);
          if (target) Object.assign(target, r);
        }
        addAuditEntry(ds, u, "Tasdiqlash qoidalari yangilandi", `${rules.length} ta qoida`, "warn");
      });
      toast({ title: "Qoidalar saqlandi", desc: `${rules.length} ta qoida yangilandi`, tone: "success" });
    },
    [demoState, currentUserObj, commit, toast]
  );

  const transferAsset = useCallback(
    async (id: string, p: { action: string; toUser?: string; location?: string; reason: string }) => {
      const u = currentUserObj(demoState) ?? DEMO_USERS.ombor;
      commit((draft) => {
        const ds = draft.datasets[draft.currentInstId];
        const asset = ds?.assets.find((a) => a.id === id);
        if (!asset || !ds) return;
        const fromUser = asset.assignee;
        if (p.toUser) asset.assignee = p.toUser;
        if (p.location) asset.location = p.location;
        if (p.action === "repair") asset.status = "ta'mirda";
        else if (p.action === "writeoff") asset.status = "yozib olingan";
        else asset.status = "faol";
        if (!ds.transfers) ds.transfers = [];
        ds.transfers.unshift({
          id: `tr-${Date.now()}`,
          assetId: asset.id,
          kind: p.action,
          fromUser,
          toUser: p.toUser || fromUser,
          location: p.location || asset.location || "",
          reason: p.reason,
          by: u.fio,
          at: nowIso(),
        });
        addAuditEntry(ds, u, "Jihoz harakati", `${asset.name}: ${p.action}`);
      });
      toast({ title: "Jihoz holati yangilandi", tone: "success" });
    },
    [demoState, currentUserObj, commit, toast]
  );

  const maintenanceAction = useCallback(
    async (id: string, p: { action: string; note?: string; fileId?: number; decision?: string; inspector?: string; materialsIssued?: { name: string; qty: number }[] }) => {
      const u = currentUserObj(demoState) ?? DEMO_USERS.ombor;
      commit((draft) => {
        const ds = draft.datasets[draft.currentInstId];
        const m = ds?.maintenance.find((x) => x.id === id);
        if (!m || !ds) return;
        if (p.action === "assign") m.status = "jarayonda";
        if (p.action === "complete") m.status = "bajarildi";
        if (p.action === "verify") {
          if (!ds.verifications) ds.verifications = [];
          ds.verifications.unshift({
            id: `v-${Date.now()}`,
            subjectType: "maintenance",
            subjectId: m.id,
            kind: "photo_proof",
            byUser: p.inspector || u.fio,
            byRole: u.role,
            note: p.note || "Foto-hisobot tasdiqlandi",
            fileId: p.fileId,
            decision: p.decision || "approved",
            at: nowIso(),
          });
          m.status = "bajarildi-tasdiqlangan";
        }
        addAuditEntry(ds, u, "Ta'mir oqimi yangilandi", `${m.assetName} (${p.action})`);
      });
      toast({ title: "Ta'mir oqimi yangilandi", tone: "success" });
    },
    [demoState, currentUserObj, commit, toast]
  );

  const uploadFile = useCallback(
    async (file: File) => {
      const url = URL.createObjectURL(file);
      toast({ title: "Fayl yuklandi", desc: file.name, tone: "success" });
      return { id: Math.floor(Date.now() % 100000), url };
    },
    [toast]
  );

  const readNotif = useCallback(
    async (id: string) => {
      commit((draft) => {
        const ds = draft.datasets[draft.currentInstId];
        const n = ds?.notifications.find((x) => x.id === id);
        if (n) n.read = true;
      });
    },
    [commit]
  );

  const readAll = useCallback(async () => {
    commit((draft) => {
      const ds = draft.datasets[draft.currentInstId];
      ds?.notifications.forEach((n) => {
        n.read = true;
      });
    });
  }, [commit]);

  const setRisk = useCallback(
    async (id: string, state: "open" | "investigating" | "closed") => {
      const u = currentUserObj(demoState) ?? DEMO_USERS.director;
      commit((draft) => {
        const ds = draft.datasets[draft.currentInstId];
        const rk = ds?.risks.find((x) => x.id === id);
        if (rk && ds) {
          rk.status = state;
          addAuditEntry(ds, u, "Risk holati o'zgartirildi", `${rk.title} -> ${state}`);
        }
      });
      toast({ title: "Risk holati yangilandi", tone: "success" });
    },
    [demoState, currentUserObj, commit, toast]
  );

  const toggleInstitution = useCallback(
    async (id: string) => {
      commit((draft) => {
        const inst = draft.institutions.find((i) => i.id === id);
        if (inst) inst.status = inst.status === "active" ? "suspended" : "active";
      });
      toast({ title: "Muassasa holati o'zgartirildi", tone: "info" });
    },
    [commit, toast]
  );

  const createInstitution = useCallback(
    async (p: { name: string; region: string; inn: string }) => {
      commit((draft) => {
        const id = `inst-${Date.now()}`;
        draft.institutions.push({
          id,
          name: p.name,
          short: p.name.slice(0, 10).toUpperCase(),
          region: p.region,
          inn: p.inn,
          status: "active",
          since: nowIso().slice(0, 10),
          admin: "Mas'ul admin",
          adminPhone: "+998 71 200-00-00",
          employees: 1,
          requestCount: 0,
        });
        draft.datasets[id] = JSON.parse(JSON.stringify(draft.datasets.mv));
      });
      toast({ title: "Muassasa ro'yxatdan o'tkazildi", desc: p.name, tone: "success" });
    },
    [commit, toast]
  );

  const togglePerm = useCallback(
    async (k: PermKey, r: Role) => {
      const current = demoState.perms[k]?.[r] ?? false;
      commit((draft) => {
        if (!draft.perms[k]) draft.perms[k] = { ...DEFAULT_PERMS[k] };
        draft.perms[k][r] = !current;
      });
      toast({ title: "Ruxsat yangilandi", desc: `${k} · ${ROLE_LABEL[r]}`, tone: "info" });
    },
    [demoState.perms, commit, toast]
  );

  /* ----------------------------- boshlash ------------------------------- */

  const instId = demoState.currentInstId;
  const dataset = demoState.datasets[instId] ?? EMPTY;
  const perms = demoState.perms;
  const institutions = demoState.institutions;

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
    return { ...session, deptId: emp?.deptId ?? session.deptId ?? "" };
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
