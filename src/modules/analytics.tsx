"use client";
import { useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Calculator,
  Clock,
  Layers,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { NOW, dateFmt, num, rel, shortSum, STATUS_LABEL } from "@/lib/data";
import { Badge, Btn, Card, CardHead, Empty, PageHeader, StatusBadge, Table, TD, TH, TR, cn } from "@/components/ui";
import { BarList, CompareBars, TrendArea } from "@/components/charts";

const KIND_LABEL: Record<string, string> = {
  ministry: "Vazirlik",
  regional: "Viloyat / shahar hokimligi",
  district: "Tuman organi",
  school: "Maktab",
  university: "Universitet",
  hospital: "Shifoxona",
  other: "Boshqa tashkilot",
  private: "Xususiy tashkilot",
};

export function AnalyticsPage() {
  const { d, inst, institutions, user } = useStore();

  const price = (id: string) => d.items.find((i) => i.id === id)?.price ?? 0;
  const nameOf = (id: string) => d.items.find((i) => i.id === id)?.name ?? id;

  /* --- jami material sarfi (chiqishlar) --- */
  const outMoves = d.movements.filter((m) => m.type === "out");
  const totalSpend = outMoves.reduce((s, m) => s + m.qty * price(m.itemId), 0);

  const byDept = useMemo(() => {
    const map = new Map<string, number>();
    outMoves.forEach((m) => {
      const r = d.requests.find((x) => x.id === m.requestId);
      const dep = r?.deptId ?? "";
      if (dep) map.set(dep, (map.get(dep) ?? 0) + m.qty * price(m.itemId));
    });
    return d.departments
      .map((x) => ({ name: x.name, value: map.get(x.id) ?? 0 }))
      .sort((a, b) => b.value - a.value);
  }, [outMoves, d.departments, d.requests]);

  const byEmployee = useMemo(() => {
    const map = new Map<string, number>();
    outMoves.forEach((m) => {
      const r = d.requests.find((x) => x.id === m.requestId);
      if (!r) return;
      map.set(r.employeeId, (map.get(r.employeeId) ?? 0) + m.qty * price(m.itemId));
    });
    return Array.from(map.entries())
      .map(([id, v]) => ({ name: d.employees.find((e) => e.id === id)?.fio ?? "—", value: v }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [outMoves, d.requests, d.employees]);

  /* --- inventarizatsiya farqlari --- */
  const discrepancies = d.movements.filter((m) => (m.reason ?? "").toLowerCase().includes("inventarizatsiya"));
  const discrepancyUnits = discrepancies.reduce((s, m) => s + m.qty, 0);

  /* --- kechikkan so'rovlar --- */
  const delayed = d.requests.filter(
    (r) =>
      ["pending", "review", "approved", "preparing"].includes(r.status) &&
      (NOW.getTime() - new Date(r.createdAt).getTime()) / 60000 > 45
  );

  /* --- unusual transactions --- */
  const unusual = d.risks.filter((r) => r.level !== "low" && r.status !== "closed");

  /* --- tekshirilgan ta'mirlar --- */
  const verifiedTasks = d.maintenance.filter((m) => m.status === "bajarildi-tasdiqlangan");

  /* --- hujjatlangan yoqotish oldini olish (faqat hisob yozuvi bilan) --- */
  const lossCalc = useMemo(() => {
    const rejectedByLimit = d.requests.filter(
      (r) => r.status === "rejected" && /limit|rad etildi/i.test(r.reason ?? "")
    );
    const limitSum = rejectedByLimit.reduce((s, r) => s + r.lines.reduce((t, l) => t + l.qty * price(l.itemId), 0), 0);
    const flaggedHigh = d.risks.filter((r) => r.level === "high" && r.ref);
    const flaggedSum = flaggedHigh.reduce((s, r) => {
      const req = d.requests.find((x) => x.code === r.ref);
      return s + (req ? req.lines.reduce((t, l) => t + l.qty * price(l.itemId), 0) : 0);
    }, 0);
    return { rejectedByLimit, limitSum, flaggedHigh, flaggedSum, total: limitSum + flaggedSum };
  }, [d.requests, d.risks]);

  const stats = [
    { l: "Jami material sarfi", v: shortSum(totalSpend) + " so'm", i: TrendingUp, tone: "navy" as const },
    { l: "Inventarizatsiya farqi", v: `${discrepancies.length} ta / ${discrepancyUnits} dona`, i: AlertTriangle, tone: "warn" as const },
    { l: "Kechikkan so'rovlar", v: `${delayed.length} ta`, i: Clock, tone: delayed.length ? ("bad" as const) : ("ok" as const) },
    { l: "Oddiydan tashqari tranzaksiyalar", v: `${unusual.length} ta`, i: ShieldAlert, tone: unusual.length ? ("bad" as const) : ("ok" as const) },
    { l: "Tekshirilgan ta'mirlar", v: `${verifiedTasks.length} / ${d.maintenance.length}`, i: BadgeCheck, tone: "ok" as const },
    { l: "Sarf qilingan buyum turlari", v: `${d.items.length} ta`, i: Layers, tone: "plain" as const },
  ];

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · ijro tahlili`}
        title="Director analytics"
        desc="Material sarfi, bo'lim va xodimlar kesimidagi sarf, inventarizatsiya farqlari, kechikkan so'rovlar, shubhali tranzaksiyalar va ta'mir tasdiqlari — bitta ijro panelida."
        actions={
          <Link href="/app/reports">
            <Btn variant="outline">
              Hisobotlar <ArrowUpRight className="h-3.5 w-3.5" />
            </Btn>
          </Link>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((x) => (
          <Card key={x.l} tone={x.tone === "navy" ? "navy" : "plain"} className={cn(x.tone === "warn" && "border-warn/30", x.tone === "bad" && "border-bad/30", x.tone === "ok" && "border-ok/30")}>
            <div className="label-xs">{x.l}</div>
            <div className={cn("num mt-2 text-[19px] leading-none font-semibold", x.tone === "navy" ? "text-white" : x.tone === "warn" ? "text-warn" : x.tone === "bad" ? "text-bad" : x.tone === "ok" ? "text-ok" : "text-navy")}>
              {x.v}
            </div>
            <x.i className={cn("mt-2 h-4 w-4", x.tone === "navy" ? "text-navy200" : "text-faint")} />
          </Card>
        ))}
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHead title="Oylik material sarfi dinamikasi" sub="Chiqishlar asosida, faqat joriy muassasa" right={<Badge tone="navy">{shortSum(totalSpend)} so'm</Badge>} />
          <TrendArea data={d.monthly} yKey="value" name="Sarf (so'm)" height={230} unit="sum" />
        </Card>
        <Card>
          <CardHead title="Sarf bo'yicha top xodimlar" sub="Berilgan buyumlar qiymati" />
          <BarList data={byEmployee} />
        </Card>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Bo'limlar kesimida sarf" sub="Ijro tahlilining asosiy ko'rsatkichi" />
          <CompareBars data={byDept} height={250} />
        </Card>

        <Card flush>
          <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-ink">Inventarizatsiya farqlari</h3>
              <p className="text-[12.5px] text-muted">Tizim va fizik hisob orasidagi yozuvlar</p>
            </div>
            <Badge tone={discrepancies.length ? "warn" : "ok"}>{discrepancies.length} ta</Badge>
          </div>
          {discrepancies.length ? (
            <Table minWidth={560}>
              <thead>
                <tr>
                  <TH>Tranzaksiya</TH>
                  <TH>Buyum</TH>
                  <TH right>Farq</TH>
                  <TH right>Sana</TH>
                </tr>
              </thead>
              <tbody>
                {discrepancies.slice(0, 8).map((m) => (
                  <TR key={m.id}>
                    <TD mono className="text-navy500">{m.doc}</TD>
                    <TD>{m.itemName}</TD>
                    <TD right mono className="font-semibold text-warn">
                      {m.newQty !== undefined && m.prevQty !== undefined ? `${m.prevQty} → ${m.newQty}` : m.qty}
                    </TD>
                    <TD right className="text-muted">{dateFmt(m.date)}</TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="px-4 pb-5 sm:px-5">
              <Empty title="Farq qayd etilmagan" desc="Inventarizatsiya tuzatishlari shu yerda ko'rinadi." />
            </div>
          )}
        </Card>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card flush>
          <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-ink">Kechikkan so'rovlar</h3>
              <p className="text-[12.5px] text-muted">45 daqiqadan oshiq javob kutilayotganlar</p>
            </div>
            <Badge tone={delayed.length ? "bad" : "ok"}>{delayed.length} ta</Badge>
          </div>
          {delayed.length ? (
            <Table minWidth={540}>
              <thead>
                <tr>
                  <TH>Kod</TH>
                  <TH>Xodim</TH>
                  <TH>Kechikish</TH>
                  <TH right>Holat</TH>
                </tr>
              </thead>
              <tbody>
                {delayed.slice(0, 8).map((r) => (
                  <TR key={r.id}>
                    <TD mono className="text-navy500">{r.code}</TD>
                    <TD>{d.employees.find((e) => e.id === r.employeeId)?.fio ?? "—"}</TD>
                    <TD className="text-bad">
                      {Math.round((NOW.getTime() - new Date(r.createdAt).getTime()) / 60000)} daq
                    </TD>
                    <TD right>
                      <StatusBadge s={r.status} />
                    </TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="px-4 pb-5 sm:px-5">
              <Empty title="Kechikkan so'rov yo'q" desc="Barcha so'rovlar vaqtida ko'rib chiqilmoqda." icon={<Clock className="h-4 w-4" />} />
            </div>
          )}
        </Card>

        <Card flush>
          <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-ink">Oddiydan tashqari tranzaksiyalar</h3>
              <p className="text-[12.5px] text-muted">Ochiq/yopilmagan yuqori va o'rta darajali signallar</p>
            </div>
            <Link href="/app/risk">
              <Btn size="sm" variant="ghost">
                Barchasi <ArrowUpRight className="h-3.5 w-3.5" />
              </Btn>
            </Link>
          </div>
          {unusual.length ? (
            <ul className="divide-y divide-line2 px-4 pb-4 sm:px-5">
              {unusual.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-start gap-3 py-2.5">
                  <ShieldAlert className={cn("mt-0.5 h-4 w-4 shrink-0", r.level === "high" ? "text-bad" : "text-warn")} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold text-ink">{r.title}</div>
                    <div className="text-[12px] text-muted">{r.investigator ?? "Vakolatli tergovchi"}</div>
                  </div>
                  <span className="num text-[13px] font-semibold text-navy">{r.score}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 pb-5 sm:px-5">
              <Empty title="Oddiydan tashqari tranzaksiya yo'q" />
            </div>
          )}
        </Card>
      </div>

      {/* ---- hujjatlangan hisob bilan yoqotish oldini olish ---- */}
      <Card className="mb-5">
        <CardHead
          title="Nazorat natijasi: hujjatlangan yoqotish oldini olish"
          sub="Faqat hujjatlangan rad etishlar va yopilgan risk signallari asosida hisoblanadi"
          right={
            <span className="flex items-center gap-1.5 text-[12px] text-muted">
              <Calculator className="h-4 w-4" /> hisob yozuvi ko'rsatilgan
            </span>
          }
        />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="rounded-[5px] border border-line bg-mist p-4">
            <div className="label-xs mb-2">Formula</div>
            <ul className="space-y-2 text-[13px]">
              <li className="flex items-baseline justify-between gap-3 border-b border-line2 pb-2">
                <span className="text-ink">
                  A. Limit sabab rad etilgan so'rovlar qiymati{" "}
                  <span className="num text-faint">({lossCalc.rejectedByLimit.length} ta hujjat)</span>
                </span>
                <span className="num shrink-0 font-semibold text-navy">{num(lossCalc.limitSum)} so'm</span>
              </li>
              <li className="flex items-baseline justify-between gap-3 border-b border-line2 pb-2">
                <span className="text-ink">
                  B. Yuqori darajali risk signallari bo'yicha to'xtatilgan so'rovlar{" "}
                  <span className="num text-faint">({lossCalc.flaggedHigh.length} ta)</span>
                </span>
                <span className="num shrink-0 font-semibold text-navy">{num(lossCalc.flaggedSum)} so'm</span>
              </li>
              <li className="flex items-baseline justify-between gap-3 pt-1">
                <span className="font-semibold text-ink">Jami (A + B)</span>
                <span className="num text-[17px] font-semibold text-ok">{num(lossCalc.total)} so'm</span>
              </li>
            </ul>
            <p className="mt-3 rounded-[4px] border border-warn/30 bg-warnbg p-2.5 text-[12px] leading-relaxed text-warn">
              Bu ko'rsatkich <b>haqiqiy «tejalgan zarar» emas</b> — u faqat hujjatlangan rad etishlar va to'xtatilgan
              so'rovlar yig'indisidir. Hisob yozuvi (A va B tarkibi) ochiq ko'rsatilgan, boshqa taxminiy qiymatlar
              kiritilmagan.
            </p>
          </div>

          <div className="rounded-[5px] border border-line bg-white p-4">
            <div className="label-xs mb-2">A tarkibi (rad etilganlar)</div>
            <ul className="space-y-1.5">
              {lossCalc.rejectedByLimit.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-baseline justify-between gap-2 text-[12.5px]">
                  <span className="num text-navy500">{r.code}</span>
                  <span className="num text-ink">
                    {num(r.lines.reduce((t, l) => t + l.qty * price(l.itemId), 0))}
                  </span>
                </li>
              ))}
              {!lossCalc.rejectedByLimit.length && <li className="text-[12.5px] text-muted">Hujjat yo'q</li>}
            </ul>
            <div className="label-xs mt-3 mb-2">B tarkibi (yuqori risk)</div>
            <ul className="space-y-1.5">
              {lossCalc.flaggedHigh.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-baseline justify-between gap-2 text-[12.5px]">
                  <span className="num text-navy500">{r.ref}</span>
                  <span className="num text-ink">
                    {num(
                      d.requests.find((x) => x.code === r.ref)?.lines.reduce((t, l) => t + l.qty * price(l.itemId), 0) ?? 0
                    )}
                  </span>
                </li>
              ))}
              {!lossCalc.flaggedHigh.length && <li className="text-[12.5px] text-muted">Hujjat yo'q</li>}
            </ul>
          </div>
        </div>
      </Card>

      {/* ---- milliy agregat: faqat vakolatli foydalanuvchi ---- */}
      <Card>
        <CardHead
          title="Milliy agregat ko'rinishi"
          sub="Faqat aniq vakolat berilgan foydalanuvchilar uchun — boshqa rollar ko'rolmaydi"
          right={
            user.supervision ? (
              <Badge tone="ok">
                <BadgeCheck className="h-3 w-3" /> Vakolat berilgan
              </Badge>
            ) : (
              <Badge tone="muted">
                <ShieldAlert className="h-3 w-3" /> Vakolat yo'q
              </Badge>
            )
          }
        />
        {user.supervision ? (
          <>
            <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { l: "Tashkilotlar", v: num(institutions.length) },
                { l: "Jami xodimlar", v: num(institutions.reduce((s, i) => s + i.employees, 0)) },
                { l: "Jami so'rovlar", v: num(institutions.reduce((s, i) => s + i.requestCount, 0)) },
                { l: "Faol muassasalar", v: num(institutions.filter((i) => i.status === "active").length) },
              ].map((x) => (
                <div key={x.l} className="rounded-[5px] border border-line bg-mist p-3">
                  <div className="label-xs">{x.l}</div>
                  <div className="num mt-1.5 text-[20px] font-semibold text-navy">{x.v}</div>
                </div>
              ))}
            </div>

            <div className="label-xs mb-2">Tashkilotlar ierarxiyasi</div>
            <ul className="space-y-1.5">
              {institutions
                .filter((i) => !i.parentId)
                .map((root) => (
                  <li key={root.id}>
                    <div className="flex flex-wrap items-center gap-2 rounded-[5px] border border-line px-3 py-2">
                      <Building2 className="h-4 w-4 text-navy" />
                      <span className="text-[13.5px] font-semibold text-ink">{root.name}</span>
                      <Badge tone="info">{KIND_LABEL[root.kind ?? "other"]}</Badge>
                      <span className="num ml-auto text-[12px] text-muted">{num(root.employees)} xodim</span>
                    </div>
                    {institutions.some((c) => c.parentId === root.id) && (
                      <ul className="mt-1 ml-5 space-y-1.5 border-l border-line pl-3">
                        {institutions
                          .filter((c) => c.parentId === root.id)
                          .map((child) => (
                            <li key={child.id}>
                              <div className="flex flex-wrap items-center gap-2 rounded-[5px] border border-line bg-mist px-3 py-1.5">
                                <span className="text-[13px] text-ink">{child.name}</span>
                                <Badge tone="muted">{KIND_LABEL[child.kind ?? "other"]}</Badge>
                                <span className="num ml-auto text-[12px] text-muted">{num(child.employees)} xodim</span>
                              </div>
                              {institutions.some((g) => g.parentId === child.id) && (
                                <ul className="mt-1 ml-5 space-y-1 border-l border-line pl-3">
                                  {institutions
                                    .filter((g) => g.parentId === child.id)
                                    .map((g) => (
                                      <li key={g.id} className="flex flex-wrap items-center gap-2 rounded-[4px] border border-line bg-white px-3 py-1.5">
                                        <span className="text-[12.5px] text-ink">{g.name}</span>
                                        <Badge tone="muted">{KIND_LABEL[g.kind ?? "other"]}</Badge>
                                      </li>
                                    ))}
                                </ul>
                              )}
                            </li>
                          ))}
                      </ul>
                    )}
                  </li>
                ))}
            </ul>
            <p className="mt-3 text-[12px] leading-relaxed text-muted">
              Ma'lumotlar muassasalar bo'yicha ajratilgan: bitta muassasa xodimi boshkasini ko'ra olmaydi. Agregat
              ko'rinishi faqat <span className="num">supervision</span> bayrog'i yoqilgan foydalanuvchida ochiladi va
              barcha ko'rinishlar audit jurnalida qayd etiladi.
            </p>
          </>
        ) : (
          <div className="rounded-[5px] border border-dashed border-line bg-mist px-4 py-8 text-center">
            <Users className="mx-auto mb-2 h-5 w-5 text-faint" />
            <p className="text-[13.5px] font-semibold text-ink">Agregat ko'rinishi yopiq</p>
            <p className="mx-auto mt-1 max-w-md text-[12.5px] leading-relaxed text-muted">
              Siz faqat o'z muassasangiz ma'lumotini ko'rasiz. Milliy agregatga kirish uchun platforma
              administratoridan <span className="num">supervision</span> vakolatini olish talab qilinadi.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
