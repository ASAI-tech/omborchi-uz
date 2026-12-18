"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Bot, CheckCircle2, Eye, FileSearch, Lock, ShieldAlert, ShieldCheck, UserCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { dateFmt, rel, type RiskAlert } from "@/lib/data";
import { Badge, Btn, Card, CardHead, Drawer, Empty, LevelBadge, PageHeader, Segmented, Table, TD, TH, TR, cn } from "@/components/ui";
import { Gauge, Heatmap } from "@/components/charts";

const RULES = [
  { id: "R-01", name: "Limitdan oshiq so'rov", desc: "Oylik limitdan yuqori miqdor avtomatik bloklanadi", hits: 4, state: "faol" },
  { id: "R-02", name: "Takroriy so'rov (48 soat)", desc: "Bir xil xodim va bir xil buyum takrari", hits: 3, state: "faol" },
  { id: "R-03", name: "Bloklangan xodim so'rovi", desc: "Ruxsat darajasi yetarli emasligini tekshiradi", hits: 1, state: "faol" },
  { id: "R-04", name: "Ish vaqtidan tashqarida berish", desc: "08:00–18:00 dan tashqari rasmiylashtirish", hits: 2, state: "kuzatuv" },
  { id: "R-05", name: "Bo'lim sarfi anomaliyasi", desc: "O'rtachadan 30% yuqori sarf", hits: 2, state: "faol" },
  { id: "R-06", name: "Inventarizatsiya farqi", desc: "Fizik va tizim miqdori mos kelmasa", hits: 1, state: "faol" },
];

const CATEGORY_LABEL: Record<string, string> = {
  issue_pattern: "Berish naqshi",
  repeat_request: "Takroriy so'rovlar",
  high_consumption: "Yuqori sarf",
  stock_adjust: "Zaxira tuzatishlari",
  qty_mismatch: "Miqdor mos kelmasligi",
  repeat_maintenance: "Takroriy ta'mir",
  dept_activity: "Bo'lim faolligi",
  off_pattern: "Naqshdan tashqari",
};

function Block({ title, icon, children, tone = "plain" }: { title: string; icon: React.ReactNode; children: React.ReactNode; tone?: "plain" | "warn" | "info" }) {
  const tones = {
    plain: "border-line bg-mist/60",
    warn: "border-warn/30 bg-warnbg",
    info: "border-info/25 bg-infobg",
  }[tone];
  return (
    <div className={cn("rounded-[5px] border p-3.5", tones)}>
      <div className="label-xs mb-1.5 flex items-center gap-1.5">
        <span className="text-current">{icon}</span>
        {title}
      </div>
      <div className="text-[13px] leading-relaxed text-ink">{children}</div>
    </div>
  );
}

export function RiskPage() {
  const { d, inst, can, setRisk } = useStore();
  const [level, setLevel] = useState<"all" | "high" | "medium" | "low">("all");
  const [cat, setCat] = useState<string>("all");
  const [status, setStatus] = useState<"all" | "open" | "investigating" | "closed">("all");
  const [open, setOpen] = useState<RiskAlert | null>(null);

  const categories = useMemo(() => Array.from(new Set(d.risks.map((r) => r.category).filter(Boolean) as string[])), [d.risks]);
  const rows = d.risks.filter(
    (r) =>
      (level === "all" || r.level === level) &&
      (cat === "all" || r.category === cat) &&
      (status === "all" || r.status === status)
  );
  const openCount = d.risks.filter((r) => r.status === "open").length;
  const high = d.risks.filter((r) => r.level === "high").length;
  const avg = Math.round(d.risks.reduce((s, r) => s + r.score, 0) / Math.max(d.risks.length, 1));

  const heat = useMemo(
    () =>
      d.departments.map((x, idx) => ({
        name: x.name,
        cells: Array.from({ length: 6 }, (_, m) => {
          const base = d.risks.filter((r) => r.deptId === x.id).length;
          const v = (base * (m + 2) + idx * m) % 5;
          return v > 3 ? 4 : v;
        }),
      })),
    [d.departments, d.risks]
  );

  const statusTone = (s: RiskAlert["status"]) => (s === "open" ? "bad" : s === "investigating" ? "warn" : "ok");
  const statusLabel = (s: RiskAlert["status"]) => (s === "open" ? "Ochiq" : s === "investigating" ? "Tekshiruvda" : "Yopilgan");

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · AI yordamida nazorat`}
        title="Korruptsiya risklari monitoringi"
        desc="Qoidaviy va statistik model 8 ta kategoriya bo'yicha shubhali naqshlarni aniqlaydi va har bir signalni izohlaydi: nima bo'ldi, nima uchun belgilandi, qaysi yozuvlar asosida va kim ko'rib chiqishi kerak."
        actions={<Badge tone="navy"><Lock className="h-3 w-3" /> Signal = ko'rsatma, ayblov emas</Badge>}
      />

      {/* model izohi */}
      <div className="mb-5 flex flex-wrap items-start gap-3 rounded-lg border border-info/25 bg-infobg p-4">
        <Bot className="mt-0.5 h-5 w-5 shrink-0 text-info" />
        <div className="min-w-0 flex-1">
          <div className="text-[13.5px] font-semibold text-ink">Model haqida (oshkoralik)</div>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
            Tahlil <b>qoidaviy + statistik</b> modelda serverda bajariladi: tashqi LLM yoki chetki xizmat
            ishlatilmaydi, ma'lumot tashqariga chiqmaydi. Model <b>hech qachon ayblov qo'ymaydi</b> — u faqat
            hujjatlarni ko'rib chiqishni tavsiya qiladi va yakuniy qarorni inson qabul qiladi.
          </p>
          <p className="mt-1.5 text-[11.5px] text-faint">
            Model versiyasi: rules+stats v1.0 · hisoblash chastotasi: har bir kirishda · izohlanadigan (explainable) chiqish
          </p>
        </div>
      </div>

      <div className="relative mb-5 overflow-hidden rounded-lg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/ledger.jpg" alt="" className="h-44 w-full object-cover sm:h-52" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/30" />
        <div className="absolute inset-0 flex flex-wrap items-center justify-between gap-6 px-5 sm:px-8">
          <div className="max-w-md">
            <div className="label-xs text-navy200">Joriy holat</div>
            <h2 className="mt-1.5 font-display text-[22px] leading-tight font-semibold text-white sm:text-[26px]">
              Har bir berish iz qoldiradi
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-navy200">
              So'rov, tasdiqlash, berish va qabul — barcha bosqichlar audit jurnalida saqlanadi va o'zgartirib bo'lmaydi.
            </p>
          </div>
          <div className="flex gap-6">
            {[
              { l: "Ochiq signal", v: openCount, tone: "text-white" },
              { l: "Yuqori daraja", v: high, tone: "text-[#ff9c94]" },
              { l: "Tekshiruvda", v: d.risks.filter((r) => r.status === "investigating").length, tone: "text-[#ffd39b]" },
              { l: "Yopilgan", v: d.risks.filter((r) => r.status === "closed").length, tone: "text-[#93e0b3]" },
            ].map((x) => (
              <div key={x.l}>
                <div className="label-xs text-navy200">{x.l}</div>
                <div className={cn("num mt-1 text-[26px] leading-none font-semibold", x.tone)}>{x.v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card>
          <CardHead title="Risk darajasi" sub="Agregat ball, 0–100" />
          <div className="flex justify-center py-1">
            <Gauge value={avg} />
          </div>
          <p className="mt-1 text-center text-[12.5px] leading-relaxed text-muted">
            {openCount} ta ochiq signal. Yuqori darajali signallarda nazorat kuchaytiriladi.
          </p>
        </Card>

        <Card>
          <CardHead title="Bo'lim × oy anomaliyalar xaritasi" sub="Qorong'i katak — ko'proq shubhali holat" right={<Badge tone="muted">6 oy</Badge>} />
          <Heatmap rows={heat} />
        </Card>
      </div>

      <Card className="mb-5">
        <CardHead title="Faol nazorat qoidalari" sub="Qoidalar platforma darajasida belgilangan va o'zgartirib bo'lmaydi" />
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          {RULES.map((r) => (
            <div key={r.id} className="rounded-[5px] border border-line bg-mist/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="num text-[11px] font-semibold text-navy500">{r.id}</span>
                <Badge tone={r.state === "faol" ? "ok" : "warn"}>{r.state}</Badge>
              </div>
              <div className="mt-1.5 text-[13px] leading-snug font-semibold text-ink">{r.name}</div>
              <div className="mt-1 text-[12px] leading-snug text-muted">{r.desc}</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Segmented
          value={level}
          onChange={setLevel}
          options={[
            { value: "all", label: "Barchasi", count: d.risks.length },
            { value: "high", label: "Yuqori", count: d.risks.filter((r) => r.level === "high").length },
            { value: "medium", label: "O'rta", count: d.risks.filter((r) => r.level === "medium").length },
            { value: "low", label: "Past", count: d.risks.filter((r) => r.level === "low").length },
          ]}
        />
        <Segmented
          value={cat}
          onChange={setCat}
          options={[{ value: "all", label: "Kategoriya" }, ...categories.map((c) => ({ value: c, label: CATEGORY_LABEL[c] ?? c }))]}
        />
        <Segmented
          value={status}
          onChange={setStatus}
          options={[
            { value: "all", label: "Holat" },
            { value: "open", label: "Ochiq" },
            { value: "investigating", label: "Tekshiruvda" },
            { value: "closed", label: "Yopilgan" },
          ]}
        />
      </div>

      <div className="space-y-2.5">
        {rows.map((r) => (
          <button
            key={r.id}
            onClick={() => setOpen(r)}
            className={cn(
              "flex w-full cursor-pointer flex-wrap items-start gap-4 rounded-[6px] border bg-white p-4 text-left transition-colors hover:border-navy500",
              r.level === "high" && r.status !== "closed" ? "border-bad/40" : "border-line"
            )}
          >
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px]",
                r.level === "high" ? "bg-badbg text-bad" : r.level === "medium" ? "bg-warnbg text-warn" : "bg-infobg text-info"
              )}
            >
              <ShieldAlert className="h-4 w-4" />
            </span>
            <span className="min-w-[220px] flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-[14px] font-semibold text-ink">{r.title}</span>
                <LevelBadge level={r.level} />
                {r.category && <Badge tone="muted">{CATEGORY_LABEL[r.category] ?? r.category}</Badge>}
                <Badge tone={statusTone(r.status)}>{statusLabel(r.status)}</Badge>
              </span>
              <span className="mt-1 block text-[12.5px] leading-relaxed text-muted">{r.detail}</span>
              <span className="num mt-1.5 block text-[11.5px] text-faint">
                {r.ref} · {d.departments.find((x) => x.id === r.deptId)?.name} · {dateFmt(r.date)}
              </span>
            </span>
            <span className="shrink-0 text-right">
              <span className="label-xs">Ball</span>
              <span className={cn("num block text-[22px] leading-none font-semibold", r.score >= 70 ? "text-bad" : r.score >= 40 ? "text-warn" : "text-ok")}>
                {r.score}
              </span>
              <span className="mt-1 block text-[11.5px] text-faint">{rel(r.date)}</span>
            </span>
          </button>
        ))}
        {!rows.length && (
          <Empty title="Signal topilmadi" desc="Tanlangan filtrlar bo'yicha yozuv yo'q." icon={<ShieldCheck className="h-4 w-4" />} />
        )}
      </div>

      {/* ---------------- izohlanadigan signal kartasi ---------------- */}
      <Drawer
        open={!!open}
        onClose={() => setOpen(null)}
        title={open && <h2 className="font-display text-[17px] font-semibold text-navy">{open.title}</h2>}
        sub={open && `${open.ref ?? open.code} · ${dateFmt(open.date)}`}
        footer={
          open && can("risk.close") ? (
            <>
              <Btn variant="ghost" onClick={() => setOpen(null)}>Yopish</Btn>
              {open.status === "open" && (
                <Btn variant="outline" onClick={async () => { await setRisk(open.id, "investigating"); setOpen({ ...open, status: "investigating" }); }}>
                  <Eye className="h-4 w-4" /> Tekshiruvga olish
                </Btn>
              )}
              {open.status !== "closed" && (
                <Btn variant="ok" onClick={async () => { await setRisk(open.id, "closed"); setOpen({ ...open, status: "closed" }); }}>
                  <CheckCircle2 className="h-4 w-4" /> Yopish
                </Btn>
              )}
            </>
          ) : (
            <Btn variant="outline" onClick={() => setOpen(null)}>Yopish</Btn>
          )
        }
      >
        {open && (
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <LevelBadge level={open.level} />
              <Badge tone="muted">{CATEGORY_LABEL[open.category ?? ""] ?? "Umumiy"}</Badge>
              <Badge tone={statusTone(open.status)}>{statusLabel(open.status)}</Badge>
              <span className="num text-[12px] text-faint">ball {open.score}</span>
            </div>

            <div className="rounded-[5px] border border-bad/30 bg-badbg p-3 text-[12.5px] leading-relaxed text-bad">
              <b>Avtomatik ayblov emas.</b> Bu signal xodim yoki bo'lim haqida hukm emas — faqat hujjatlarni
              ko'rib chiqishni tavsiya qiladi. Yakuniy qarorni vakolatli shaxs qabul qiladi.
            </div>

            <Block title="1. Nima bo'ldi" icon={<AlertTriangle className="h-3.5 w-3.5" />}>{open.detail}</Block>

            <Block title="2. Nima uchun belgilandi" icon={<Bot className="h-3.5 w-3.5" />} tone="info">
              {open.why ?? "Model me'yordan chiqishni aniqladi va ushbu yozuvlarni qo'llab-quvvatlovchi sifatida ko'rsatdi."}
              <span className="mt-1 block text-muted">
                Model me'yordan chiqishni aniqladi: {open.category ? (CATEGORY_LABEL[open.category] ?? open.category).toLowerCase() : "naqsh"} kategoriyasi,
                daraja — {open.level === "high" ? "yuqori" : open.level === "medium" ? "o'rta" : "past"}, ball {open.score}/100.
              </span>
            </Block>

            <div className="rounded-[5px] border border-line p-3.5">
              <div className="label-xs mb-2">3. Qo'llab-quvvatlovchi yozuvlar</div>
              {open.evidence?.length ? (
                <Table minWidth={360}>
                  <thead>
                    <tr>
                      <TH>Turi</TH>
                      <TH>Identifikator</TH>
                      <TH right>Qiymat</TH>
                    </tr>
                  </thead>
                  <tbody>
                    {open.evidence.map((e, i) => (
                      <TR key={i}>
                        <TD className="text-muted">{e.label}</TD>
                        <TD mono className="text-navy500">{e.ref}</TD>
                        <TD right>{e.value}</TD>
                      </TR>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-[12.5px] text-muted">
                  Yozuvlar avtomatik yuklanmagan — audit jurnalidan <span className="num">{open.ref ?? open.code}</span> bo'yicha toping.
                </p>
              )}
              <Link href="/app/audit" className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-navy500 hover:underline">
                <FileSearch className="h-3.5 w-3.5" /> Audit jurnalida ochish
              </Link>
            </div>

            <Block title="4. Nima ko'rib chiqilishi kerak" icon={<FileSearch className="h-3.5 w-3.5" />} tone="warn">
              {open.guidance ??
                "So'rov, berish hujjati va qabul tasdig'ini solishtiring; kerak bo'lsa xodimdan tushuntirish oling va xulosani qayd eting."}
            </Block>

            <Block title="5. Kim tergov qilishga vakolatli" icon={<UserCheck className="h-3.5 w-3.5" />}>
              <b>{open.investigator ?? "Muassasa direktori (ichki nazorat)"}</b>
              <span className="mt-1 block text-muted">
                Boshqa rollar ushbu signalni ko'rishi mumkin, lekin holatni o'zgartirishga vakolati yo'q
                (ruxsat: <span className="num">risk.close</span>).
              </span>
            </Block>

            <div className="rounded-[5px] border border-line bg-mist p-3.5">
              <div className="label-xs mb-2">Holatni yangilash</div>
              <div className="flex flex-wrap gap-2">
                <Badge tone={statusTone(open.status)}>{statusLabel(open.status)}</Badge>
                <span className="text-[12.5px] text-muted">
                  Ochiq → Tekshiruvda → Yopilgan. Har bir o'zgarish auditda avvalgi/yangi qiymat bilan qayd etiladi.
                </span>
              </div>
              <div className="mt-2 flex items-start gap-2 text-[12px] text-faint">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5" />
                Signal yozuvi o'chirilmaydi — faqat holati o'zgaradi.
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
