"use client";
import { useMemo, useState } from "react";
import { BarChart3, Building2, FileDown, FileText, PackageCheck, ShieldAlert, Users, Wallet } from "lucide-react";
import { downloadCsv, useStore } from "@/lib/store";
import { dateFmt, num, shortSum, STATUS_LABEL, type ReqStatus } from "@/lib/data";
import { Badge, Btn, Card, CardHead, Field, PageHeader, Select, Table, TD, TH, TR, cn } from "@/components/ui";
import { CompareBars, Donut, MonthBars, TrendArea, BarList, C } from "@/components/charts";

const REPORTS = [
  { id: "R-01", name: "Bo'limlar sarfi", desc: "Bo'lim kesimida oylik sarf va byudjet sarfi", icon: Building2, rows: "6" },
  { id: "R-02", name: "Berilgan buyumlar", desc: "Hujjatlashtirilgan barcha chiqarishlar", icon: PackageCheck, rows: "14" },
  { id: "R-03", name: "Rad etilgan so'rovlar", desc: "Sabablari bilan to'liq ro'yxat", icon: FileText, rows: "3" },
  { id: "R-04", name: "Risk signallari", desc: "Anomal va limit buzilishlari", icon: ShieldAlert, rows: "6" },
  { id: "R-05", name: "Xodimlar faolligi", desc: "Xodimlar kesimida so'rovlar soni", icon: Users, rows: "13" },
  { id: "R-06", name: "Zaxira holati", desc: "Joriy zaxira va minimal chegaralar", icon: Wallet, rows: "16" },
];

export function ReportsPage() {
  const { d, inst, can, toast } = useStore();
  const [period, setPeriod] = useState("12oy");

  const stockValue = d.items.reduce((s, i) => s + i.stock * i.price, 0);
  const issuedValue = d.items.reduce((s, i) => s + i.issuedMonth * i.price, 0);

  const deptRows = d.departments.map((x) => {
    const reqs = d.requests.filter((r) => r.deptId === x.id);
    const issued = reqs.filter((r) => r.status === "issued" || r.status === "confirmed");
    return { ...x, reqs: reqs.length, issued: issued.length, rejected: reqs.filter((r) => r.status === "rejected").length };
  });

  const categorySpend = useMemo(() => {
    const map = new Map<string, number>();
    d.items.forEach((i) => map.set(i.category, (map.get(i.category) ?? 0) + i.issuedMonth * i.price));
    return Array.from(map, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [d.items]);

  const topItems = useMemo(
    () =>
      [...d.items]
        .sort((a, b) => b.issuedMonth * b.price - a.issuedMonth * a.price)
        .slice(0, 6)
        .map((i) => ({ name: i.name, value: i.issuedMonth * i.price, hint: `${i.issuedMonth} ${i.unit} berilgan` })),
    [d.items]
  );

  const statusSplit = (["pending", "approved", "preparing", "ready", "issued", "confirmed", "rejected"] as ReqStatus[])
    .map((s) => ({
      name: STATUS_LABEL[s],
      value: d.requests.filter((r) => r.status === s).length,
      color: (
        { pending: C.warn, approved: C.navy200, preparing: C.navy500, ready: "#4a7fbf", issued: C.ok, confirmed: "#0e5c2c", rejected: C.bad, cancelled: "#8b98ab" } as Record<ReqStatus, string>
      )[s],
    }))
    .filter((x) => x.value > 0);

  const exportReport = (id: string, name: string) => {
    let rows: (string | number)[][] = [];
    if (id === "R-01") rows = [["Bo'lim", "Xodimlar", "Oylik sarf", "Byudjet", "So'rovlar"], ...deptRows.map((x) => [x.name, x.employees, x.monthly, x.budget, x.reqs])];
    else if (id === "R-02") rows = [["So'rov", "Xodim", "Sana", "Holat"], ...d.requests.filter((r) => r.status === "issued" || r.status === "confirmed").map((r) => [r.code, d.employees.find((e) => e.id === r.employeeId)?.fio ?? "", dateFmt(r.createdAt), STATUS_LABEL[r.status]])];
    else if (id === "R-03") rows = [["So'rov", "Xodim", "Sabab"], ...d.requests.filter((r) => r.status === "rejected").map((r) => [r.code, d.employees.find((e) => e.id === r.employeeId)?.fio ?? "", r.reason ?? ""])];
    else if (id === "R-04") rows = [["Kod", "Sarlavha", "Daraja", "Ball", "Holat"], ...d.risks.map((r) => [r.ref, r.title, r.level, r.score, r.status])];
    else if (id === "R-05") rows = [["Xodim", "Bo'lim", "So'rovlar"], ...d.employees.map((e) => [e.fio, d.departments.find((x) => x.id === e.deptId)?.name ?? "", d.requests.filter((r) => r.employeeId === e.id).length])];
    else rows = [["SKU", "Buyum", "Zaxira", "Min", "Narx", "Holat"], ...d.items.map((i) => [i.sku, i.name, i.stock, i.min, i.price, i.stock < i.min ? "kam" : "yetarli"])];
    downloadCsv(`${id}_${inst.id}.csv`, rows);
    toast({ title: "Hisobot eksport qilindi", desc: `${name} · CSV`, tone: "success" });
  };

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · tahlil`}
        title="Hisobotlar va analytics"
        desc="Boshqaruv qarorlari uchun sarf, taqsimot va risk ko'rsatkichlari. Eksport qilingan fayllar tizimda qayd etiladi."
        actions={
          <>
            <Select value={period} onChange={(e) => setPeriod(e.target.value)} className="w-auto">
              <option value="oy">Joriy oy</option>
              <option value="3oy">So'nggi 3 oy</option>
              <option value="12oy">So'nggi 12 oy</option>
            </Select>
            <Btn variant="primary" onClick={() => exportReport("R-02", "Barcha berishlar")}>
              <FileDown className="h-4 w-4" /> Barchasini eksport
            </Btn>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "Zaxira qiymati", v: shortSum(stockValue) + " so'm", icon: Wallet, tone: "plain" as const },
          { l: "Oyda berilgan qiymat", v: shortSum(issuedValue) + " so'm", icon: PackageCheck, tone: "ok" as const },
          { l: "Jami so'rovlar", v: num(d.requests.length), icon: BarChart3, tone: "navy" as const },
          { l: "Rad etilgan", v: num(d.requests.filter((r) => r.status === "rejected").length), icon: ShieldAlert, tone: "bad" as const },
        ].map((x) => (
          <Card key={x.l} tone={x.tone === "navy" ? "navy" : "plain"} className={cn(x.tone === "ok" && "border-ok/30", x.tone === "bad" && "border-bad/30")}>
            <div className="label-xs">{x.l}</div>
            <div className={cn("num mt-2 text-[21px] leading-none font-semibold", x.tone === "navy" ? "text-white" : "text-navy")}>{x.v}</div>
            <x.icon className={cn("mt-2 h-4 w-4", x.tone === "navy" ? "text-navy200" : "text-faint")} />
          </Card>
        ))}
      </div>

      <Card className="mb-5">
        <CardHead title="Hisobot tayyorlash" sub="Shablonni tanlang va CSV formatida yuklab oling" right={<Badge tone="muted">{REPORTS.length} ta shablon</Badge>} />
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          {REPORTS.map((r) => (
            <div key={r.id} className="flex items-start gap-3 rounded-[6px] border border-line bg-mist/60 p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-white text-navy">
                <r.icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="num text-[11px] font-semibold text-faint">{r.id}</span>
                  <span className="text-[13.5px] font-semibold text-ink">{r.name}</span>
                </div>
                <p className="mt-0.5 text-[12px] leading-snug text-muted">{r.desc}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="num text-[11px] text-faint">{r.rows} qator</span>
                  <Btn size="sm" variant="outline" disabled={!can("report.export")} onClick={() => exportReport(r.id, r.name)}>
                    <FileDown className="h-3.5 w-3.5" /> Yuklab olish
                  </Btn>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHead title="Oylik foydalanish statistikasi" sub="Berilgan buyumlar soni va qiymati" right={<Badge tone="navy">{period === "oy" ? "joriy oy" : period === "3oy" ? "3 oy" : "12 oy"}</Badge>} />
          <MonthBars data={d.monthly} height={250} />
        </Card>
        <Card>
          <CardHead title="So'rovlar holati" sub="Joriy taqsimot" />
          <Donut data={statusSplit} height={270} />
        </Card>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Bo'limlar kesimida sarf" sub="Oylik, so'm" />
          <CompareBars data={d.departments.map((x) => ({ name: x.name, value: x.monthly })).sort((a, b) => b.value - a.value)} height={250} />
        </Card>
        <Card>
          <CardHead title="Kategoriya bo'yicha sarf" sub="Oyda berilgan buyumlar qiymati" />
          <BarList data={categorySpend} />
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" flush>
          <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-ink">Bo'limlar hisoboti</h3>
              <p className="text-[12.5px] text-muted">So'rovlar, rad etilganlar va sarf</p>
            </div>
            <Btn size="sm" variant="ghost" onClick={() => exportReport("R-01", "Bo'limlar sarfi")} disabled={!can("report.export")}>
              <FileDown className="h-3.5 w-3.5" /> CSV
            </Btn>
          </div>
          <Table minWidth={720}>
            <thead>
              <tr>
                <TH>Bo'lim</TH>
                <TH>Xodimlar</TH>
                <TH right>So'rovlar</TH>
                <TH right>Rad etilgan</TH>
                <TH right>Oylik sarf</TH>
                <TH right>Byudjet</TH>
              </tr>
            </thead>
            <tbody>
              {deptRows.map((x) => (
                <TR key={x.id}>
                  <TD className="font-medium">{x.name}</TD>
                  <TD mono className="text-muted">{x.employees}</TD>
                  <TD right mono>{x.reqs}</TD>
                  <TD right mono className={x.rejected ? "font-semibold text-bad" : "text-faint"}>{x.rejected}</TD>
                  <TD right mono className="font-semibold">{num(x.monthly)}</TD>
                  <TD right mono className="text-muted">{num(x.budget)}</TD>
                </TR>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card>
          <CardHead title="Eng ko'p sarf qilingan buyumlar" sub="Qiymat bo'yicha" />
          <BarList data={topItems} />
        </Card>
      </div>
    </div>
  );
}
