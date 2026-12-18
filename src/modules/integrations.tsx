"use client";
import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Cloud, Database, KeyRound, Link2, Plug, RefreshCw, Server, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { Badge, Btn, Card, CardHead, Empty, Field, Input, PageHeader, Select, Table, TD, TH, TR, cn } from "@/components/ui";

type Row = {
  id: string;
  system: string;
  kind: string;
  endpoint: string;
  authType: string;
  status: string;
  config: any;
  lastTest: string | null;
  lastResult: string | null;
};

const KIND_LABEL: Record<string, string> = {
  accounting: "Buxgalteriya",
  hr: "Xodimlar bazasi",
  auth: "Hukumat autentifikatsiyasi",
  edm: "Elektron hujjat",
  procurement: "Xaridlar",
  internal: "Platforma ichki API",
  other: "Boshqa",
};

const STATUS: Record<string, { label: string; tone: "ok" | "warn" | "bad" | "info" | "muted" }> = {
  ready: { label: "Tayyor", tone: "ok" },
  configured: { label: "Sozlangan", tone: "info" },
  not_configured: { label: "Sozlanmagan", tone: "muted" },
  external_required: { label: "Tashqi tizim talab qiladi", tone: "warn" },
  error: { label: "Xatolik", tone: "bad" },
};

const API_SURFACE = [
  { m: "GET", p: "/api/bootstrap", d: "Muassasa bo'yicha to'liq ma'lumot to'plami (sessiya talab qiladi)", auth: "Cookie sessiya" },
  { m: "POST", p: "/api/requests", d: "Yangi so'rov yaratish (qoidalar serverda tekshiriladi)", auth: "Cookie sessiya" },
  { m: "POST", p: "/api/requests/[id]", d: "Tasdiqlash / rad etish / berish / qabul amallari", auth: "Cookie sessiya + ruxsat" },
  { m: "POST", p: "/api/stock", d: "Kirish qabul qilish va inventarizatsiya tuzatish", auth: "Cookie sessiya + ruxsat" },
  { m: "GET", p: "/api/audit", d: "Audit jurnali (faqat o'qish, append-only)", auth: "Cookie sessiya" },
  { m: "POST", p: "/api/upload", d: "Xavfsiz fayl yuklash (tur/hajm/tenant tekshiruvi)", auth: "Cookie sessiya" },
  { m: "GET", p: "/api/health", d: "Tizim sog'lig'i va ko'rsatkichlari (monitoring uchun)", auth: "Ochiq (ichki tarmoq)" },
];

export function IntegrationsPage() {
  const { inst, api, toast, role } = useStore();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState<Row | null>(null);
  const [testing, setTesting] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const data = await api("/api/integrations");
    if (data) setRows(data.rows ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    api("/api/integrations").then((data) => {
      if (!active) return;
      if (data) setRows(data.rows ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inst.id]);

  const canEdit = role === "super" || role === "director";

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · integratsiya tayyorligi`}
        title="Integratsiya interfeyslari"
        desc="Hisob, HR, hukumat autentifikatsiyasi, elektron hujjat va xaridlar tizimlari uchun hujjatlashtirilgan API. Tashqi tizimlar faqat ruxsat berilgan, hujjatlashtirilgan integratsiyalar orqali ulanadi."
        actions={
          <Btn variant="outline" onClick={load}>
            <RefreshCw className="h-4 w-4" /> Yangilash
          </Btn>
        }
      />

      {/* holat haqida ogohlantirish — soxta ulanish yo'q */}
      <div className="mb-5 flex flex-wrap items-start gap-3 rounded-lg border border-warn/30 bg-warnbg p-4">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warn" />
        <div className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-warn">
          <b>Tashqi tizimlar hozircha ulanmagan.</b> Quyidagi integratsiyalar tashqi autentifikatsiya (API kaliti,
          sertifikat yoki OIDC) talab qiladi — ularning holati «Tashqi tizim talab qiladi» deb belgilangan.
          Platforma hech qanday tashqi hukumat tizimiga ruxsatsiz ulanmaydi va ulanishni soxta «muvaffaqiyatli»
          ko'rsatmaydi. Ichki API (`/api/health`) esa haqiqiy sinovdan o'tadi.
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {loading && !rows.length ? (
          <Card>
            <Empty title="Yuklanmoqda…" icon={<RefreshCw className="h-4 w-4" />} />
          </Card>
        ) : (
          rows.map((r) => (
            <Card key={r.id} className="flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[14px] leading-tight font-semibold text-ink">{r.system}</div>
                  <div className="mt-0.5 text-[12px] text-muted">{KIND_LABEL[r.kind] ?? r.kind}</div>
                </div>
                <Badge tone={STATUS[r.status]?.tone ?? "muted"}>{STATUS[r.status]?.label ?? r.status}</Badge>
              </div>

              <div className="mt-3 space-y-1.5 rounded-[5px] border border-line bg-mist p-3 text-[12px]">
                <div className="flex gap-2">
                  <span className="label-xs w-16 shrink-0">Endpoint</span>
                  <span className="num min-w-0 flex-1 break-all text-ink">{r.endpoint || "—"}</span>
                </div>
                <div className="flex gap-2">
                  <span className="label-xs w-16 shrink-0">Auth</span>
                  <span className="text-ink">{r.authType || "—"}</span>
                </div>
                <div className="flex gap-2">
                  <span className="label-xs w-16 shrink-0">Oxirgi sinov</span>
                  <span className="text-ink">
                    {r.lastTest ? new Date(r.lastTest).toLocaleString("ru-RU") : "o'tkazilmagan"}
                  </span>
                </div>
              </div>

              {r.lastResult && (
                <p className="mt-2 rounded-[4px] border border-line bg-white p-2.5 text-[12px] leading-snug text-muted">
                  {r.lastResult}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-2 pt-1">
                <Btn
                  size="sm"
                  variant="outline"
                  disabled={!canEdit || testing === r.id}
                  onClick={async () => {
                    setTesting(r.id);
                    const data = await api("/api/integrations", { action: "test", id: r.id });
                    setTesting(null);
                    if (data) await load();
                  }}
                >
                  <Plug className="h-3.5 w-3.5" /> {testing === r.id ? "Sinov…" : "Sinash"}
                </Btn>
                <Btn size="sm" variant="ghost" disabled={!canEdit} onClick={() => setEdit(r)}>
                  Tahrirlash
                </Btn>
              </div>
            </Card>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card flush>
          <div className="px-4 pt-4 pb-3 sm:px-5">
            <h3 className="font-display text-[15px] font-semibold text-ink">Platforma API sirti (v1)</h3>
            <p className="text-[12.5px] text-muted">
              Hujjatlashtirilgan interfeyslar. Barchasi sessiya autentifikatsiyasini talab qiladi; tashqi tizimlar
              uchun alohida API kaliti <span className="num">X-API-Key</span> bilan beriladi.
            </p>
          </div>
          <Table minWidth={760}>
            <thead>
              <tr>
                <TH>Metod</TH>
                <TH>Yo'l</TH>
                <TH>Izoh</TH>
                <TH>Autentifikatsiya</TH>
              </tr>
            </thead>
            <tbody>
              {API_SURFACE.map((a) => (
                <TR key={a.p}>
                  <TD>
                    <Badge tone={a.m === "GET" ? "info" : "navy"}>{a.m}</Badge>
                  </TD>
                  <TD mono className="text-navy500">{a.p}</TD>
                  <TD className="text-muted">{a.d}</TD>
                  <TD className="text-muted">{a.auth}</TD>
                </TR>
              ))}
            </tbody>
          </Table>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHead title="Arxitektura tayyorligi" sub="Milliy masshtab uchun" />
            <ul className="space-y-2.5 text-[12.5px]">
              {[
                { i: Database, t: "Baza optimizatsiyasi", d: "Issiq ustunlar bo'yicha indekslar (requests, stock_moves, audit, products)" },
                { i: Server, t: "Ko'p muassasali ajratish", d: "Har bir so'rov tenant bo'yicha cheklanadi, server darajasida tekshiriladi" },
                { i: ShieldCheck, t: "Nazorat va audit", d: "Append-only jurnal, kirishlar va amallar qayd etiladi" },
                { i: Cloud, t: "Zaxiralash (backup)", d: "Kunlik `pg_dump` + haftalik offsite nusxa (deploy skriptida)" },
                { i: KeyRound, t: "Xavfsizlik sinovlari", d: "OWASP ASVS bo'yicha: sessiya, ruxsat, kirish, yuklash tekshiruvlari" },
              ].map((x) => (
                <li key={x.t} className="flex items-start gap-2.5 rounded-[5px] border border-line p-2.5">
                  <x.i className="mt-0.5 h-4 w-4 shrink-0 text-navy" />
                  <div>
                    <div className="font-semibold text-ink">{x.t}</div>
                    <div className="text-muted">{x.d}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHead title="Tashqi xizmatlar — ochiq bandlar" sub="Ulanish uchun tashqi tomon hujjati kerak" />
            <ul className="space-y-1.5 text-[12.5px]">
              {[
                "ID.gov.uz OIDC — klient sertifikati kutilmoqda",
                "EDM — malakali elektron imzo provayderi",
                "Davlat xaridlari portali — API kaliti",
                "Buxgalteriya (1C) — tashchi API hujjati",
                "Tashqi LLM xizmati — ishlatilmaydi (ma'lumot chiqmaydi)",
              ].map((x) => (
                <li key={x} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warn" />
                  <span className="text-muted">{x}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {/* edit modal */}
      {edit && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-navy/45 p-0 sm:items-center sm:p-6" onClick={() => setEdit(null)}>
          <div className="pop w-full max-w-lg rounded-t-xl border border-line bg-white shadow-2xl sm:rounded-lg" onClick={(e) => e.stopPropagation()}>
            <div className="border-b border-line px-5 py-4">
              <h3 className="font-display text-[16px] font-semibold text-navy">Integratsiyani tahrirlash</h3>
              <p className="text-[12.5px] text-muted">{edit.system}</p>
            </div>
            <div className="space-y-3 px-5 py-4">
              <Field label="Endpoint (URL yoki ichki yo'l)">
                <Input value={edit.endpoint} onChange={(e) => setEdit({ ...edit, endpoint: e.target.value })} />
              </Field>
              <Field label="Autentifikatsiya turi">
                <Select value={edit.authType} onChange={(e) => setEdit({ ...edit, authType: e.target.value })}>
                  {["OAuth2 / mTLS", "API key (X-HR-Key)", "OIDC (authorization code)", "Sertifikat + imzo", "API key", "X-API-Key (platforma ichki)"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Holat">
                <Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
                  {Object.entries(STATUS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <p className="rounded-[4px] border border-line bg-mist p-2.5 text-[12px] leading-relaxed text-muted">
                O'zgarishlar audit jurnalida avvalgi/yangi qiymat bilan qayd etiladi. Kalitlar (API secret) shu
                formaga kiritilmaydi — ular server muhit o'zgaruvchisida saqlanadi.
              </p>
            </div>
            <div className="flex justify-end gap-2 border-t border-line bg-mist px-5 py-3">
              <Btn variant="outline" onClick={() => setEdit(null)}>
                Bekor qilish
              </Btn>
              <Btn
                variant="primary"
                onClick={async () => {
                  const ok = await api("/api/integrations", { action: "save", ...edit }, "Saqlandi");
                  if (ok) {
                    setEdit(null);
                    await load();
                  }
                }}
              >
                Saqlash
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
