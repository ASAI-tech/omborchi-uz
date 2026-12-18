"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Bell,
  Building2,
  ChevronDown,
  FileText,
  Gauge,
  LayoutDashboard,
  Menu,
  Package,
  ScrollText,
  BarChart3,
  MessageSquareWarning,
  Plug,
  Settings2,
  ShieldAlert,
  Truck,
  Users,
  Warehouse,
  X,
  ClipboardList,
  Wrench,
  PieChart,
  BadgeCheck,
  LogOut,
  Search,
} from "lucide-react";
import { useStore, ROLE_LABEL, DEMO_ACCOUNTS } from "@/lib/store";
import type { Role } from "@/lib/data";
import { rel } from "@/lib/data";
import { Avatar, Badge, Btn, cn, Modal } from "./ui";
import { Logo } from "./logo";

export interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  roles: Role[];
  group: string;
  badge?: (c: number) => number;
}

const I = { size: 16, strokeWidth: 1.7 } as const;

export const NAV: NavItem[] = [
  { href: "/app/dashboard", label: "Boshqaruv paneli", icon: <LayoutDashboard {...I} />, roles: ["director", "manager", "employee"], group: "Asosiy" },
  { href: "/app/platform", label: "Platforma paneli", icon: <Gauge {...I} />, roles: ["super"], group: "Platforma" },
  { href: "/app/institutions", label: "Muassasalar", icon: <Building2 {...I} />, roles: ["super"], group: "Platforma" },
  { href: "/app/admins", label: "Administratorlar", icon: <BadgeCheck {...I} />, roles: ["super"], group: "Platforma" },
  { href: "/app/integrations", label: "Integratsiyalar", icon: <Plug {...I} />, roles: ["super", "director"], group: "Platforma" },

  { href: "/app/employees", label: "Xodimlar", icon: <Users {...I} />, roles: ["super", "director", "manager"], group: "Tashkilot" },
  { href: "/app/departments", label: "Bo'limlar", icon: <Building2 {...I} />, roles: ["director", "manager"], group: "Tashkilot" },
  { href: "/app/inventory", label: "Ombor inventari", icon: <Warehouse {...I} />, roles: ["super", "director", "manager", "employee"], group: "Tashkilot" },
  { href: "/app/requests", label: "Yetkazib berish so'rovlari", icon: <ClipboardList {...I} />, roles: ["super", "director", "manager", "employee"], group: "Tashkilot" },
  { href: "/app/issues", label: "Berish yozuvlari", icon: <FileText {...I} />, roles: ["super", "director", "manager", "employee"], group: "Tashkilot" },
  { href: "/app/assets", label: "Aktivlar kuzatuvi", icon: <Package {...I} />, roles: ["director", "manager"], group: "Tashkilot" },
  { href: "/app/maintenance", label: "Texnik xizmat", icon: <Wrench {...I} />, roles: ["director", "manager"], group: "Tashkilot" },

  { href: "/app/risk", label: "Korruptsiya risklari", icon: <ShieldAlert {...I} />, roles: ["super", "director", "manager"], group: "Nazorat" },
  { href: "/app/analytics", label: "Ijro tahlili (director)", icon: <BarChart3 {...I} />, roles: ["director"], group: "Nazorat" },
  { href: "/app/whistleblow", label: "Maxfiy murojaatlar", icon: <MessageSquareWarning {...I} />, roles: ["super", "director", "employee"], group: "Nazorat" },
  { href: "/app/reports", label: "Hisobotlar va tahlil", icon: <PieChart {...I} />, roles: ["super", "director", "manager"], group: "Nazorat" },
  { href: "/app/audit", label: "Audit jurnali", icon: <ScrollText {...I} />, roles: ["super", "director", "manager"], group: "Nazorat" },
  { href: "/app/notifications", label: "Bildirishnomalar", icon: <Bell {...I} />, roles: ["super", "director", "manager", "employee"], group: "Nazorat" },
  { href: "/app/settings", label: "Sozlamalar va ruxsatlar", icon: <Settings2 {...I} />, roles: ["super", "director", "manager"], group: "Nazorat" },
];

export const useNav = () => {
  const { role, d } = useStore();
  const pathname = usePathname();
  const items = useMemo(() => NAV.filter((n) => n.roles.includes(role)), [role]);
  const groups = useMemo(() => {
    const g: Record<string, NavItem[]> = {};
    items.forEach((n) => (g[n.group] ??= []).push(n));
    return g;
  }, [items]);
  const current = items.find((n) => pathname.startsWith(n.href)) ?? items[0];
  const pending = d.requests.filter((r) => r.status === "pending").length;
  const unread = d.notifications.filter((n) => !n.read && n.roles.includes(role)).length;
  return { items, groups, current, pending, unread, pathname };
};

function NavList({ onNavigate, compact }: { onNavigate?: () => void; compact?: boolean }) {
  const { groups, pathname } = useNav();
  const { role, d } = useStore();
  const pending = d.requests.filter((r) => r.status === "pending").length;
  return (
    <nav className="flex-1 overflow-y-auto px-2.5 pb-6">
      {Object.entries(groups).map(([group, items]) => (
        <div key={group} className="mt-5 first:mt-3">
          <div className="label-xs mb-2 px-2.5 text-navy200/70">{group}</div>
          <ul className="space-y-0.5">
            {items.map((n) => {
              const active = pathname.startsWith(n.href);
              const badge = n.href === "/app/requests" && role !== "employee" ? pending : 0;
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    onClick={onNavigate}
                    className={cn(
                      "group relative flex items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[13px] transition-colors duration-150",
                      active ? "bg-white/10 text-white" : "text-navy200 hover:bg-white/[0.06] hover:text-white"
                    )}
                  >
                    {active && <span className="absolute top-1.5 bottom-1.5 -left-2.5 w-[3px] rounded-r bg-white" />}
                    <span className={cn("shrink-0 transition-colors", active ? "text-white" : "text-navy200/70 group-hover:text-white")}>{n.icon}</span>
                    <span className="truncate leading-tight">{n.label}</span>
                    {badge > 0 && (
                      <span className="num ml-auto rounded-full bg-warn px-1.5 py-0.5 text-[10px] leading-none font-semibold text-white">
                        {badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {compact && <div className="mt-6 h-10" />}
    </nav>
  );
}

function RoleSwitcher({ compact }: { compact?: boolean }) {
  const { role, setRole, instId } = useStore();
  const router = useRouter();
  const roles: Role[] = ["super", "director", "manager", "employee"];
  return (
    <div className={cn("flex items-center gap-0.5 rounded-[5px] border border-line bg-white p-0.5", compact && "w-full justify-between")}>
      {roles.map((r) => (
        <button
          key={r}
          onClick={async () => {
            await setRole(r);
            router.push("/app/dashboard");
          }}
          title={`${ROLE_LABEL[r]} — ${DEMO_ACCOUNTS[instId]?.[r] ?? "—"}`}
          className={cn(
            "cursor-pointer rounded-[3px] px-2 py-1.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap",
            role === r ? "bg-navy text-white" : "text-muted hover:bg-line2 hover:text-ink"
          )}
        >
          {compact ? ROLE_LABEL[r].split(" ")[0] : ROLE_LABEL[r].replace("Muassasa ", "").replace("Platform ", "")}
        </button>
      ))}
    </div>
  );
}

function NotifBell() {
  const { d, role, readNotif, readAll } = useStore();
  const [open, setOpen] = useState(false);
  const list = d.notifications.filter((n) => n.roles.includes(role));
  const unread = list.filter((n) => !n.read).length;
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative cursor-pointer rounded-[4px] border border-line bg-white p-2 text-muted transition-colors hover:border-navy500 hover:text-navy"
        aria-label="Bildirishnomalar"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="num absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-bad px-1 text-[10px] leading-none font-semibold text-white">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="pop absolute right-0 z-50 mt-2 w-[330px] overflow-hidden rounded-lg border border-line bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
              <span className="label-xs">Bildirishnomalar</span>
              <button onClick={readAll} className="cursor-pointer text-[11.5px] font-medium text-navy500 hover:underline">
                barchasini o'qilgan qilish
              </button>
            </div>
            <ul className="max-h-[320px] overflow-y-auto">
              {list.slice(0, 6).map((n) => (
                <li
                  key={n.id}
                  onClick={() => {
                    readNotif(n.id);
                    setOpen(false);
                  }}
                  className={cn("cursor-pointer border-b border-line2 px-3.5 py-2.5 transition-colors hover:bg-mist", !n.read && "bg-infobg/50")}
                >
                  <div className="flex items-start gap-2">
                    <span
                      className={cn(
                        "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                        n.kind === "alert" ? "bg-bad" : n.kind === "stock" ? "bg-warn" : n.kind === "request" ? "bg-navy500" : "bg-faint"
                      )}
                    />
                    <div className="min-w-0">
                      <p className="text-[12.5px] leading-snug font-semibold text-ink">{n.title}</p>
                      <p className="mt-0.5 text-[12px] leading-snug text-muted">{n.body}</p>
                      <span className="num mt-1 block text-[10.5px] text-faint">{rel(n.at)}</span>
                    </div>
                  </div>
                </li>
              ))}
              {!list.length && <li className="px-3.5 py-6 text-center text-[13px] text-muted">Bildirishnoma yo'q</li>}
            </ul>
            <Link
              href="/app/notifications"
              onClick={() => setOpen(false)}
              className="block border-t border-line bg-mist px-3.5 py-2.5 text-center text-[12.5px] font-semibold text-navy hover:bg-line2"
            >
              Barchasini ko'rish
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function InstChip() {
  const { institutions, inst, instId, setInstId, role } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden max-w-[300px] cursor-pointer items-center gap-2 rounded-[4px] border border-line bg-white px-2.5 py-1.5 text-left transition-colors hover:border-navy500 lg:flex"
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] bg-navy text-[9px] font-bold text-white">
          {inst.short.slice(0, 2)}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[12px] leading-tight font-semibold text-ink">{inst.short}</span>
          <span className="label-xs block leading-tight">izolyatsiyalangan muhit</span>
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-faint" />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Muassasa muhitini tanlash" sub="Har bir muassasa ma'lumotlari bir-biridan izolyatsiyalangan.">
        <ul className="space-y-2">
          {institutions.map((i) => (
            <li key={i.id}>
              <button
                onClick={() => {
                  setInstId(i.id);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-start gap-3 rounded-[5px] border p-3 text-left transition-colors",
                  i.id === instId ? "border-navy bg-infobg" : "border-line hover:border-navy500"
                )}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] bg-navy text-[10px] font-bold text-white">
                  {i.short.slice(0, 2)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] leading-snug font-semibold text-ink">{i.name}</span>
                  <span className="num block text-[11.5px] text-muted">
                    INN {i.inn} · {i.employees} xodim
                  </span>
                </span>
                <Badge tone={i.status === "active" ? "ok" : "bad"}>{i.status === "active" ? "Faol" : "To'xtatilgan"}</Badge>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 rounded-[4px] border border-line bg-mist px-3 py-2 text-[12px] leading-relaxed text-muted">
          {role === "super"
            ? "Super administrator barcha muassasalar ma'lumotlarini ko'rishi mumkin, lekin yozuvlar alohida saqlanadi."
            : "Siz faqat o'z muassasangiz ma'lumotlarini ko'rishingiz mumkin."}
        </p>
      </Modal>
    </>
  );
}

function SearchBoxTop() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const { d } = useStore();
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  const results = useMemo(() => {
    if (!q.trim()) return [];
    const s = q.toLowerCase();
    const out: { label: string; sub: string; href: string }[] = [];
    d.items.filter((i) => i.name.toLowerCase().includes(s) || i.sku.toLowerCase().includes(s)).slice(0, 4).forEach((i) =>
      out.push({ label: i.name, sub: `Inventar · ${i.sku}`, href: "/app/inventory" })
    );
    d.requests.filter((r) => r.code.toLowerCase().includes(s)).slice(0, 4).forEach((r) =>
      out.push({ label: r.code, sub: `So'rov · ${r.status}`, href: "/app/requests" })
    );
    d.employees.filter((e) => e.fio.toLowerCase().includes(s)).slice(0, 4).forEach((e) =>
      out.push({ label: e.fio, sub: `Xodim · ${e.position}`, href: "/app/employees" })
    );
    return out;
  }, [q, d]);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="hidden h-8 cursor-pointer items-center gap-2 rounded-[4px] border border-line bg-white px-2.5 text-[12.5px] text-faint transition-colors hover:border-navy500 hover:text-muted md:flex"
      >
        <Search className="h-3.5 w-3.5" />
        Qidirish
        <span className="num ml-6 rounded border border-line px-1 text-[10px] text-faint">Ctrl K</span>
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Global qidiruv" sub="Buyum, so'rov yoki xodim bo'yicha qidiring" width="max-w-xl">
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="REQ-2026, daftar, Sardor Nazarov…"
          className="w-full rounded-[4px] border border-line px-3 py-2.5 text-[14px] focus:border-navy500 focus:outline-none"
        />
        <ul className="mt-3 divide-y divide-line2">
          {results.map((r, i) => (
            <li key={i}>
              <button
                onClick={() => {
                  router.push(r.href);
                  setOpen(false);
                  setQ("");
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-3 py-2.5 text-left hover:text-navy500"
              >
                <span className="text-[13.5px] font-medium text-ink">{r.label}</span>
                <span className="text-[12px] text-faint">{r.sub}</span>
              </button>
            </li>
          ))}
          {q && !results.length && <li className="py-6 text-center text-[13px] text-muted">Hech narsa topilmadi</li>}
        </ul>
      </Modal>
    </>
  );
}

function UserMenu() {
  const { user, role, setRole, inst } = useStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen((v) => !v)} className="flex cursor-pointer items-center gap-2 rounded-[4px] px-1.5 py-1 transition-colors hover:bg-line2">
        <Avatar name={user.fio} size={30} />
        <span className="hidden text-left sm:block">
          <span className="block max-w-[150px] truncate text-[12.5px] leading-tight font-semibold text-ink">{user.fio}</span>
          <span className="label-xs block leading-tight">{ROLE_LABEL[role]}</span>
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-faint" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="pop absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-lg border border-line bg-white shadow-xl">
            <div className="border-b border-line bg-mist px-3.5 py-3">
              <p className="text-[13px] font-semibold text-ink">{user.fio}</p>
              <p className="text-[12px] text-muted">{user.position}</p>
              <p className="label-xs mt-1.5">{inst.short}</p>
            </div>
            <Link href="/app/settings" onClick={() => setOpen(false)} className="block px-3.5 py-2.5 text-[13px] hover:bg-mist">
              Sozlamalar va ruxsatlar
            </Link>
            <Link href="/app/notifications" onClick={() => setOpen(false)} className="block px-3.5 py-2.5 text-[13px] hover:bg-mist">
              Bildirishnomalar
            </Link>
            <button
              onClick={() => {
                setRole("employee");
                setOpen(false);
                router.push("/");
              }}
              className="flex w-full cursor-pointer items-center gap-2 border-t border-line px-3.5 py-2.5 text-left text-[13px] text-bad hover:bg-badbg"
            >
              <LogOut className="h-3.5 w-3.5" /> Chiqish (demo)
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Toasts() {
  const { toasts, dismiss } = useStore();
  const tone = { success: "border-l-ok", warn: "border-l-warn", danger: "border-l-bad", info: "border-l-navy500" };
  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[90] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => dismiss(t.id)}
          className={cn("pop pointer-events-auto cursor-pointer rounded-[5px] border border-line border-l-4 bg-white px-3.5 py-2.5 shadow-lg", tone[t.tone])}
        >
          <p className="text-[13px] font-semibold text-ink">{t.title}</p>
          {t.desc && <p className="mt-0.5 text-[12px] leading-snug text-muted">{t.desc}</p>}
        </div>
      ))}
    </div>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const { current, items, pathname, unread } = useNav();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const setOpen = (v: boolean) => setOpenPath(v ? pathname : null);
  const { role, user, d } = useStore();
  const router = useRouter();
  const pending = d.requests.filter((r) => r.status === "pending").length;

  const mobileItems = items.slice(0, 4);

  return (
    <div className="min-h-screen bg-mist">
      {/* fixed left rail */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-[248px] flex-col bg-navy lg:flex">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-4">
          <Logo className="h-8 w-8 text-white" />
          <div className="min-w-0">
            <div className="text-[13px] leading-none font-bold tracking-[0.14em] text-white">SHAFFOF</div>
            <div className="text-[11px] leading-none tracking-[0.24em] text-navy200">TA'MINOT</div>
          </div>
        </div>
        <NavList />
        <div className="border-t border-white/10 px-4 py-3">
          <div className="label-xs mb-1 text-navy200/70">Tizim holati</div>
          <div className="flex items-center gap-2 text-[12px] text-navy200">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-ok" />
            Barcha xizmatlar ishlayapti
          </div>
        </div>
      </aside>

      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-navy/50" onClick={() => setOpen(false)} />
          <div className="slide-left absolute inset-y-0 left-0 flex w-[272px] flex-col bg-navy shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <div className="flex items-center gap-2.5">
                <Logo className="h-7 w-7 text-white" />
                <div className="text-[12.5px] font-bold tracking-[0.14em] text-white">SHAFFOF TA'MINOT</div>
              </div>
              <button onClick={() => setOpen(false)} className="cursor-pointer text-navy200 hover:text-white" aria-label="Yopish">
                <X className="h-4 w-4" />
              </button>
            </div>
            <NavList onNavigate={() => setOpen(false)} />
            <div className="border-t border-white/10 px-3 py-3">
              <div className="label-xs mb-2 px-1 text-navy200/70">Demo: hisobni almashtirish</div>
              <RoleSwitcher compact />
            </div>
          </div>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
          <div className="flex h-14 items-center gap-2 px-3 sm:px-5">
            <button onClick={() => setOpen(true)} className="cursor-pointer rounded-[4px] border border-line p-2 text-navy lg:hidden" aria-label="Menyu">
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="label-xs hidden leading-tight sm:block">{current?.group ?? "Menyu"}</div>
              <div className="truncate text-[14px] leading-tight font-semibold text-navy">{current?.label ?? "Boshqaruv paneli"}</div>
            </div>
            <SearchBoxTop />
            <div className="hidden xl:block">
              <RoleSwitcher />
            </div>
            <div className="hidden md:block xl:hidden">
              <RoleSwitcher compact />
            </div>
            <InstChip />
            <NotifBell />
            <UserMenu />
          </div>
          {role !== "employee" && (
            <div className="flex items-center gap-4 overflow-x-auto border-t border-line2 bg-mist px-4 py-1.5 text-[11.5px] text-muted sm:px-5">
              <span className="flex shrink-0 items-center gap-1.5">
                <span className="live-dot h-1.5 w-1.5 rounded-full bg-ok" /> Jonli ma'lumot
              </span>
              <span className="shrink-0">
                Kutilayotgan: <b className="num text-warn">{pending}</b>
              </span>
              <span className="shrink-0">
                Xodimlar: <b className="num text-ink">{d.employees.length}</b>
              </span>
              <span className="shrink-0">
                Buyumlar: <b className="num text-ink">{d.items.length}</b>
              </span>
              <span className="ml-auto hidden shrink-0 sm:block">Oxirgi sinxron: 10:30 · server vaqti</span>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-[1500px] px-4 pt-5 pb-24 sm:px-6 lg:pb-10">{children}</main>
      </div>

      {/* mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid border-t border-line bg-white lg:hidden" style={{ gridTemplateColumns: `repeat(${mobileItems.length + 1}, 1fr)` }}>
        {mobileItems.map((n) => {
          const active = pathname.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              className={cn("relative flex flex-col items-center gap-0.5 px-1 py-2 text-[10.5px] font-medium transition-colors", active ? "text-navy" : "text-faint")}
            >
              <span className={active ? "text-navy" : "text-faint"}>{n.icon}</span>
              <span className="w-full truncate text-center">{n.label.split(" ")[0]}</span>
              {n.href === "/app/requests" && role !== "employee" && pending > 0 && (
                <span className="num absolute mt-1 ml-6 rounded-full bg-warn px-1 text-[9px] text-white">{pending}</span>
              )}
            </Link>
          );
        })}
        <button onClick={() => setOpen(true)} className="flex cursor-pointer flex-col items-center gap-0.5 px-1 py-2 text-[10.5px] font-medium text-faint">
          <Menu className="h-4 w-4" />
          Yana
        </button>
      </nav>

      {unread > 0 && role === "employee" && (
        <div className="pointer-events-none fixed bottom-16 left-1/2 z-30 -translate-x-1/2 lg:hidden">
          <span className="num rounded-full bg-navy px-3 py-1.5 text-[11px] text-white shadow-lg">
            {unread} ta yangi bildirishnoma
          </span>
        </div>
      )}

      <Toasts />
    </div>
  );
}

export { Truck, Warehouse, Package, Users };
