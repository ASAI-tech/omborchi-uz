"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck2,
  PackageCheck,
  ShieldAlert,
  Timer,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { NOW, dateFmt, estMinutes, num, rel, shortSum, STATUS_LABEL, type ReqStatus } from "@/lib/data";
import { Badge, Btn, Card, CardHead, Empty, PageHeader, Progress, StatusBadge, Table, TD, TH, TR, Stat, Timeline, Avatar, cn } from "@/components/ui";
import { CompareBars, Donut, Gauge, TrendArea, BarList, C } from "@/components/charts";

const money = (n: number) => shortSum(n) + " so'm";

function useStats() {
  const { d, role, inst } = useStore();
  return useMemo(() => {
    const stockValue = d.items.reduce((s, i) => s + i.stock * i.price, 0);
    const issuedMonth = d.items.reduce((s, i) => s + i.issuedMonth, 0);
    const pending = d.requests.filter((r) => r.status === "pending");
    const rejected = d.requests.filter((r) => r.status === "rejected");
    const low = d.items.filter((i) => i.stock < i.min);
    const openRisks = d.risks.filter((r) => r.status !== "closed");
    const done = d.requests.filter((r) => r.status === "confirmed" || r.status === "issued");
    const avgMin =
      done.length === 0
        ? 0
        : Math.round(
            done.reduce((s, r) => {
              const last = r.history[r.history.length - 1];
              return s + (new Date(last.at).getTime() - new Date(r.createdAt).getTime()) / 60000;
            }, 0) / done.length
          );
    const deptSpend = d.departments
      .map((x) => ({ name: x.name, value: x.monthly }))
      .sort((a, b) => b.value - a.value);
    const statusSplit = (["pending", "approved", "preparing", "ready", "issued", "confirmed", "rejected"] as ReqStatus[]).map(
      (s) => ({
        name: STATUS_LABEL[s],
        value: d.requests.filter((r) => r.status === s).length,
        color: (
        { pending: C.warn, approved: C.navy200, preparing: C.navy500, ready: "#4a7fbf", issued: C.ok, confirmed: "#0e5c2c", rejected: C.bad, cancelled: "#8b98ab" } as Record<ReqStatus, string>
      )[s],
      })
    ).filter((x) => x.value > 0);
    return { stockValue, issuedMonth, pending, rejected, low, openRisks, avgMin, deptSpend, statusSplit, inst };
  }, [d, inst]);
}

/* ------------------------------ shared bits ----------------------------- */

function Band({ children }: { children: React.ReactNode }) {
  return (
    <div className="rise mb-5 overflow-hidden rounded-lg bg-navy text-white">
      <div className="grid grid-cols-2 gap-px bg-white/10 lg:grid-cols-4">{children}</div>
    </div>
  );
}

function BandCell({ label, value, sub, icon }: { label: string; value: string; sub?: string; icon?: React.ReactNode }) {
  return (
    <div className="bg-navy px-4 py-4 sm:px-5 sm:py-5">
      <div className="flex items-start justify-between gap-2">
        <span className="label-xs text-navy200">{label}</span>
        <span className="text-navy200/80">{icon}</span>
      </div>
      <div className="num mt-2.5 text-[27px] leading-none font-semibold tracking-tight text-white sm:text-[32px]">{value}</div>
      {sub && <div className="mt-1.5 text-[11.5px] text-navy200">{sub}</div>}
    </div>
  );
}

function AlertRow({ tone, title, desc, href }: { tone: "bad" | "warn" | "ok"; title: string; desc: string; href: string }) {
  const map = {
    bad: { bg: "bg-badbg", c: "text-bad", icon: ShieldAlert },
    warn: { bg: "bg-warnbg", c: "text-warn", icon: AlertTriangle },
    ok: { bg: "bg-okbg", c: "text-ok", icon: CheckCircle2 },
  }[tone];
  const Icon = map.icon;
  return (
    <Link href={href} className="group flex items-start gap-3 rounded-[5px] border border-line bg-white p-3 transition-colors hover:border-navy500">
      <span className={cn("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px]", map.bg, map.c)}>
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] leading-snug font-semibold text-ink">{title}</span>
        <span className="mt-0.5 block text-[12px] leading-snug text-muted">{desc}</span>
      </span>
      <ChevronRight className="mt-1.5 h-3.5 w-3.5 shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

function MiniReqRow({ r, onOpen }: { r: any; onOpen: () => void }) {
  const { d } = useStore();
  const emp = d.employees.find((e) => e.id === r.employeeId);
  const dept = d.departments.find((x) => x.id === r.deptId);
  return (
    <TR onClick={onOpen}>
      <TD mono className="font-semibold text-navy500">
        {r.code}
      </TD>
      <TD>
        <div className="flex items-center gap-2">
          <Avatar name={emp?.fio ?? "?"} size={26} />
          <div className="min-w-0">
            <div className="truncate text-[13px] font-medium">{emp?.fio}</div>
            <div className="truncate text-[11.5px] text-faint">{dept?.name}</div>
          </div>
        </div>
      </TD>
      <TD className="text-muted">
        {r.lines.length} xil · {r.lines.reduce((s: number, l: any) => s + l.qty, 0)} dona
      </TD>
      <TD className="text-muted">{rel(r.createdAt)}</TD>
      <TD right>
        <StatusBadge s={r.status} />
      </TD>
    </TR>
  );
}

/* --------------------------------- pages -------------------------------- */

export function DashboardPage() {
  const { role, d, user, inst, institutions } = useStore();
  const s = useStats();

  if (role === "super") return <SuperDashboard />;
  if (role === "employee") return <EmployeeDashboard />;
  if (role === "manager") return <ManagerDashboard stats={s} />;
  return <DirectorDashboard stats={s} />;
}

function DirectorDashboard({ stats }: any) {
  const s = stats;
  const router = useRouter();
  const { d, inst } = useStore();
  const recent = d.requests.slice(0, 6);
  const shortages = s.low.slice(0, 4);

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · ${dateFmt(NOW.toISOString())}`}
        title="Direktor boshqaruv paneli"
        desc="Muassasa bo'ylab sarf, ta'minot va korruptsiya risklarining to'liq ko'rinishi. Barcha ko'rsatkichlar real vaqtda yangilanadi."
        actions={
          <>
            <Btn variant="outline" onClick={() => window.print()}>Chop etish</Btn>
            <Link href="/app/reports">
              <Btn variant="primary">Hisobotlarga o'tish</Btn>
            </Link>
          </>
        }
      />

      <Band>
        <BandCell label="Jami xodimlar" value={num(inst.employees)} sub={`${d.departments.length} ta bo'lim`} icon={<Users className="h-4 w-4" />} />
        <BandCell label="Zaxira qiymati" value={money(s.stockValue)} sub={`${d.items.length} ta nomdagi buyum`} icon={<Wallet className="h-4 w-4" />} />
        <BandCell label="Berilgan buyumlar (oy)" value={num(s.issuedMonth)} sub="jami dona, fevral oyi" icon={<PackageCheck className="h-4 w-4" />} />
        <BandCell label="O'rtacha qayta ishlash" value={`${s.avgMin} daq`} sub="so'rov → berishgacha" icon={<Timer className="h-4 w-4" />} />
      </Band>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Kutilayotgan so'rovlar" value={num(s.pending.length)} tone={s.pending.length ? "warn" : "ok"} sub="tasdiqlanishi kutilmoqda" icon={<Clock className="h-4 w-4" />} spark={[3, 5, 4, 7, 6, 8, s.pending.length]} />
        <Stat label="Rad etilgan so'rovlar" value={num(s.rejected.length)} tone="bad" sub="sabab ko'rsatilgan" icon={<AlertTriangle className="h-4 w-4" />} />
        <Stat label="Shubhali tranzaksiyalar" value={num(s.openRisks.length)} tone={s.openRisks.length > 2 ? "bad" : "warn"} sub="ochiq / tekshiruvda" icon={<ShieldAlert className="h-4 w-4" />} />
        <Stat label="Minimal zaxiradan past" value={num(s.low.length)} tone={s.low.length ? "warn" : "ok"} sub="yetkazib berish kerak" icon={<Boxes className="h-4 w-4" />} />
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHead
            title="Oylik sarf dinamikasi"
            sub="So'nggi 12 oy — berilgan buyumlar soni va qiymati"
            right={<Badge tone="navy">2025–2026</Badge>}
          />
          <TrendArea data={d.monthly} yKey="issued" name="Soni" height={236} />
        </Card>
        <Card>
          <CardHead title="So'rovlar holati" sub="Joriy holatlar kesimida" />
          <Donut data={s.statusSplit} height={252} />
        </Card>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHead title="Bo'limlar kesimida oylik sarf" sub="Eng ko'p sarf qiluvchi bo'limlar" right={<Badge tone="muted">so'm</Badge>} />
          <CompareBars data={s.deptSpend} height={250} />
        </Card>
        <Card>
          <CardHead title="Ogohlantirishlar" sub="Avtomatik nazorat qoidalari" />
          <div className="space-y-2.5">
            <AlertRow tone="bad" title={`${s.openRisks.length} ta ochiq risk`} desc="Limitdan oshiq va anomal tranzaksiyalar" href="/app/risk" />
            <AlertRow tone="warn" title={`${s.low.length} ta kam qolgan buyum`} desc="Minimal zaxira chegarasi buzilgan" href="/app/inventory" />
            <AlertRow tone="warn" title="Inventarizatsiya farqi" desc="C-04 rafida 2 dona siyoh kam topildi" href="/app/audit" />
            <AlertRow tone="ok" title="Hujjatlashtirish 100%" desc="Barcha berishlar hujjat bilan qayd etilgan" href="/app/issues" />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" flush>
          <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-ink">So'nggi tranzaksiyalar</h3>
              <p className="text-[12.5px] text-muted">To'liq oqim: so'rov → tasdiqlash → berish → qabul</p>
            </div>
            <Link href="/app/requests">
              <Btn size="sm" variant="ghost">
                Barchasi <ArrowUpRight className="h-3.5 w-3.5" />
              </Btn>
            </Link>
          </div>
          <Table minWidth={640}>
            <thead>
              <tr>
                <TH>Kodi</TH>
                <TH>Xodim</TH>
                <TH>Miqdor</TH>
                <TH>Vaqti</TH>
                <TH right>Holati</TH>
              </tr>
            </thead>
            <tbody>
              {recent.map((r) => (
                <MiniReqRow key={r.id} r={r} onOpen={() => router.push("/app/requests")} />
              ))}
            </tbody>
          </Table>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHead title="Kam qolgan buyumlar" sub="Yetkazib berish kerak" />
            <ul className="space-y-3">
              {shortages.map((i: any) => (
                <li key={i.id}>
                  <div className="mb-1 flex items-baseline justify-between gap-2">
                    <span className="truncate text-[13px] text-ink">{i.name}</span>
                    <span className="num shrink-0 text-[12.5px] font-semibold text-bad">
                      {i.stock}/{i.min}
                    </span>
                  </div>
                  <Progress value={(i.stock / i.min) * 100} tone={i.stock < i.min * 0.5 ? "bad" : "warn"} />
                </li>
              ))}
              {!shortages.length && <li className="text-[13px] text-ok">Barcha buyumlar minimal zaxiradan yuqori.</li>}
            </ul>
          </Card>
          <Card>
            <CardHead title="Oxirgi audit yozuvlari" sub="Tizimda barcha amaliyotlar qayd etiladi" />
            <Timeline
              items={d.audit.slice(0, 5).map((a) => ({ at: a.at, label: a.action, by: a.actor, note: a.target }))}
            />
            <Link href="/app/audit" className="mt-3 inline-block text-[12.5px] font-semibold text-navy500 hover:underline">
              To'liq jurnalga o'tish →
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ManagerDashboard({ stats }: any) {
  const { d, inst, approve, reject, toast } = useStore();
  const pending = d.requests.filter((r) => r.status === "pending");
  const ready = d.requests.filter((r) => r.status === "ready" || r.status === "preparing");
  const low = d.items.filter((i) => i.stock < i.min);
  const today = d.movements.filter((m) => new Date(m.date).toDateString() === NOW.toDateString());

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · ombor`}
        title="Ombor boshqaruv paneli"
        desc="Kutilayotgan so'rovlar, zaxira holati va bugungi chiqish-kirish amaliyotlari."
        actions={
          <Link href="/app/requests">
            <Btn variant="primary">So'rovlarni ko'rish ({pending.length})</Btn>
          </Link>
        }
      />

      <Band>
        <BandCell label="Kutilayotgan so'rovlar" value={num(pending.length)} sub="tasdiqlash kerak" icon={<Clock className="h-4 w-4" />} />
        <BandCell label="Olib ketishga tayyor" value={num(ready.length)} sub="xodim kutmoqda" icon={<PackageCheck className="h-4 w-4" />} />
        <BandCell label="Minimal zaxiradan past" value={num(low.length)} sub={`jami ${d.items.length} ta buyum`} icon={<Boxes className="h-4 w-4" />} />
        <BandCell label="Bugungi harakatlar" value={num(today.length)} sub="kirish + chiqish" icon={<TrendingUp className="h-4 w-4" />} />
      </Band>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" flush>
          <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-ink">Tasdiqlash kutilayotgan so'rovlar</h3>
              <p className="text-[12.5px] text-muted">Rad etishda sabab majburiy — tizim talab qiladi</p>
            </div>
            <Badge tone="warn">{pending.length} ta</Badge>
          </div>
          {pending.length ? (
            <Table minWidth={680}>
              <thead>
                <tr>
                  <TH>Kodi</TH>
                  <TH>Xodim</TH>
                  <TH>Buyumlar</TH>
                  <TH>Vaqti</TH>
                  <TH right>Amal</TH>
                </tr>
              </thead>
              <tbody>
                {pending.map((r) => {
                  const emp = d.employees.find((e) => e.id === r.employeeId);
                  return (
                    <TR key={r.id}>
                      <TD mono className="font-semibold text-navy500">
                        {r.code}
                      </TD>
                      <TD>
                        <div className="flex items-center gap-2">
                          <Avatar name={emp?.fio ?? "?"} size={26} />
                          <span className="text-[13px]">{emp?.fio}</span>
                        </div>
                      </TD>
                      <TD className="text-muted">{r.lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}</TD>
                      <TD className="text-muted">{rel(r.createdAt)}</TD>
                      <TD right>
                        <div className="flex justify-end gap-1.5">
                          <Btn size="sm" variant="ok" onClick={() => approve(r.id)}>
                            Tasdiqlash
                          </Btn>
                          <Link href="/app/requests">
                            <Btn size="sm" variant="outline">
                              Batafsil
                            </Btn>
                          </Link>
                        </div>
                      </TD>
                    </TR>
                  );
                })}
              </tbody>
            </Table>
          ) : (
            <div className="px-4 pb-5 sm:px-5">
              <Empty title="Kutilayotgan so'rov yo'q" desc="Barcha so'rovlar ko'rib chiqildi." icon={<CheckCircle2 className="h-4 w-4" />} />
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHead title="Kam qolgan buyumlar" sub="Minimal zaxira chegarasi" right={<Link href="/app/inventory"><Btn size="sm" variant="ghost">Ombor</Btn></Link>} />
            <ul className="space-y-3">
              {low.slice(0, 6).map((i) => (
                <li key={i.id}>
                  <div className="mb-1 flex items-baseline justify-between gap-2">
                    <span className="truncate text-[13px] text-ink">{i.name}</span>
                    <span className="num shrink-0 text-[12.5px] font-semibold text-bad">
                      {i.stock}/{i.min}
                    </span>
                  </div>
                  <Progress value={(i.stock / i.min) * 100} tone={i.stock < i.min * 0.5 ? "bad" : "warn"} />
                </li>
              ))}
              {!low.length && <li className="text-[13px] text-ok">Zaxira yetarli.</li>}
            </ul>
          </Card>

          <Card>
            <CardHead title="Holatlar" sub="Joriy so'rovlar taqsimoti" />
            <BarList
              unit="count"
              data={(["pending", "preparing", "ready", "issued", "confirmed"] as ReqStatus[]).map((st) => ({
                name: STATUS_LABEL[st],
                value: d.requests.filter((r) => r.status === st).length,
              }))}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}

function EmployeeDashboard() {
  const { d, user, toast } = useStore();
  const mine = d.requests.filter((r) => r.employeeId === user.id);
  const active = mine.find((r) => ["pending", "approved", "preparing", "ready"].includes(r.status));
  const history = mine.filter((r) => ["issued", "confirmed", "rejected"].includes(r.status)).slice(0, 5);
  const notifs = d.notifications.filter((n) => n.roles.includes("employee")).slice(0, 3);
  const quick = d.items.filter((i) => i.stock > 0).slice(0, 6);

  return (
    <div className="stagger mx-auto max-w-3xl">
      <PageHeader
        eyebrow={`${user.fio} · ${d.departments.find((x) => x.id === user.deptId)?.name ?? "Bo'lim"}`}
        title="Mening panelim"
        desc="Ish uchun kerakli buyumlarni so'rang, holatni kuzating va qabulni tasdiqlang."
        actions={
          <Link href="/app/requests">
            <Btn variant="primary">
              <PackageCheck className="h-4 w-4" /> Yangi so'rov
            </Btn>
          </Link>
        }
      />

      {active ? (
        <Card className="mb-4" tone="navy">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="label-xs text-navy200">Joriy so'rov</div>
              <div className="num mt-1 text-[20px] font-semibold text-white">{active.code}</div>
              <div className="mt-1 text-[13px] text-navy200">
                {active.lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}
              </div>
            </div>
            <div className="text-right">
              <div className="label-xs text-navy200">Kutilgan vaqt</div>
              <div className="num mt-1 text-[26px] leading-none font-semibold text-white">{estMinutes(active.status)} daq</div>
              <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-1 text-[11.5px] text-white">
                <span className="live-dot h-1.5 w-1.5 rounded-full bg-ok" />
                {STATUS_LABEL[active.status]}
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-5 gap-1.5">
            {(["pending", "approved", "preparing", "ready", "confirmed"] as ReqStatus[]).map((st, i) => {
              const order = ["pending", "approved", "preparing", "ready", "confirmed"];
              const cur = order.indexOf(active.status);
              const done = cur > i || active.status === "issued";
              return (
                <div key={st}>
                  <div className={cn("h-1 rounded-full transition-colors", done ? "bg-ok" : i === cur ? "bg-white" : "bg-white/25")} />
                  <div className={cn("mt-1.5 text-[10.5px] leading-tight", done || i === cur ? "text-white" : "text-navy200")}>
                    {STATUS_LABEL[st as ReqStatus]}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/app/requests">
              <Btn variant="white" size="sm">
                Batafsil ko'rish
              </Btn>
            </Link>
            <Link href="/app/notifications">
              <Btn size="sm" className="border-white/25 bg-transparent text-white hover:bg-white/10">
                Bildirishnomalar
              </Btn>
            </Link>
          </div>
        </Card>
      ) : (
        <Card className="mb-4" tone="navy">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="label-xs text-navy200">Faol so'rov yo'q</div>
              <div className="mt-1.5 font-display text-[18px] font-semibold text-white">Nima kerak?</div>
              <p className="mt-1 max-w-md text-[13px] text-navy200">
                Omborda mavjud buyumlardan tanlang — so'rov 2 daqiqada yuboriladi, o'rtacha tayyorlash 18 daqiqa.
              </p>
            </div>
            <Link href="/app/requests">
              <Btn variant="white" size="lg">
                So'rov yaratish <ArrowUpRight className="h-4 w-4" />
              </Btn>
            </Link>
          </div>
        </Card>
      )}

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardHead title="Tez so'rov" sub="Mavjud buyumlardan birga tanlang" />
          <ul className="space-y-1.5">
            {quick.map((i) => (
              <li key={i.id}>
                <Link
                  href="/app/requests"
                  className="flex items-center justify-between gap-3 rounded-[5px] border border-line px-3 py-2.5 transition-colors hover:border-navy500 hover:bg-infobg"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-ink">{i.name}</span>
                    <span className="num block text-[11.5px] text-faint">
                      {i.sku} · qolgan {i.stock} {i.unit}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-faint" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHead title="Bildirishnomalar" sub="Oxirgi yangiliklar" right={<Link href="/app/notifications"><Btn size="sm" variant="ghost">Barchasi</Btn></Link>} />
          <ul className="space-y-2.5">
            {notifs.map((n) => (
              <li key={n.id} className="flex items-start gap-2.5 rounded-[5px] border border-line p-2.5">
                <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", n.kind === "alert" ? "bg-bad" : n.kind === "stock" ? "bg-warn" : "bg-navy500")} />
                <span className="min-w-0">
                  <span className="block text-[13px] leading-snug font-semibold text-ink">{n.title}</span>
                  <span className="block text-[12px] leading-snug text-muted">{n.body}</span>
                  <span className="num mt-1 block text-[11px] text-faint">{rel(n.at)}</span>
                </span>
              </li>
            ))}
            {!notifs.length && <li className="text-[13px] text-muted">Yangi bildirishnoma yo'q.</li>}
          </ul>
        </Card>
      </div>

      <Card flush>
        <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-5">
          <div>
            <h3 className="font-display text-[15px] font-semibold text-ink">So'nggi berishlar</h3>
            <p className="text-[12.5px] text-muted">Shaxsiy tarixingiz</p>
          </div>
          <Link href="/app/issues">
            <Btn size="sm" variant="ghost">
              To'liq tarix
            </Btn>
          </Link>
        </div>
        {history.length ? (
          <Table minWidth={560}>
            <thead>
              <tr>
                <TH>Kodi</TH>
                <TH>Buyumlar</TH>
                <TH>Sana</TH>
                <TH right>Holat</TH>
              </tr>
            </thead>
            <tbody>
              {history.map((r) => (
                <TR key={r.id}>
                  <TD mono className="font-semibold text-navy500">
                    {r.code}
                  </TD>
                  <TD className="text-muted">{r.lines.map((l) => `${l.issued ?? l.qty} × ${l.name}`).join(", ")}</TD>
                  <TD className="text-muted">{dateFmt(r.createdAt)}</TD>
                  <TD right>
                    <StatusBadge s={r.status} />
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
        ) : (
          <div className="px-4 pb-5 sm:px-5">
            <Empty title="Hali berish yo'q" desc="Birinchi so'rovingizdan so'ng tarix shu yerda ko'rinadi." />
          </div>
        )}
      </Card>
    </div>
  );
}

function SuperDashboard() {
  const { institutions, d, instId, setInstId } = useStore();
  const totalEmp = institutions.reduce((s, i) => s + i.employees, 0);
  const totalReq = institutions.reduce((s, i) => s + i.requestCount, 0);
  const openRisks = d.risks.filter((r) => r.status !== "closed").length;

  return (
    <div className="stagger">
      <PageHeader
        eyebrow="Platforma darajasi · barcha muassasalar"
        title="Super administrator paneli"
        desc="Muassasalarni ro'yxatdan o'tkazish, administratorlarni boshqarish va platforma bo'ylab agregat ko'rsatkichlar."
        actions={
          <>
            <Link href="/app/institutions">
              <Btn variant="outline">Muassasalar</Btn>
            </Link>
            <Link href="/app/admins">
              <Btn variant="primary">Administrator qo'shish</Btn>
            </Link>
          </>
        }
      />

      <Band>
        <BandCell label="Ro'yxatdan o'tgan muassasalar" value={num(institutions.length)} sub={`${institutions.filter((i) => i.status === "active").length} ta faol`} icon={<Building2 className="h-4 w-4" />} />
        <BandCell label="Jami xodimlar" value={num(totalEmp)} sub="barcha muassasalar" icon={<Users className="h-4 w-4" />} />
        <BandCell label="Jami so'rovlar" value={num(totalReq)} sub="platforma bo'ylab" icon={<FileCheck2 className="h-4 w-4" />} />
        <BandCell label="Ochiq risklar" value={num(openRisks)} sub="joriy muassasa" icon={<ShieldAlert className="h-4 w-4" />} />
      </Band>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" flush>
          <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-ink">Muassasalar</h3>
              <p className="text-[12.5px] text-muted">Har bir muassasa alohida izolyatsiyalangan muhitda</p>
            </div>
            <Badge tone="navy">{institutions.length} ta</Badge>
          </div>
          <Table minWidth={680}>
            <thead>
              <tr>
                <TH>Muassasa</TH>
                <TH>INN</TH>
                <TH>Xodimlar</TH>
                <TH>So'rovlar</TH>
                <TH right>Holat</TH>
              </tr>
            </thead>
            <tbody>
              {institutions.map((i) => (
                <TR key={i.id} active={i.id === instId} onClick={() => setInstId(i.id)}>
                  <TD>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] bg-navy text-[9.5px] font-bold text-white">
                        {i.short.slice(0, 2)}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-medium">{i.name}</div>
                        <div className="truncate text-[11.5px] text-faint">{i.region}</div>
                      </div>
                    </div>
                  </TD>
                  <TD mono className="text-muted">
                    {i.inn}
                  </TD>
                  <TD mono>{num(i.employees)}</TD>
                  <TD mono>{num(i.requestCount)}</TD>
                  <TD right>
                    <Badge tone={i.status === "active" ? "ok" : "bad"}>{i.status === "active" ? "Faol" : "To'xtatilgan"}</Badge>
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHead title="Platforma risk balli" sub="Agregat, barcha muassasalar bo'ylab" />
            <div className="flex justify-center py-2">
              <Gauge value={38} />
            </div>
            <p className="text-center text-[12.5px] leading-relaxed text-muted">
              6 ta ochiq signal, 2 ta yopilgan. Pastki chegaradan yuqori — nazorat kuchaytirilgan.
            </p>
          </Card>
          <Card>
            <CardHead title="So'nggi platforma amaliyotlari" />
            <Timeline items={d.audit.slice(0, 5).map((a) => ({ at: a.at, label: a.action, by: a.actor, note: a.target }))} />
          </Card>
        </div>
      </div>
    </div>
  );
}
