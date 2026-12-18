"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, FileDown, Lock, Search, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { downloadCsv, PERMS, ROLE_LABEL, useStore, type PermKey } from "@/lib/store";
import { dateTimeFmt, dateFmt, rel, type AuditEvent } from "@/lib/data";
import { Badge, Btn, Card, CardHead, Empty, Field, Input, PageHeader, SearchBox, Select, StatusBadge, Table, TD, TH, TR, Textarea, cn } from "@/components/ui";

/* ----------------------------- notifications ---------------------------- */

export function NotificationsPage() {
  const { d, role, inst, readNotif, readAll } = useStore();
  const [kind, setKind] = useState("all");
  const [onlyUnread, setOnlyUnread] = useState(false);

  const list = d.notifications.filter((n) => n.roles.includes(role) && (kind === "all" || n.kind === kind) && (!onlyUnread || !n.read));
  const unread = d.notifications.filter((n) => n.roles.includes(role) && !n.read).length;

  const kindMeta: Record<string, { label: string; tone: "info" | "bad" | "warn" | "muted" }> = {
    request: { label: "So'rov", tone: "info" },
    alert: { label: "Xavf", tone: "bad" },
    stock: { label: "Zaxira", tone: "warn" },
    system: { label: "Tizim", tone: "muted" },
  };

  return (
    <div className="stagger mx-auto max-w-4xl">
      <PageHeader
        eyebrow={`${inst.short} · xabarlar`}
        title="Bildirishnomalar"
        desc="So'rov holatlari, zaxira ogohlantirishlari va risk signallari shu yerda to'planadi."
        actions={
          <>
            <Badge tone={unread ? "bad" : "ok"}>{unread} ta o'qilmagan</Badge>
            <Btn variant="outline" onClick={readAll} disabled={!unread}>
              <CheckCheck className="h-4 w-4" /> Barchasini o'qilgan qilish
            </Btn>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Select value={kind} onChange={(e) => setKind(e.target.value)} className="w-auto">
          <option value="all">Barcha turlar</option>
          <option value="request">So'rov</option>
          <option value="alert">Xavf</option>
          <option value="stock">Zaxira</option>
          <option value="system">Tizim</option>
        </Select>
        <button
          onClick={() => setOnlyUnread((v) => !v)}
          className={cn("cursor-pointer rounded-[4px] border px-3 py-2 text-[13px] font-medium transition-colors", onlyUnread ? "border-navy bg-navy text-white" : "border-line bg-white text-muted hover:border-navy500")}
        >
          Faqat o'qilmagan
        </button>
      </div>

      <ul className="space-y-2.5">
        {list.map((n) => (
          <li
            key={n.id}
            onClick={() => readNotif(n.id)}
            className={cn("cursor-pointer rounded-[6px] border bg-white p-4 transition-colors hover:border-navy500", !n.read ? "border-navy/40 bg-infobg/40" : "border-line")}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={kindMeta[n.kind].tone}>{kindMeta[n.kind].label}</Badge>
                  <span className="text-[14px] font-semibold text-ink">{n.title}</span>
                  {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-bad" />}
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{n.body}</p>
              </div>
              <div className="num shrink-0 text-[11.5px] text-faint">{rel(n.at)}</div>
            </div>
          </li>
        ))}
      </ul>
      {!list.length && (
        <Empty title="Bildirishnoma yo'q" desc="Filtrlarni o'zgartiring yoki yangi so'rov yuboring." icon={<Bell className="h-4 w-4" />} />
      )}
    </div>
  );
}

/* -------------------------------- audit --------------------------------- */

export function AuditPage() {
  const { d, inst, can, toast } = useStore();
  const [level, setLevel] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<AuditEvent | null>(null);

  const rows = d.audit.filter((a) => {
    const s = q.toLowerCase();
    return (level === "all" || a.level === level) && (!s || a.action.toLowerCase().includes(s) || a.actor.toLowerCase().includes(s) || a.target.toLowerCase().includes(s));
  });

  const tone = (l: AuditEvent["level"]) => (l === "critical" ? "bad" : l === "warn" ? "warn" : "muted");
  const label = (l: AuditEvent["level"]) => (l === "critical" ? "Muhim" : l === "warn" ? "Ogohlantirish" : "Ma'lumot");

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · nazorat jurnali`}
        title="Audit jurnali"
        desc="Platformadagi barcha amaliyotlar qayd etiladi: kim, nima qildi, qachon va qaysi IP manzildan. Yozuvlar o'zgartirib bo'lmaydi."
        actions={
          can("report.export") ? (
            <Btn variant="outline" onClick={() => { downloadCsv("audit_jurnali.csv", [["Vaqt", "Kim", "Rol", "Amal", "Obyekt", "IP", "Daraja"], ...rows.map((a) => [dateTimeFmt(a.at), a.actor, ROLE_LABEL[a.role], a.action, a.target, a.ip, a.level])]); toast({ title: "Audit eksport qilindi", tone: "success" }); }}>
              <FileDown className="h-4 w-4" /> Eksport
            </Btn>
          ) : null
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "Jami yozuvlar", v: d.audit.length, tone: "muted" },
          { l: "Ma'lumot", v: d.audit.filter((a) => a.level === "info").length, tone: "ok" },
          { l: "Ogohlantirish", v: d.audit.filter((a) => a.level === "warn").length, tone: "warn" },
          { l: "Muhim", v: d.audit.filter((a) => a.level === "critical").length, tone: "bad" },
        ].map((x) => (
          <Card key={x.l} className="p-3.5">
            <div className="label-xs">{x.l}</div>
            <div className={cn("num mt-1.5 text-[22px] leading-none font-semibold", x.tone === "ok" ? "text-ok" : x.tone === "warn" ? "text-warn" : x.tone === "bad" ? "text-bad" : "text-navy")}>{x.v}</div>
          </Card>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Select value={level} onChange={(e) => setLevel(e.target.value)} className="w-auto">
          <option value="all">Barcha darajalar</option>
          <option value="info">Ma'lumot</option>
          <option value="warn">Ogohlantirish</option>
          <option value="critical">Muhim</option>
        </Select>
        <SearchBox value={q} onChange={setQ} placeholder="Amal, obyekt yoki kim…" className="min-w-[240px] flex-1" />
      </div>

      <Card flush>
        {rows.length ? (
          <Table minWidth={880}>
            <thead>
              <tr>
                <TH>Vaqt</TH>
                <TH>Kim</TH>
                <TH>Rol</TH>
                <TH>Amal</TH>
                <TH>Obyekt</TH>
                <TH>IP</TH>
                <TH right>Daraja</TH>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <TR key={a.id} onClick={() => setOpen(a)}>
                  <TD mono className="text-muted">{dateTimeFmt(a.at)}</TD>
                  <TD className="font-medium">{a.actor}</TD>
                  <TD className="text-muted">{ROLE_LABEL[a.role]}</TD>
                  <TD>{a.action}</TD>
                  <TD mono className="text-navy500">{a.target}</TD>
                  <TD mono className="text-faint">{a.ip}</TD>
                  <TD right><Badge tone={tone(a.level)}>{label(a.level)}</Badge></TD>
                </TR>
              ))}
            </tbody>
          </Table>
        ) : (
          <div className="p-5"><Empty title="Yozuv topilmadi" desc="Filtrlarni o'zgartiring." icon={<Search className="h-4 w-4" />} /></div>
        )}
      </Card>

      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-navy/40 p-0 sm:items-center sm:p-6" onClick={() => setOpen(null)}>
          <div className="pop w-full max-w-md rounded-t-xl border border-line bg-white p-5 shadow-2xl sm:rounded-lg" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <h3 className="font-display text-[16px] font-semibold text-navy">Audit yozuvi</h3>
              <button onClick={() => setOpen(null)} className="cursor-pointer text-faint hover:text-ink">✕</button>
            </div>
            <div className="space-y-2 text-[13px]">
              {[
                ["Vaqt", dateTimeFmt(open.at)],
                ["Kim", `${open.actor} · ${ROLE_LABEL[open.role]}`],
                ["Amal", open.action],
                ["Obyekt", open.target],
                ["IP manzil", open.ip],
                ["Daraja", label(open.level)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line2 py-2">
                  <span className="text-faint">{k}</span>
                  <span className="num text-right font-medium text-ink">{v}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 rounded-[4px] border border-line bg-mist p-2.5 text-[12px] leading-relaxed text-muted">
              Bu yozuv tizim tomonidan yaratilgan va o'zgartirib bo'lmaydi (WORM xotira).
            </p>
            <div className="mt-4 flex justify-end">
              <Btn variant="outline" onClick={() => setOpen(null)}>Yopish</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------- settings ------------------------------- */

function Switch({ on, onChange, disabled }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-40", on ? "bg-ok" : "bg-line")}
      aria-pressed={on}
    >
      <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", on ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}

export function SettingsPage() {
  const { inst, perms, togglePerm, can, role, toast, user, d, saveRules } = useStore();
  const [tab, setTab] = useState<"general" | "rules" | "perms" | "security" | "notify">("perms");
  const [rules, setRules] = useState<import("@/lib/data").ApprovalRule[]>([]);
  const [rulesLoaded, setRulesLoaded] = useState(false);
  const [sec, setSec] = useState({ twofa: true, ip: false, session: true, export: false });
  const [notify, setNotify] = useState({ request: true, stock: true, risk: true, email: false });

  const tabs = [
    { k: "general", l: "Umumiy" },
    { k: "rules", l: "Tasdiqlash qoidalari" },
    { k: "perms", l: "Ruxsatlar" },
    { k: "security", l: "Xavfsizlik" },
    { k: "notify", l: "Bildirishnomalar" },
  ] as const;

  const editable = can("settings.edit");

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · sozlamalar`}
        title="Sozlamalar va ruxsatlar"
        desc="Muassasa profili, rol ruxsatlari va xavfsizlik qoidalari. O'zgarishlar darhol barcha foydalanuvchilarga ta'sir qiladi."
        actions={<Badge tone={editable ? "ok" : "muted"}>{editable ? "Tahrirlash mumkin" : "Faqat ko'rish"}</Badge>}
      />

      <div className="mb-4 flex flex-wrap gap-0.5 border-b border-line">
        {tabs.map((t) => (
          <button
            key={t.k}
            onClick={() => {
              setTab(t.k);
              if (t.k === "rules" && !rulesLoaded) {
                setRules(d.rules ?? []);
                setRulesLoaded(true);
              }
            }}
            className={cn(
              "-mb-px cursor-pointer border-b-2 px-3.5 py-2.5 text-[13.5px] font-medium transition-colors",
              tab === t.k ? "border-navy text-navy" : "border-transparent text-muted hover:text-ink"
            )}
          >
            {t.l}
          </button>
        ))}
      </div>

      {tab === "general" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHead title="Muassasa profili" sub="Bu ma'lumotlar hisobotlarda ko'rsatiladi" />
            <div className="space-y-3">
              <Field label="Nomi"><Input defaultValue={inst.name} disabled={!editable} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="INN"><Input defaultValue={inst.inn} disabled={!editable} /></Field>
                <Field label="Ro'yxatdan o'tgan"><Input defaultValue={dateFmt(inst.since)} disabled /></Field>
              </div>
              <Field label="Manzil"><Input defaultValue={inst.region} disabled={!editable} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Xodimlar soni"><Input defaultValue={String(inst.employees)} disabled /></Field>
                <Field label="Holat"><Input defaultValue={inst.status === "active" ? "Faol" : "To'xtatilgan"} disabled /></Field>
              </div>
              {editable && <Btn variant="primary" onClick={() => toast({ title: "Saqlandi", desc: "Muassasa profili yangilandi", tone: "success" })}>Saqlash</Btn>}
            </div>
          </Card>

          <Card>
            <CardHead title="Ma'lumot izolyatsiyasi" sub="Har bir muassasa uchun ajratilgan muhit" />
            <ul className="space-y-2.5">
              {[
                { t: "Alohida ma'lumot bazasi konteksti", d: "So'rovlar muassasa ID bo'yicha filtrlanadi", ok: true },
                { t: "Xodimlar boshqa muassasani ko'rolmaydi", d: "Ruxsat so'rov darajasida tekshiriladi", ok: true },
                { t: "Super admin yozuvlari alohida qayd etiladi", d: "Har bir kirish audit jurnalida", ok: true },
                { t: "Export faqat o'z muassasasi bo'yicha", d: "CSV fayllar muassasa kodi bilan saqlanadi", ok: true },
              ].map((x) => (
                <li key={x.t} className="flex items-start gap-2.5 rounded-[5px] border border-line p-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
                  <div>
                    <div className="text-[13px] font-semibold text-ink">{x.t}</div>
                    <div className="text-[12px] text-muted">{x.d}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {tab === "rules" && (
        <div className="space-y-4">
          <Card flush>
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-3 sm:px-5">
              <div>
                <h3 className="font-display text-[15px] font-semibold text-ink">Avtomatik tasdiqlash qoidalari</h3>
                <p className="text-[12.5px] text-muted">
                  Limit doirasidagi so'rovlar avtomatik tasdiqlanadi, qimmat jihoz va limitdan oshiq so'rovlar
                  qo'lda ko'rib chiqiladi. O'zgarishlar auditda avvalgi/yangi qiymat bilan saqlanadi.
                </p>
              </div>
              <Badge tone="info">{rules.length} ta qoida</Badge>
            </div>
            <Table minWidth={860}>
              <thead>
                <tr>
                  <TH>Kod</TH>
                  <TH>Nomi</TH>
                  <TH>Turi</TH>
                  <TH right>Max. miqdor</TH>
                  <TH right>Max. summa</TH>
                  <TH>Avto-tasdiq</TH>
                  <TH>Director tasdigi</TH>
                  <TH>Faol</TH>
                </tr>
              </thead>
              <tbody>
                {rules.map((r, idx) => (
                  <TR key={r.id}>
                    <TD mono className="font-semibold text-navy500">{r.code}</TD>
                    <TD>{r.name}</TD>
                    <TD className="text-muted">
                      {r.kind === "consumable" ? "Xarjlanuvchi" : r.kind === "equipment" ? "Jihoz" : "Ta'mir materiali"}
                    </TD>
                    <TD right>
                      <input
                        type="number"
                        value={r.maxQty}
                        disabled={!editable}
                        onChange={(e) => setRules(rules.map((x, i) => (i === idx ? { ...x, maxQty: Number(e.target.value) } : x)))}
                        className="num w-20 rounded border border-line px-2 py-1 text-right text-[13px] focus:border-navy500 focus:outline-none disabled:bg-mist"
                      />
                    </TD>
                    <TD right>
                      <input
                        type="number"
                        value={r.maxAmount}
                        disabled={!editable}
                        onChange={(e) => setRules(rules.map((x, i) => (i === idx ? { ...x, maxAmount: Number(e.target.value) } : x)))}
                        className="num w-28 rounded border border-line px-2 py-1 text-right text-[13px] focus:border-navy500 focus:outline-none disabled:bg-mist"
                      />
                    </TD>
                    <TD>
                      <button
                        disabled={!editable}
                        onClick={() => setRules(rules.map((x, i) => (i === idx ? { ...x, autoApprove: !x.autoApprove } : x)))}
                        className={cn("cursor-pointer rounded-[3px] border px-2 py-1 text-[11.5px] font-semibold disabled:opacity-50", r.autoApprove ? "border-ok bg-okbg text-ok" : "border-line bg-mist text-muted")}
                      >
                        {r.autoApprove ? "Ha" : "Yo'q"}
                      </button>
                    </TD>
                    <TD>
                      <button
                        disabled={!editable}
                        onClick={() => setRules(rules.map((x, i) => (i === idx ? { ...x, requiresSupervisor: !x.requiresSupervisor } : x)))}
                        className={cn("cursor-pointer rounded-[3px] border px-2 py-1 text-[11.5px] font-semibold disabled:opacity-50", r.requiresSupervisor ? "border-warn bg-warnbg text-warn" : "border-line bg-mist text-muted")}
                      >
                        {r.requiresSupervisor ? "Ha" : "Yo'q"}
                      </button>
                    </TD>
                    <TD>
                      <button
                        disabled={!editable}
                        onClick={() => setRules(rules.map((x, i) => (i === idx ? { ...x, active: !x.active } : x)))}
                        className={cn("cursor-pointer rounded-[3px] border px-2 py-1 text-[11.5px] font-semibold disabled:opacity-50", r.active ? "border-ok bg-okbg text-ok" : "border-line bg-mist text-muted")}
                      >
                        {r.active ? "Faol" : "O'chiq"}
                      </button>
                    </TD>
                  </TR>
                ))}
              </tbody>
            </Table>
            <div className="flex items-center justify-between gap-3 border-t border-line bg-mist px-4 py-3 sm:px-5">
              <p className="text-[12px] text-muted">
                Qoida buzilganda so'rov avtomatik rad etilmaydi — u «Tekshiruvda» holatiga tushadi va inson ko'rib
                chiqadi.
              </p>
              <Btn variant="primary" disabled={!editable || !rulesLoaded} onClick={() => saveRules(rules.map((r) => ({ id: r.id, maxQty: r.maxQty, maxAmount: r.maxAmount, autoApprove: r.autoApprove, requiresSupervisor: r.requiresSupervisor, active: r.active })))}>
                Saqlash
              </Btn>
            </div>
          </Card>
        </div>
      )}

      {tab === "perms" && (
        <Card flush>
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 pb-3 sm:px-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-ink">Ruxsatlar matritsasi</h3>
              <p className="text-[12.5px] text-muted">Har bir amal uchun rollar bo'yicha huquq. O'zgarishlar saqlashni talab qilmaydi.</p>
            </div>
            <Badge tone={editable ? "info" : "muted"}>{editable ? "Tahrirlash mumkin" : `${ROLE_LABEL[role]} — faqat ko'rish`}</Badge>
          </div>
          <Table minWidth={760}>
            <thead>
              <tr>
                <TH>Amal</TH>
                {(Object.keys(ROLE_LABEL) as (keyof typeof ROLE_LABEL)[]).map((r) => (
                  <TH key={r} className={cn(r === role && "bg-infobg/70 text-navy")}>{ROLE_LABEL[r]}</TH>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMS.map((p) => (
                <TR key={p.key}>
                  <TD>
                    <div className="text-[13px] font-medium text-ink">{p.label}</div>
                    <div className="text-[11.5px] text-faint">{p.desc}</div>
                  </TD>
                  {(Object.keys(ROLE_LABEL) as (keyof typeof ROLE_LABEL)[]).map((r) => (
                    <TD key={r} className={cn(r === role && "bg-infobg/40")}>
                      <Switch on={perms[p.key as PermKey][r]} disabled={!editable} onChange={() => togglePerm(p.key as PermKey, r)} />
                    </TD>
                  ))}
                </TR>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      {tab === "security" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHead title="Xavfsizlik qoidalari" sub="Platforma darajasidagi himoya" />
            <ul className="divide-y divide-line2">
              {[
                { k: "twofa", t: "Ikki bosqichli tasdiqlash", d: "Barcha administratorlar uchun majburiy" },
                { k: "session", t: "Sessiya muddati (30 daqiqa)", d: "Faoliyatsizlikda avtomatik chiqish" },
                { k: "ip", t: "IP manzil chegaralash", d: "Faqat tashkilot tarmog'idan kirish" },
                { k: "export", t: "Eksportga ruxsat", d: "CSV/PDF yuklab olishni taqiqlash" },
              ].map((x) => (
                <li key={x.k} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <div className="text-[13.5px] font-medium text-ink">{x.t}</div>
                    <div className="text-[12px] text-muted">{x.d}</div>
                  </div>
                  <Switch on={sec[x.k as keyof typeof sec]} disabled={!editable} onChange={(v) => setSec({ ...sec, [x.k]: v })} />
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHead title="Joriy sessiya" sub="Kirish ma'lumotlari" />
            <div className="space-y-2 text-[13px]">
              {[
                ["Foydalanuvchi", user.fio],
                ["Rol", ROLE_LABEL[role]],
                ["Muassasa", inst.short],
                ["IP", "10.12.4.31"],
                ["Qurilma", "Chrome · macOS"],
                ["Oxirgi faollik", "hozirgina"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line2 py-2">
                  <span className="text-faint">{k}</span>
                  <span className="font-medium text-ink">{v}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-[5px] border border-line bg-mist p-3 text-[12.5px] leading-relaxed text-muted">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-navy" />
              Barcha kirishlar audit jurnalida qayd etiladi va sessiya ID bilan bog'lanadi.
            </div>
          </Card>
        </div>
      )}

      {tab === "notify" && (
        <Card>
          <CardHead title="Bildirishnoma sozlamalari" sub="Qaysi hodisada xabar yuborilsin" />
          <ul className="divide-y divide-line2">
            {[
              { k: "request", t: "So'rov holati o'zgarganda", d: "Tasdiqlash, tayyorlash, berish, qabul" },
              { k: "stock", t: "Minimal zaxira buzilganda", d: "Buyum minimal chegaradan pastga tushsa" },
              { k: "risk", t: "Risk signali aniqlanganda", d: "Limit buzilishi yoki anomaliya" },
              { k: "email", t: "Email orqali nusxa", d: "Kunlik hisobotni emailga yuborish" },
            ].map((x) => (
              <li key={x.k} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <div className="text-[13.5px] font-medium text-ink">{x.t}</div>
                  <div className="text-[12px] text-muted">{x.d}</div>
                </div>
                <Switch on={notify[x.k as keyof typeof notify]} onChange={(v) => setNotify({ ...notify, [x.k]: v })} />
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <Btn variant="primary" onClick={() => toast({ title: "Sozlamalar saqlandi", tone: "success" })}>Saqlash</Btn>
          </div>
        </Card>
      )}
    </div>
  );
}
