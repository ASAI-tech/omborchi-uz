"use client";
import { useEffect, useState } from "react";
import { EyeOff, Lock, Send, ShieldCheck, UserCheck, MessageSquareWarning, CheckCircle2, Clock } from "lucide-react";
import { useStore } from "@/lib/store";
import { Badge, Btn, Card, CardHead, Drawer, Empty, Field, PageHeader, SearchBox, Select, StatusBadge, Textarea, cn } from "@/components/ui";

type Row = {
  id: string;
  category: string;
  title: string;
  detail?: string;
  anonymous?: boolean;
  status: string;
  assignedTo?: string;
  resolution?: string;
  at: string;
};

const CATEGORY: Record<string, string> = {
  unfair: "Adolatsiz taqsimot",
  missing: "Inventar yo'qolishi",
  refusal: "Sababsiz rad etish",
  misuse: "Mulkdan noto'g'ri foydalanish",
  pressure: "Bosim yoki noqonuniy talab",
  other: "Boshqa",
};

const STATUS: Record<string, { label: string; tone: "ok" | "warn" | "bad" | "info" | "muted" }> = {
  new: { label: "Yangi", tone: "bad" },
  in_review: { label: "Ko'rib chiqilmoqda", tone: "warn" },
  resolved: { label: "Yechildi", tone: "ok" },
};

export function WhistleblowPage() {
  const { inst, role, user, api, toast } = useStore();
  const investigator = role === "super" || role === "director";

  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState<Row | null>(null);
  const [form, setForm] = useState({ category: "unfair", title: "", detail: "", anonymous: true });
  const [resolution, setResolution] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    const data = await api("/api/whistleblow");
    if (data) setRows(data.rows ?? []);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    api("/api/whistleblow").then((data) => {
      if (!active) return;
      if (data) setRows(data.rows ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inst.id, role]);

  const filtered = rows.filter(
    (r) =>
      (status === "all" || r.status === status) &&
      (!q || r.title.toLowerCase().includes(q.toLowerCase()) || (r.detail ?? "").toLowerCase().includes(q.toLowerCase()))
  );

  const submit = async () => {
    if (form.title.trim().length < 5 || form.detail.trim().length < 10) {
      toast({ title: "Ma'lumot yetarli emas", desc: "Sarlavha va tavsifni to'liq yozing", tone: "danger" });
      return;
    }
    setBusy(true);
    const data = await api("/api/whistleblow", form, "Murojaat yuborildi");
    setBusy(false);
    if (data) {
      setForm({ category: "unfair", title: "", detail: "", anonymous: true });
      await load();
    }
  };

  /* ----------------------------- xodim ko'rinishi ----------------------------- */
  if (!investigator) {
    return (
      <div className="stagger mx-auto max-w-4xl">
        <PageHeader
          eyebrow={`${inst.short} · maxfiy murojaatlar`}
          title="Xavfsiz xabar berish"
          desc="Adolatsiz taqsimot, yo'qolgan inventar, sababsiz rad etish, mulkdan noto'g'ri foydalanish yoki bosim haqida xabar bering."
          actions={
            <Badge tone="ok">
              <Lock className="h-3 w-3" /> Sir saqlanadi
            </Badge>
          }
        />

        <div className="mb-4 flex flex-wrap items-start gap-3 rounded-lg border border-ok/30 bg-okbg p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ok" />
          <div className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-ok">
            <b>Maxfiylik kafolati.</b> Anonim rejimda reportyor kaliti <b>shifrli</b> holda saqlanadi va
            tizimda ochiq f.I.Sh. sifatida ko'rsatilmaydi. Murojaatni ko'rish faqat vakolatli tergovchiga
            (direktor / super administrator) ochiladi. Boshqa rollar, shu jumladan ombor xodimi, murojaatni
            ko'ra olmaydi va reportyor kimligini aniqlay olmaydi.
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Card>
            <CardHead title="Yangi murojaat" sub="Yuborishdan oldin tekshirib chiqing" />
            <div className="space-y-3">
              <Field label="Mavzu">
                <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {Object.entries(CATEGORY).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Qisqa sarlavha">
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Masalan: bir bo'limga ko'proq berilmoqda"
                  className="w-full rounded-[4px] border border-line px-3 py-2 text-[13.5px] focus:border-navy500 focus:outline-none"
                />
              </Field>
              <Field label="Batafsil" hint="Qaysi so'rov/jihoz, qachon, nima gap bor">
                <Textarea value={form.detail} onChange={(e) => setForm({ ...form, detail: e.target.value })} placeholder="Voqeani izohlang…" />
              </Field>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-[5px] border border-line bg-mist p-3">
                <input
                  type="checkbox"
                  checked={form.anonymous}
                  onChange={(e) => setForm({ ...form, anonymous: e.target.checked })}
                  className="mt-0.5 h-4 w-4 accent-navy"
                />
                <span className="text-[12.5px] leading-snug">
                  <b className="text-ink">Anonim yuborsin</b>
                  <span className="block text-muted">
                    Reportyorligingiz shifrli kalitda saqlanadi va hech kimga oshkor qilinmaydi.
                  </span>
                </span>
              </label>

              <Btn variant="primary" size="lg" className="w-full" disabled={busy} onClick={submit}>
                <Send className="h-4 w-4" /> {busy ? "Yuborilmoqda…" : "Maxfiy murojaatni yuborish"}
              </Btn>
            </div>
          </Card>

          <Card>
            <CardHead title="Mening murojaatlarim" sub="Holat va xulosani kuzating" />
            {loading ? (
              <Empty title="Yuklanmoqda…" />
            ) : rows.length ? (
              <ul className="space-y-2.5">
                {rows.map((r) => (
                  <li key={r.id} className="rounded-[5px] border border-line p-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[13px] font-semibold text-ink">{r.title}</span>
                      <Badge tone={STATUS[r.status]?.tone ?? "muted"}>{STATUS[r.status]?.label ?? r.status}</Badge>
                    </div>
                    <div className="mt-1 text-[12px] text-muted">{CATEGORY[r.category] ?? r.category}</div>
                    {r.resolution && (
                      <div className="mt-2 rounded-[4px] border border-line bg-mist p-2 text-[12px] leading-snug text-ink">
                        <b className="text-ok">Xulosa: </b>
                        {r.resolution}
                      </div>
                    )}
                    <div className="num mt-1.5 text-[11px] text-faint">{new Date(r.at).toLocaleString("ru-RU")}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty title="Murojaatlar yo'q" desc="Yuborgan murojaatlaringiz shu yerda ko'rinadi." icon={<MessageSquareWarning className="h-4 w-4" />} />
            )}
          </Card>
        </div>
      </div>
    );
  }

  /* ----------------------------- tergovchi ko'rinishi ----------------------------- */
  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · vakolatli tergovchi`}
        title="Maxfiy murojaatlar (shifrli)"
        desc="Reportyor shaxsi ko'rsatilmaydi. Murojaatlar holatini yangilash, xulosa yozish va yopish — barcha amallar auditda avvalgi/yangi qiymat bilan qayd etiladi."
        actions={
          <Badge tone="info">
            <UserCheck className="h-3 w-3" /> {ROLE_TEXT[role] ?? role}
          </Badge>
        }
      />

      <div className="mb-4 flex flex-wrap items-start gap-3 rounded-lg border border-info/25 bg-infobg p-4">
        <EyeOff className="mt-0.5 h-5 w-5 shrink-0 text-info" />
        <div className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-info">
          <b>Reportyor konfidentsialligi.</b> Ushbu ro'yxatda reportyor f.I.Sh. va kaliti ko'rsatilmaydi —
          tizimda ular shifrli holda saqlanadi. Murojaat yuzasidan qaror qabul qilishdan oldin hujjatlarni
          mustaqil tekshiring; murojaat o'zi ayblov emas.
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={setQ} placeholder="Sarlavha yoki matn…" className="min-w-[240px] flex-1" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto">
          <option value="all">Barcha holatlar</option>
          <option value="new">Yangi</option>
          <option value="in_review">Ko'rib chiqilmoqda</option>
          <option value="resolved">Yechildi</option>
        </Select>
        <span className="text-[12.5px] text-muted">
          Jami: <b className="num text-ink">{rows.length}</b> · ochiq:{" "}
          <b className="num text-bad">{rows.filter((r) => r.status !== "resolved").length}</b>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((r) => (
          <button key={r.id} onClick={() => { setOpen(r); setResolution(r.resolution ?? ""); }} className="cursor-pointer rounded-[6px] border border-line bg-white p-4 text-left transition-colors hover:border-navy500">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[13.5px] leading-snug font-semibold text-ink">{r.title}</span>
              <Badge tone={STATUS[r.status]?.tone ?? "muted"}>{STATUS[r.status]?.label ?? r.status}</Badge>
            </div>
            <div className="mt-1.5 text-[12px] text-muted">{CATEGORY[r.category] ?? r.category}</div>
            <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-muted">{r.detail}</p>
            <div className="mt-2.5 flex items-center justify-between text-[11.5px] text-faint">
              <span className="num">{new Date(r.at).toLocaleDateString("ru-RU")}</span>
              <span className="flex items-center gap-1">
                {r.anonymous !== false && <Badge tone="muted">anonim</Badge>}
                {r.assignedTo && <span>{r.assignedTo}</span>}
              </span>
            </div>
          </button>
        ))}
        {!filtered.length && !loading && (
          <div className="md:col-span-2 xl:col-span-3">
            <Empty title="Murojaat topilmadi" desc="Filtrlarni o'zgartiring." icon={<MessageSquareWarning className="h-4 w-4" />} />
          </div>
        )}
      </div>

      <Drawer
        open={!!open}
        onClose={() => setOpen(null)}
        title={open && <h2 className="font-display text-[17px] font-semibold text-navy">{open.title}</h2>}
        sub={open && `${CATEGORY[open.category] ?? open.category} · ${new Date(open.at).toLocaleString("ru-RU")}`}
        footer={
          open && (
            <>
              <Btn variant="ghost" onClick={() => setOpen(null)}>
                Yopish
              </Btn>
              {open.status === "new" && (
                <Btn
                  variant="outline"
                  onClick={async () => {
                    const ok = await api(`/api/whistleblow/${open.id}`, { status: "in_review" }, "Ko'rib chiqish boshlandi");
                    if (ok) {
                      setOpen({ ...open, status: "in_review" });
                      await load();
                    }
                  }}
                >
                  <Clock className="h-4 w-4" /> Ko'rib chiqishga olish
                </Btn>
              )}
              {open.status !== "resolved" && (
                <Btn
                  variant="ok"
                  onClick={async () => {
                    if (resolution.trim().length < 10) {
                      toast({ title: "Xulosa majburiy", desc: "Nima qilindi — kamida 10 ta belgi", tone: "danger" });
                      return;
                    }
                    const ok = await api(`/api/whistleblow/${open.id}`, { status: "resolved", resolution }, "Yechildi");
                    if (ok) {
                      setOpen({ ...open, status: "resolved", resolution });
                      await load();
                    }
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" /> Yechish
                </Btn>
              )}
            </>
          )
        }
      >
        {open && (
          <div className="space-y-3.5">
            <div className="flex flex-wrap gap-2">
              <Badge tone={STATUS[open.status]?.tone ?? "muted"}>{STATUS[open.status]?.label ?? open.status}</Badge>
              <Badge tone="muted">{CATEGORY[open.category] ?? open.category}</Badge>
              <Badge tone="info">
                <Lock className="h-3 w-3" /> {open.anonymous !== false ? "Anonim" : "Ochiq ko'rsatilgan"}
              </Badge>
            </div>

            <div className="rounded-[5px] border border-line bg-mist p-3.5">
              <div className="label-xs mb-1.5">Murojaat matni</div>
              <p className="text-[13px] leading-relaxed text-ink">{open.detail}</p>
            </div>

            <div className="rounded-[5px] border border-line p-3.5 text-[12.5px] leading-relaxed text-muted">
              <b className="text-ink">Tavsiya: </b>
              Avval tegishli so'rovlar, berish hujjatlari va zaxira yozuvlarini ko'ring, keyin tushuntirish oling.
              Murojaat o'zi ayblov emas va hech kimni ayblash uchun asos emas.
            </div>

            <Field label="Xulosa (yechishda majburiy)">
              <Textarea value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder="Nima tekshirildi, nima qilindi…" />
            </Field>

            {open.resolution && (
              <div className="rounded-[5px] border border-ok/30 bg-okbg p-3.5 text-[12.5px] leading-relaxed text-ok">
                <b>Yopilgan xulosa: </b>
                {open.resolution}
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}

const ROLE_TEXT: Record<string, string> = {
  super: "Super administrator (milliy nazorat)",
  director: "Muassasa direktori (tergovchi)",
};
