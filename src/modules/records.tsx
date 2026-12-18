"use client";
import { useState } from "react";
import { downloadCsv, useStore } from "@/lib/store";
import { Badge, Btn, Card, Empty, Field, Input, PageHeader, SearchBox, Select, StatusBadge, Table, TD, TH, TR, Textarea, cn, Modal } from "@/components/ui";
import { IssueDocModal } from "./requests";
import { NOW, dateFmt, num, shortSum, type Asset, type MaintTask, type Req } from "@/lib/data";
import { FileDown, FileText, PackageCheck, Search, Timer, Wrench } from "lucide-react";

export function RecordsPage({ tab }: { tab?: string }) {
  return tab === "assets" ? <Assets /> : tab === "maintenance" ? <Maintenance /> : <Issues />;
}

function Issues() {
  const { d, inst, can, toast, role, user } = useStore();
  const [q, setQ] = useState("");
  const [doc, setDoc] = useState<Req | null>(null);
  const source = role === "employee" ? d.requests.filter((r) => r.employeeId === user.id) : d.requests;
  const rows = source.filter((r) => ["issued", "confirmed", "rejected"].includes(r.status));
  const value = rows.reduce(
    (s, r) => s + r.lines.reduce((t, l) => t + (l.issued ?? 0) * (d.items.find((i) => i.id === l.itemId)?.price ?? 0), 0),
    0
  );
  const filtered = rows.filter((r) => {
    const emp = d.employees.find((e) => e.id === r.employeeId);
    const s = q.toLowerCase();
    return !s || r.code.toLowerCase().includes(s) || (emp?.fio ?? "").toLowerCase().includes(s);
  });

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · hujjatlar`}
        title={role === "employee" ? "Berish tarixi" : "Berish yozuvlari"}
        desc={role === "employee" ? "O'zingiz olgan buyumlar va qabul tasdiqlari. Hujjatlar o'zgartirib bo'lmaydi." : "Barcha chiqarish hujjatlari: kim, nima va necha dona oldi. Hujjatlar o'zgartirib bo'lmaydi."}
        actions={
          <>
            <Badge tone="muted">{rows.length} ta hujjat</Badge>
            <Badge tone="ok">{shortSum(value)} so'm</Badge>
            {can("report.export") && (
              <Btn variant="outline" onClick={() => { downloadCsv("berish_yozuvlari.csv", [["So'rov", "Xodim", "Bo'lim", "Sana", "Holat", "Qiymat"], ...filtered.map((r) => [r.code, d.employees.find((e) => e.id === r.employeeId)?.fio ?? "", d.departments.find((x) => x.id === r.deptId)?.name ?? "", dateFmt(r.createdAt), r.status, String(r.lines.reduce((t, l) => t + (l.issued ?? l.qty) * (d.items.find((i) => i.id === l.itemId)?.price ?? 0), 0))])]); toast({ title: "CSV eksport qilindi", tone: "success" }); }}>
                <FileDown className="h-4 w-4" /> Eksport
              </Btn>
            )}
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={setQ} placeholder="Hujjat raqami yoki xodim…" className="min-w-[240px] flex-1" />
        <span className="text-[12.5px] text-muted">Jami qiymat: <b className="num text-ink">{num(value)}</b> so'm</span>
      </div>
      <Card flush>
        {filtered.length ? (
          <Table minWidth={820}>
            <thead>
              <tr>
                <TH>Hujjat</TH>
                <TH>Xodim</TH>
                <TH>Bo'lim</TH>
                <TH>Buyumlar</TH>
                <TH>Sana</TH>
                <TH>Qiymat</TH>
                <TH right>Amal</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const emp = d.employees.find((e) => e.id === r.employeeId);
                const v = r.lines.reduce((t, l) => t + (l.issued ?? l.qty) * (d.items.find((i) => i.id === l.itemId)?.price ?? 0), 0);
                return (
                  <TR key={r.id}>
                    <TD mono className="font-semibold text-navy500">{r.code}</TD>
                    <TD>{emp?.fio}</TD>
                    <TD className="text-muted">{d.departments.find((x) => x.id === r.deptId)?.name}</TD>
                    <TD className="text-muted">{r.lines.map((l) => `${l.issued ?? l.qty} × ${l.name}`).join(", ")}</TD>
                    <TD className="text-muted">{dateFmt(r.createdAt)}</TD>
                    <TD right mono className="font-semibold">{num(v)}</TD>
                    <TD right><Btn size="sm" variant="outline" onClick={() => setDoc(r)}><FileText className="h-3.5 w-3.5" /> Hujjat</Btn></TD>
                  </TR>
                );
              })}
            </tbody>
          </Table>
        ) : (
          <div className="p-5"><Empty title="Hujjat topilmadi" desc="Qidiruvni tozalang." /></div>
        )}
      </Card>
      <IssueDocModal req={doc} onClose={() => setDoc(null)} />
    </div>
  );
}

function Assets() {
  const { d, inst, can, transferAsset } = useStore();
  const [q, setQ] = useState("");
  const [cond, setCond] = useState("all");
  const [transfer, setTransfer] = useState<import("@/lib/data").Asset | null>(null);
  const [tf, setTf] = useState({ toUser: "", location: "", reason: "" });
  const rows = d.assets.filter((a) => {
    const s = q.toLowerCase();
    return (!s || a.name.toLowerCase().includes(s) || a.code.toLowerCase().includes(s) || a.assignee.toLowerCase().includes(s)) && (cond === "all" || a.condition === cond);
  });
  const tone = (c: string) => (c === "Yaxshi" ? "ok" : c === "O'rta" ? "warn" : "bad");
  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · aktivlar`}
        title="Aktivlar kuzatuvi"
        desc="Ustidan foydalanish uchun berilgan jihozlar: mas'ul shaxs, holat va topshirilgan sana."
        actions={<Badge tone="muted">{d.assets.length} ta aktiv</Badge>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={setQ} placeholder="Kod, jihoz yoki mas'ul…" className="min-w-[240px] flex-1" />
        <Select value={cond} onChange={(e) => setCond(e.target.value)} className="w-auto">
          <option value="all">Barcha holatlar</option>
          <option>Yaxshi</option>
          <option>O'rta</option>
          <option>Yomon</option>
        </Select>
      </div>
      <Card flush>
        {rows.length ? (
          <Table minWidth={760}>
            <thead>
              <tr>
                <TH>Inventar kodi</TH>
                <TH>Jihoz</TH>
                <TH>Mas'ul shaxs</TH>
                <TH>Bo'lim</TH>
                <TH>Topshirilgan</TH>
                <TH right>Holat</TH>
                <TH right>Amal</TH>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <TR key={a.id}>
                  <TD mono className="font-semibold text-navy500">{a.code}</TD>
                  <TD>{a.name}</TD>
                  <TD className="text-muted">{a.assignee}</TD>
                  <TD className="text-muted">{d.departments.find((x) => x.id === a.deptId)?.name}</TD>
                  <TD mono className="text-muted">{dateFmt(a.date)}</TD>
                  <TD right>
                    <div className="flex justify-end gap-1.5">
                      <Badge tone={tone(a.condition)}>{a.condition}</Badge>
                      <Badge tone={a.status === "faol" ? "ok" : a.status === "ta'mirda" ? "warn" : "muted"}>{a.status}</Badge>
                    </div>
                  </TD>
                  <TD right>
                    <Btn size="sm" variant="outline" onClick={() => setTransfer(a)}>
                      Ko'chirish
                    </Btn>
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
        ) : (
          <div className="p-5"><Empty title="Aktiv topilmadi" /></div>
        )}
      </Card>

      <Modal
        open={!!transfer}
        onClose={() => setTransfer(null)}
        title="Jihozni ko'chirish / qaytarish"
        sub={transfer ? `${transfer.code} — ${transfer.name}` : ""}
        footer={
          <>
            <Btn variant="outline" onClick={() => setTransfer(null)}>Bekor qilish</Btn>
            <Btn
              variant="primary"
              onClick={async () => {
                if (tf.reason.trim().length < 3) return;
                await transferAsset(transfer!.id, { action: tf.toUser === "Ombor (saqlanmoqda)" ? "return" : "transfer", ...tf });
                setTransfer(null);
                setTf({ toUser: "", location: "", reason: "" });
              }}
            >
              Saqlash
            </Btn>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Yangi mas'ul shaxs" hint="«Ombor (saqlanmoqda)» tanlansa — qaytarilgan hisoblanadi">
            <Select value={tf.toUser} onChange={(e) => setTf({ ...tf, toUser: e.target.value })}>
              <option value="">Tanlang…</option>
              {d.employees.map((e) => (
                <option key={e.id} value={e.fio}>{e.fio} — {e.position}</option>
              ))}
              <option value="Ombor (saqlanmoqda)">Ombor (saqlanmoqda)</option>
            </Select>
          </Field>
          <Field label="Yangi joy (bino/xona)">
            <Input value={tf.location} onChange={(e) => setTf({ ...tf, location: e.target.value })} placeholder="2-etaj, 14-xona" />
          </Field>
          <Field label="Sabab (majburiy)">
            <Input value={tf.reason} onChange={(e) => setTf({ ...tf, reason: e.target.value })} placeholder="Masalan: xodim o'zgartirildi" />
          </Field>
          <p className="rounded-[4px] border border-line bg-mist p-2.5 text-[12px] leading-relaxed text-muted">
            Ko'chirish yangi yozuv sifatida qayd etiladi — eski yozuv o'chirilmaydi.
          </p>
        </div>
      </Modal>
    </div>
  );
}

function Maintenance() {
  const { d, inst, toast } = useStore();
  const cols: { keys: string[]; label: string; tone: "warn" | "info" | "ok" }[] = [
    { keys: ["kutilmoqda"], label: "Kutilmoqda", tone: "warn" },
    { keys: ["jarayonda", "tekshiruvda"], label: "Jarayonda", tone: "info" },
    { keys: ["bajarildi", "bajarildi-tasdiqlangan"], label: "Bajarildi / tekshirilgan", tone: "ok" },
  ];
  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · texnik xizmat`}
        title="Texnik xizmat va ishlatishni tekshirish"
        desc="Jihozlar rejalashtirilgan ta'miri, muddatlari va mas'ullari. Muddat o'tgansi ogohlantirish yuboriladi."
        actions={<Badge tone="warn"><Timer className="h-3 w-3" /> {d.maintenance.filter((m) => m.status !== "bajarildi").length} ta ochiq</Badge>}
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {cols.map((c) => {
          const items = d.maintenance.filter((m) => c.keys.includes(m.status));
          const overdue = items.filter((m) => new Date(m.due) < NOW).length;
          return (
            <div key={c.label}>
              <div className="mb-3 flex items-center justify-between border-b border-line pb-2">
                <span className="label-xs">{c.label}</span>
                <Badge tone={c.tone}>{items.length} ta{overdue ? ` · ${overdelay(overdue)}` : ""}</Badge>
              </div>
              <ul className="space-y-2.5">
                {items.map((m) => (
                  <MaintCard key={m.id} m={m} />
                ))}
                {!items.length && <li className="rounded-[5px] border border-dashed border-line bg-mist px-3 py-6 text-center text-[12.5px] text-muted">Yo'q</li>}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const overdelay = (n: number) => `${n} ta muddati o'tgan`;


function MaintCard({ m }: { m: MaintTask }) {
  const { can, role, user, maintenanceAction, uploadFile, toast } = useStore();
  const userFio = user.fio;
  const [modal, setModal] = useState<null | "complete" | "verify">(null);
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [issued, setIssued] = useState<{ name: string; qty: number }[]>([]);
  const done = m.status === "bajarildi" || m.status === "bajarildi-tasdiqlangan";
  const overdue = !!m.due && new Date(m.due) < NOW && m.status !== "bajarildi-tasdiqlangan";

  const statusTone = m.status === "bajarildi-tasdiqlangan" ? "ok" : m.status === "bajarildi" ? "warn" : m.status === "jarayonda" ? "info" : "muted";
  const statusLabel =
    m.status === "bajarildi-tasdiqlangan" ? "Tekshirilgan" : m.status === "bajarildi" ? "Tekshiruv kutilmoqda" : m.status === "jarayonda" ? "Jarayonda" : "Kutilmoqda";

  return (
    <li className="rounded-[6px] border border-line bg-white p-3.5">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[13.5px] leading-snug font-semibold text-ink">{m.assetName}</span>
        <Badge tone={statusTone as any}>{statusLabel}</Badge>
      </div>
      <div className="mt-1 text-[12.5px] text-muted">{m.type}</div>
      <div className="mt-1 text-[12px] text-faint">
        {m.building} {m.room && `· ${m.room}`} · Mas'ul: {m.assigned}
      </div>

      {m.materials && m.materials.length > 0 && (
        <div className="mt-2">
          <span className="label-xs">Kerakli materiallar</span>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {m.materials.map((x) => (
              <span key={x.name} className="rounded-[3px] border border-line bg-mist px-1.5 py-0.5 text-[11.5px] text-muted">
                {x.name} × {x.qty}
              </span>
            ))}
          </div>
        </div>
      )}
      {m.materialsIssued && m.materialsIssued.length > 0 && (
        <div className="mt-1.5">
          <span className="label-xs">Chiqarilgan materiallar</span>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {m.materialsIssued.map((x) => (
              <span key={x.name} className="rounded-[3px] border border-ok/30 bg-okbg px-1.5 py-0.5 text-[11.5px] text-ok">
                {x.name} × {x.qty}
              </span>
            ))}
          </div>
        </div>
      )}
      {m.inspector && (
        <div className="mt-1.5 text-[11.5px] text-info">
          Mustaqil tekshiruvchi: <b>{m.inspector}</b>
        </div>
      )}

      <div className="mt-2.5 flex items-center justify-between text-[11.5px]">
        <span className={cn(overdue ? "font-semibold text-bad" : "text-faint")}>Muddat: {m.due ? dateFmt(m.due) : "—"}</span>
        {m.verifiedBy && <span className="font-semibold text-ok">Tekshirdi: {m.verifiedBy}</span>}
      </div>

      {m.photoFileId ? (
        <div className="mt-2 flex items-start gap-2 rounded-[4px] border border-line bg-mist p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/files/${m.photoFileId}`} alt="Ish surati" className="h-14 w-14 rounded border border-line object-cover" />
          <div className="text-[11.5px] leading-snug text-muted">
            <b className="text-warn">Surat o'zi o'rnatilganligining yakuniy dalili emas.</b>
            <br />
            Mustaqil tekshiruvchi tasdiqlaganidan so'ng holat «Tekshirilgan» bo'ladi.
          </div>
        </div>
      ) : (
        m.status === "bajarildi" && (
          <div className="mt-2 rounded-[4px] border border-warn/30 bg-warnbg p-2 text-[11.5px] text-warn">
            Mustaqil tekshiruv kutilmoqda — surat mavjud, lekin tasdiq yo'q.
          </div>
        )
      )}

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {m.status === "kutilmoqda" && can("request.approve") && (
          <Btn size="sm" variant="outline" onClick={() => maintenanceAction(m.id, { action: "start" })}>
            Boshlash
          </Btn>
        )}
        {(m.status === "jarayonda" || m.status === "tekshiruvda") && (
          <Btn size="sm" variant="primary" onClick={() => { setNote(""); setFile(null); setIssued((m.materialsRequired?.length ? m.materialsRequired : m.materials ?? []).map((x) => ({ ...x }))); setModal("complete"); }}>
            Ish bajarildi (tasdiqlash)
          </Btn>
        )}
        {(m.status === "bajarildi" || m.status === "tekshiruvda") && can("verify.independent") && (
          <Btn size="sm" variant="ok" onClick={() => { setNote(""); setModal("verify"); }}>
            Mustaqil tekshirish
          </Btn>
        )}
        {(role === "director" || role === "super") && m.status !== "bajarildi-tasdiqlangan" && (
          <Btn size="sm" variant="ghost" onClick={() => maintenanceAction(m.id, { action: "assign", inspector: userFio })}>
            {m.inspector ? "Qayta biriktirish" : "Tekshiruvchiga biriktirish"}
          </Btn>
        )}
      </div>

      <Modal
        open={modal === "complete"}
        onClose={() => setModal(null)}
        title="Ish bajarilganini tasdiqlash"
        sub="Texnik xodim tomonidan — surat/dokument yuklash shart"
        footer={
          <>
            <Btn variant="outline" onClick={() => setModal(null)}>Bekor qilish</Btn>
            <Btn
              variant="primary"
              disabled={busy}
              onClick={async () => {
                if (note.trim().length < 5) return toast({ title: "Izoh majburiy", desc: "Qanday ish bajarilgani yozing", tone: "danger" });
                if (!file) return toast({ title: "Surat/dokument majburiy", desc: "Ish davomini tasdiqlovchi fayl tanlang", tone: "danger" });
                setBusy(true);
                const up = await uploadFile(file);
                setBusy(false);
                if (!up) return;
                await maintenanceAction(m.id, { action: "complete", note, fileId: up.id, materialsIssued: issued });
                setModal(null);
              }}
            >
              Tasdiqlash
            </Btn>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Qanday ish bajarildi (majburiy)">
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Masalan: konditsioner filtri almashtirildi, sinov rejimi tekshirildi" />
          </Field>
          <div>
            <span className="label-xs mb-1.5 block">Chiqarilgan materiallar (keraklidan farq bo'lsa)</span>
            {(m.materialsRequired?.length ? m.materialsRequired : m.materials ?? []).map((x, idx) => (
              <div key={x.name} className="mb-1.5 flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{x.name}</span>
                <input
                  type="number"
                  min={0}
                  value={issued.find((y) => y.name === x.name)?.qty ?? x.qty}
                  onChange={(e) => {
                    const qty = Number(e.target.value);
                    setIssued((prev) => {
                      const rest = prev.filter((y) => y.name !== x.name);
                      return [...rest, { name: x.name, qty }];
                    });
                  }}
                  className="num w-20 rounded border border-line px-2 py-1 text-right text-[13px] focus:border-navy500 focus:outline-none"
                />
              </div>
            ))}
            {!((m.materialsRequired?.length ? m.materialsRequired : m.materials ?? []).length) && (
              <p className="text-[12px] text-muted">Materiallar ro'yxati ko'rsatilmagan — qo'lda qo'shing.</p>
            )}
          </div>

          <Field label="Surat yoki hujjat (JPG/PNG/WebP/PDF, ≤5 MB)">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full cursor-pointer rounded-[4px] border border-line bg-white px-3 py-2 text-[13px] file:mr-3 file:cursor-pointer file:rounded file:border-0 file:bg-mist file:px-2 file:py-1 file:text-[12px]"
            />
          </Field>
          <p className="rounded-[4px] border border-line bg-mist p-2.5 text-[12px] leading-relaxed text-muted">
            Fayl xavfsiz saqlanadi va faqat o'z muassasangiz foydalanuvchilari uchun ochiladi. Surat yakuniy dalil
            emas — mustaqil tekshiruvchi alohida tasdiqlaydi.
          </p>
        </div>
      </Modal>

      <Modal
        open={modal === "verify"}
        onClose={() => setModal(null)}
        title="Mustaqil tekshiruv"
        sub="Bajaruvchi va tekshiruvchi shaxs bir xil bo'lishi mumkin emas"
        footer={
          <>
            <Btn variant="outline" onClick={() => setModal(null)}>Bekor qilish</Btn>
            <Btn variant="danger" onClick={async () => { await maintenanceAction(m.id, { action: "verify", decision: "rejected", note: note || "Tekshiruvda rad etildi" }); setModal(null); }}>
              Rad etish
            </Btn>
            <Btn variant="ok" onClick={async () => { await maintenanceAction(m.id, { action: "verify", decision: "confirmed", note }); setModal(null); }}>
              Tasdiqlash
            </Btn>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Tekshiruv xulosasi (majburiy)">
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Nima tekshirildi, natija qanday…" />
          </Field>
          <p className="rounded-[4px] border border-warn/30 bg-warnbg p-2.5 text-[12px] leading-relaxed text-warn">
            Faqat surat asosida tasdiqlash taqiqlanadi: mustaqil tekshiruvchi joyida ko'rish yoki hujjatlar asosida
            qaror qabul qiladi va xulosasini yozadi.
          </p>
        </div>
      </Modal>
    </li>
  );
}
