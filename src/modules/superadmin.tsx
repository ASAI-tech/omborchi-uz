"use client";
import { useState } from "react";
import { Building2, CheckCircle2, Plus, ShieldCheck, UserCheck, Users } from "lucide-react";
import { useStore, ROLE_LABEL, PERMS } from "@/lib/store";
import { dateFmt, num } from "@/lib/data";
import { Badge, Btn, Card, CardHead, Empty, Field, Input, Modal, PageHeader, Progress, SearchBox, Select, Table, TD, TH, TR, cn } from "@/components/ui";

export function SuperPage({ tab }: { tab?: string }) {
  return tab === "admins" ? <Admins /> : <Institutions />;
}

function Institutions() {
  const { institutions, toggleInstitution, createInstitution, instId, setInstId } = useStore();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", region: "", inn: "" });

  const rows = institutions.filter((i) => !q || i.name.toLowerCase().includes(q.toLowerCase()) || i.inn.includes(q));

  return (
    <div className="stagger">
      <PageHeader
        eyebrow="Platforma · muassasalar"
        title="Muassasalar boshqaruvi"
        desc="Har bir muassasa uchun alohida izolyatsiyalangan muhit yaratiladi. To'xtatilgan muassasa foydalanuvchilari tizimga kira olmaydi."
        actions={
          <Btn variant="primary" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" /> Muassasa qo'shish
          </Btn>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "Jami muassasalar", v: num(institutions.length), tone: "navy" },
          { l: "Faol", v: num(institutions.filter((i) => i.status === "active").length), tone: "ok" },
          { l: "To'xtatilgan", v: num(institutions.filter((i) => i.status === "suspended").length), tone: "bad" },
          { l: "Jami xodimlar", v: num(institutions.reduce((s, i) => s + i.employees, 0)), tone: "plain" },
        ].map((x) => (
          <Card key={x.l} tone={x.tone === "navy" ? "navy" : "plain"} className={cn(x.tone === "ok" && "border-ok/30", x.tone === "bad" && "border-bad/30")}>
            <div className="label-xs">{x.l}</div>
            <div className={cn("num mt-2 text-[24px] leading-none font-semibold", x.tone === "navy" ? "text-white" : x.tone === "ok" ? "text-ok" : x.tone === "bad" ? "text-bad" : "text-navy")}>{x.v}</div>
          </Card>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={setQ} placeholder="Muassasa nomi yoki INN…" className="min-w-[260px] flex-1" />
        <span className="text-[12.5px] text-muted">Ma'lumotlar har bir muassasa uchun alohida saqlanadi.</span>
      </div>

      <Card flush>
        {rows.length ? (
          <Table minWidth={960}>
            <thead>
              <tr>
                <TH>Muassasa</TH>
                <TH>INN</TH>
                <TH>Hudud</TH>
                <TH>Administrator</TH>
                <TH right>Xodimlar</TH>
                <TH right>So'rovlar</TH>
                <TH>Holat</TH>
                <TH right>Amal</TH>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => (
                <TR key={i.id} active={i.id === instId}>
                  <TD>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] bg-navy text-[9.5px] font-bold text-white">{i.short.slice(0, 2)}</span>
                      <div className="min-w-0">
                        <button onClick={() => setInstId(i.id)} className="block max-w-[260px] truncate text-left text-[13.5px] font-medium text-ink hover:text-navy500 hover:underline">
                          {i.name}
                        </button>
                        <div className="num text-[11.5px] text-faint">Ro'yxatdan o'tgan: {dateFmt(i.since)}</div>
                      </div>
                    </div>
                  </TD>
                  <TD mono className="text-muted">{i.inn}</TD>
                  <TD className="text-muted">{i.region}</TD>
                  <TD>
                    <div className="text-[13px]">{i.admin}</div>
                    <div className="num text-[11.5px] text-faint">{i.adminPhone}</div>
                  </TD>
                  <TD right mono>{num(i.employees)}</TD>
                  <TD right mono>{num(i.requestCount)}</TD>
                  <TD><Badge tone={i.status === "active" ? "ok" : "bad"}>{i.status === "active" ? "Faol" : "To'xtatilgan"}</Badge></TD>
                  <TD right>
                    <div className="flex justify-end gap-1.5">
                      <Btn size="sm" variant="outline" onClick={() => setInstId(i.id)}>Ko'rish</Btn>
                      <Btn size="sm" variant={i.status === "active" ? "danger" : "ok"} onClick={() => toggleInstitution(i.id)}>
                        {i.status === "active" ? "To'xtatish" : "Faollashtirish"}
                      </Btn>
                    </div>
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
        ) : (
          <div className="p-5"><Empty title="Muassasa topilmadi" /></div>
        )}
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Ro'yxatdan o'tkazish tartibi" sub="Yangi muassasa uchun qadamlar" />
          <ol className="space-y-2.5">
            {[
              "Muassasa ma'lumotlari kiritiladi (nom, INN, hudud)",
              "Alohida ma'lumot muhiti yaratiladi",
              "Muassasa administratori yaratiladi",
              "Bo'limlar va xodimlar import qilinadi",
              "Ruxsatlar matritsasi tasdiqlanadi",
            ].map((s, idx) => (
              <li key={s} className="flex items-start gap-3 text-[13px]">
                <span className="num flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy text-[11px] font-semibold text-white">{idx + 1}</span>
                <span className="text-ink">{s}</span>
              </li>
            ))}
          </ol>
        </Card>
        <Card>
          <CardHead title="Platforma holati" sub="Umumiy ko'rsatkichlar" />
          <ul className="space-y-3">
            {[
              { l: "Ma'lumot bazasi", v: 100, t: "ishlayapti" },
              { l: "Hisobot servisi", v: 100, t: "ishlayapti" },
              { l: "Risk dvigateli", v: 96, t: "ishlayapti" },
              { l: "Eksport navbati", v: 72, t: "navbatda" },
            ].map((x) => (
              <li key={x.l}>
                <div className="mb-1 flex items-baseline justify-between text-[13px]">
                  <span className="text-ink">{x.l}</span>
                  <span className="num text-muted">{x.t}</span>
                </div>
                <Progress value={x.v} tone={x.v > 90 ? "ok" : "warn"} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Yangi muassasa ro'yxatdan o'tkazish"
        sub="Alohida izolyatsiyalangan muhit avtomatik yaratiladi"
        footer={
          <>
            <Btn variant="outline" onClick={() => setOpen(false)}>Bekor qilish</Btn>
            <Btn
              variant="primary"
              onClick={() => {
                if (!form.name.trim()) return;
                createInstitution(form);
                setForm({ name: "", region: "", inn: "" });
                setOpen(false);
              }}
            >
              Ro'yxatdan o'tkazish
            </Btn>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Muassasa nomi"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Masalan: Favqulodda vaziyatlar vazirligi" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="INN"><Input value={form.inn} onChange={(e) => setForm({ ...form, inn: e.target.value })} placeholder="300 000 000" /></Field>
            <Field label="Hudud"><Input value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} placeholder="Toshkent shahri" /></Field>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Admins() {
  const { institutions, toast, d } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ fio: "", phone: "+998 ", inst: institutions[0]?.id ?? "mv", role: "director" });

  const admins = institutions.map((i) => ({ fio: i.admin, phone: i.adminPhone, inst: i.name, instId: i.id, role: i.status === "active" ? "Muassasa administratori" : "Muassasa administratori", status: i.status }));

  return (
    <div className="stagger">
      <PageHeader
        eyebrow="Platforma · administratorlar"
        title="Administratorlarni boshqarish"
        desc="Muassasa administratorlarini yaratish, rollarni biriktirish va ruxsat darajalarini nazorat qilish."
        actions={
          <Btn variant="primary" onClick={() => setOpen(true)}>
            <UserCheck className="h-4 w-4" /> Administrator qo'shish
          </Btn>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "Administratorlar", v: num(admins.length), i: ShieldCheck },
          { l: "Faol muassasalar", v: num(institutions.filter((i) => i.status === "active").length), i: Building2 },
          { l: "Xodimlar (jami)", v: num(institutions.reduce((s, i) => s + i.employees, 0)), i: Users },
          { l: "Ruxsat qoidalari", v: num(PERMS.length), i: CheckCircle2 },
        ].map((x) => (
          <Card key={x.l} className="p-4">
            <div className="flex items-start justify-between">
              <span className="label-xs">{x.l}</span>
              <x.i className="h-4 w-4 text-faint" />
            </div>
            <div className="num mt-2 text-[24px] leading-none font-semibold text-navy">{x.v}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card flush>
          <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-ink">Administratorlar ro'yxati</h3>
              <p className="text-[12.5px] text-muted">Har bir muassasa uchun bitta asosiy administrator</p>
            </div>
          </div>
          <Table minWidth={720}>
            <thead>
              <tr>
                <TH>F.I.Sh.</TH>
                <TH>Telefon</TH>
                <TH>Muassasa</TH>
                <TH>Rol</TH>
                <TH right>Holat</TH>
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => (
                <TR key={a.instId}>
                  <TD className="font-medium">{a.fio}</TD>
                  <TD mono className="text-muted">{a.phone}</TD>
                  <TD className="text-muted">{a.inst}</TD>
                  <TD className="text-muted">{ROLE_LABEL.director}</TD>
                  <TD right><Badge tone={a.status === "active" ? "ok" : "bad"}>{a.status === "active" ? "Faol" : "Bloklangan"}</Badge></TD>
                </TR>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card>
          <CardHead title="Ruxsat darajalari" sub="Rolga qarab asosiy huquqlar" />
          <ul className="space-y-2.5">
            {PERMS.slice(0, 6).map((p) => (
              <li key={p.key} className="rounded-[5px] border border-line p-2.5">
                <div className="text-[13px] font-medium text-ink">{p.label}</div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {(Object.keys(ROLE_LABEL) as (keyof typeof ROLE_LABEL)[]).map((r) => (
                    <Badge key={r} tone={["super", "director", "manager"].includes(r) && (r === "super" || p.key !== "stock.adjust") ? "ok" : "muted"}>
                      {ROLE_LABEL[r].split(" ")[0]}
                    </Badge>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Administrator qo'shish"
        sub="Faqat super administrator bajaradi"
        footer={
          <>
            <Btn variant="outline" onClick={() => setOpen(false)}>Bekor qilish</Btn>
            <Btn
              variant="primary"
              onClick={() => {
                if (!form.fio.trim()) return toast({ title: "F.I.Sh. majburiy", tone: "danger" });
                toast({ title: "Administrator yaratildi", desc: `${form.fio} · tasdiqlash kodi yuborildi`, tone: "success" });
                setForm({ fio: "", phone: "+998 ", inst: institutions[0]?.id ?? "mv", role: "director" });
                setOpen(false);
              }}
            >
              Yaratish
            </Btn>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="F.I.Sh."><Input value={form.fio} onChange={(e) => setForm({ ...form, fio: e.target.value })} placeholder="Ergasheva Dilnoza" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Telefon"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Rol">
              <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="director">Muassasa direktori</option>
                <option value="manager">Ombor boshqaruvchisi</option>
              </Select>
            </Field>
          </div>
          <Field label="Muassasa">
            <Select value={form.inst} onChange={(e) => setForm({ ...form, inst: e.target.value })}>
              {institutions.map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </Select>
          </Field>
          <p className="rounded-[4px] border border-line bg-mist p-2.5 text-[12px] leading-relaxed text-muted">
            Yangi administrator faqat tanlangan muassasa ma'lumotlarini ko'ra oladi. Platforma bo'ylab ko'rish huquqi berilmaydi.
          </p>
        </div>
      </Modal>
    </div>
  );
}
