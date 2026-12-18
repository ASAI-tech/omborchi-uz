"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  PackagePlus,
  Search,
  SlidersHorizontal,
  Warehouse,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { itemStatus, num, rel, shortSum, dateFmt, type Item } from "@/lib/data";
import { BarList } from "@/components/charts";
import {
  Badge,
  Btn,
  Card,
  CardHead,
  Drawer,
  Empty,
  Field,
  Input,
  Modal,
  PageHeader,
  Progress,
  SearchBox,
  Select,
  StatusBadge,
  Table,
  TD,
  TH,
  TR,
  cn,
} from "@/components/ui";

const STATUS_TEXT: Record<string, { tone: "ok" | "warn" | "bad" | "muted"; label: string }> = {
  ok: { tone: "ok", label: "Yetarli" },
  low: { tone: "warn", label: "Kam qolgan" },
  critical: { tone: "bad", label: "Juda kam" },
  out: { tone: "bad", label: "Tugagan" },
};

function limitFor(i: Item) {
  return i.unit === "dona" ? 10 : i.unit === "papka" ? 6 : 4;
}

export function InventoryPage() {
  const { d, role, inst, can, adjustStock, addItem, receiveStock, toast } = useStore();
  const [tab, setTab] = useState<"stock" | "in" | "out" | "low" | "forecast">("stock");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState<Item | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [recv, setRecv] = useState({ productId: d.items[0]?.id ?? "", qty: "10", reason: "" });
  const [recvOpen, setRecvOpen] = useState(false);
  const [adj, setAdj] = useState<{ item: Item; delta: string; note: string } | null>(null);
  const [form, setForm] = useState({ name: "", category: "Yozuv buyumlari", unit: "dona", stock: "0", min: "10", price: "0" });

  const categories = useMemo(() => Array.from(new Set(d.items.map((i) => i.category))), [d.items]);
  const stockValue = d.items.reduce((s, i) => s + i.stock * i.price, 0);
  const lowItems = d.items.filter((i) => i.stock < i.min);

  const filtered = d.items.filter((i) => {
    const s = q.toLowerCase();
    const okQ = !s || i.name.toLowerCase().includes(s) || i.sku.toLowerCase().includes(s);
    const okC = cat === "all" || i.category === cat;
    const okS = status === "all" || itemStatus(i) === status;
    return okQ && okC && okS;
  });

  const moves = (t: "in" | "out") => d.movements.filter((m) => m.type === t);

  if (role === "employee") {
    return (
      <div className="stagger mx-auto max-w-4xl">
        <PageHeader
          eyebrow={`${inst.short} · katalog`}
          title="Mavjud buyumlar"
          desc="Omborda hozir mavjud buyumlar. Keraklisini tanlab, so'rov yuboring — limitlar avtomatik tekshiriladi."
          actions={
            <Link href="/app/requests">
              <Btn variant="primary">So'rov yaratish</Btn>
            </Link>
          }
        />
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <SearchBox value={q} onChange={setQ} placeholder="Buyum nomi yoki SKU…" className="min-w-[240px] flex-1" />
          <Select value={cat} onChange={(e) => setCat(e.target.value)} className="w-auto">
            <option value="all">Barcha kategoriyalar</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </div>
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {filtered.map((i) => {
            const st = itemStatus(i);
            return (
              <li key={i.id} className="rounded-[6px] border border-line bg-white p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[13.5px] leading-snug font-semibold text-ink">{i.name}</div>
                    <div className="num mt-0.5 text-[11.5px] text-faint">
                      {i.sku} · {i.location}
                    </div>
                  </div>
                  <Badge tone={STATUS_TEXT[st].tone}>{STATUS_TEXT[st].label}</Badge>
                </div>
                <div className="mt-3 flex items-end justify-between gap-3">
                  <div>
                    <div className="label-xs">Mavjud</div>
                    <div className="num text-[18px] leading-none font-semibold text-navy">
                      {i.stock} <span className="text-[12px] font-normal text-faint">{i.unit}</span>
                    </div>
                  </div>
                  <Link href="/app/requests">
                    <Btn size="sm" variant="outline">
                      So'rovga qo'shish
                    </Btn>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
        {!filtered.length && <Empty title="Topilmadi" desc="Boshqa so'rov bilan qidiring." />}
      </div>
    );
  }

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · ombor`}
        title="Ombor inventari"
        desc="Joriy zaxira, kirish-chiqish harakatlari va minimal zaxira nazorati. Barcha o'zgarishlar audit jurnaliga yoziladi."
        actions={
          <>
            <Badge tone="muted">Zaxira qiymati: {shortSum(stockValue)} so'm</Badge>
            <>
              {can("stock.receive") && (
                <Btn variant="outline" onClick={() => { setRecv({ productId: d.items[0]?.id ?? "", qty: "10", reason: "" }); setRecvOpen(true); }}>
                  <ArrowDownToLine className="h-4 w-4" /> Kirish qabul qilish
                </Btn>
              )}
              {can("item.create") && (
                <Btn variant="primary" onClick={() => setAddOpen(true)}>
                  <PackagePlus className="h-4 w-4" /> Yangi buyum
                </Btn>
              )}
            </>
          </>
        }
      />

      {/* material band with generated storeroom photography */}
      <div className="relative mb-5 h-36 overflow-hidden rounded-lg sm:h-44">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/warehouse.jpg" alt="Ombor javoni" className="h-full w-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-navy/25" />
        <div className="absolute inset-0 flex flex-wrap items-center gap-x-8 gap-y-3 px-5 sm:px-7">
          {[
            { l: "Nomi", v: num(d.items.length) },
            { l: "Kam qolgan", v: num(lowItems.length) },
            { l: "Oyda chiqqan", v: num(d.items.reduce((s, i) => s + i.issuedMonth, 0)) },
            { l: "Ombor joyi", v: "A–C raf" },
          ].map((x) => (
            <div key={x.l}>
              <div className="label-xs text-navy200">{x.l}</div>
              <div className="num mt-1 text-[22px] leading-none font-semibold text-white sm:text-[26px]">{x.v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-0.5 rounded-[5px] border border-line bg-white p-0.5">
          {(
            [
              ["stock", "Zaxira", d.items.length],
              ["in", "Kirish", moves("in").length],
              ["out", "Chiqish", moves("out").length],
              ["low", "Kam qolgan", lowItems.length],
              ["forecast", "Prognoz", d.forecast?.shortages.length ?? 0],
            ] as const
          ).map(([k, label, count]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={cn(
                "cursor-pointer rounded-[3px] px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                tab === k ? "bg-navy text-white" : "text-muted hover:bg-line2 hover:text-ink"
              )}
            >
              {label} <span className={cn("num ml-1 text-[11px]", tab === k ? "text-navy200" : "text-faint")}>{count}</span>
            </button>
          ))}
        </div>
        <SearchBox value={q} onChange={setQ} placeholder="SKU yoki nom…" className="min-w-[200px] flex-1" />
        {tab === "stock" && (
          <>
            <Select value={cat} onChange={(e) => setCat(e.target.value)} className="w-auto">
              <option value="all">Kategoriya</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto">
              <option value="all">Holat</option>
              <option value="ok">Yetarli</option>
              <option value="low">Kam qolgan</option>
              <option value="critical">Juda kam</option>
              <option value="out">Tugagan</option>
            </Select>
          </>
        )}
      </div>

      {tab === "stock" && (
        <Card flush>
          {filtered.length ? (
            <Table minWidth={940}>
              <thead>
                <tr>
                  <TH>SKU</TH>
                  <TH>Buyum</TH>
                  <TH>Kategoriya</TH>
                  <TH>Zaxira</TH>
                  <TH>Min.</TH>
                  <TH right>Narx</TH>
                  <TH right>Qiymat</TH>
                  <TH>Joy</TH>
                  <TH right>Holat</TH>
                </tr>
              </thead>
              <tbody>
                {filtered.map((i) => {
                  const st = itemStatus(i);
                  return (
                    <TR key={i.id} onClick={() => setOpen(i)}>
                      <TD mono className="text-faint">
                        {i.sku}
                      </TD>
                      <TD className="font-medium">{i.name}</TD>
                      <TD className="text-muted">{i.category}</TD>
                      <TD>
                        <div className="flex items-center gap-2">
                          <span className="num w-10 font-semibold">{num(i.stock)}</span>
                          <div className="w-16">
                            <Progress
                              value={(i.stock / Math.max(i.min * 2, 1)) * 100}
                              tone={st === "ok" ? "ok" : st === "low" ? "warn" : "bad"}
                              height={5}
                            />
                          </div>
                        </div>
                      </TD>
                      <TD mono className="text-muted">
                        {i.min}
                      </TD>
                      <TD right mono className="text-muted">
                        {num(i.price)}
                      </TD>
                      <TD right mono className="font-semibold">
                        {shortSum(i.stock * i.price)}
                      </TD>
                      <TD mono className="text-faint">
                        {i.location}
                      </TD>
                      <TD right>
                        <Badge tone={STATUS_TEXT[st].tone}>{STATUS_TEXT[st].label}</Badge>
                      </TD>
                    </TR>
                  );
                })}
              </tbody>
            </Table>
          ) : (
            <div className="p-5">
              <Empty title="Buyum topilmadi" desc="Filtrlarni o'zgartiring yoki qidiruvni tozalang." icon={<Search className="h-4 w-4" />} />
            </div>
          )}
        </Card>
      )}

      {(tab === "in" || tab === "out") && (
        <Card flush>
          <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-5">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-ink">
                {tab === "in" ? "Kirish harakatlari" : "Chiqish harakatlari"}
              </h3>
              <p className="text-[12.5px] text-muted">
                {tab === "in" ? "Yetkazib beruvchi dan qabul qilingan buyumlar" : "Berish hujjatlari bo'yicha chiqishlar"}
              </p>
            </div>
            <Badge tone={tab === "in" ? "ok" : "info"}>
              {tab === "in" ? <ArrowDownToLine className="h-3 w-3" /> : <ArrowUpFromLine className="h-3 w-3" />}
              {moves(tab as "in" | "out").length} ta
            </Badge>
          </div>
          <Table minWidth={760}>
            <thead>
              <tr>
                <TH>Hujjat</TH>
                <TH>Buyum</TH>
                <TH right>Miqdor</TH>
                <TH>Sana</TH>
                <TH>Mas'ul</TH>
                <TH>Sabab</TH>
                {tab === "out" && <TH>Bo'lim</TH>}
              </tr>
            </thead>
            <tbody>
              {moves(tab as "in" | "out")
                .filter((m) => !q || m.itemName.toLowerCase().includes(q.toLowerCase()) || m.doc.toLowerCase().includes(q.toLowerCase()))
                .map((m) => {
                  const dept = d.departments.find((x) => x.id === m.deptId);
                  return (
                    <TR key={m.id}>
                      <TD mono className="font-semibold text-navy500">
                        {m.doc}
                      </TD>
                      <TD>{m.itemName}</TD>
                      <TD right mono className={cn("font-semibold", m.type === "in" ? "text-ok" : "text-ink")}>
                        {m.type === "in" ? "+" : "−"}
                        {m.qty}
                      </TD>
                      <TD className="text-muted">{dateFmt(m.date)}</TD>
                      <TD className="text-muted">{m.by}</TD>
                      <TD className="text-muted">{m.reason || "—"}</TD>
                      {tab === "out" && <TD className="text-muted">{dept?.name ?? "—"}</TD>}
                    </TR>
                  );
                })}
            </tbody>
          </Table>
        </Card>
      )}

      {tab === "low" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {lowItems.map((i) => {
            const st = itemStatus(i);
            return (
              <Card key={i.id} className={cn(st === "critical" && "border-bad/40")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[13.5px] leading-snug font-semibold text-ink">{i.name}</div>
                    <div className="num text-[11.5px] text-faint">{i.sku} · {i.location}</div>
                  </div>
                  <Badge tone={STATUS_TEXT[st].tone}>{STATUS_TEXT[st].label}</Badge>
                </div>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <div className="label-xs">Zaxira / min</div>
                    <div className="num text-[20px] leading-none font-semibold text-bad">
                      {i.stock} / {i.min}
                    </div>
                  </div>
                  <Btn size="sm" variant="outline" onClick={() => toast({ title: "Buyurtma yaratildi", desc: `${i.name} — yetkazib beruvchiga so'rov yuborildi`, tone: "success" })}>
                    Buyurtma berish
                  </Btn>
                </div>
                <div className="mt-3">
                  <Progress value={(i.stock / i.min) * 100} tone={st === "critical" ? "bad" : "warn"} />
                </div>
              </Card>
            );
          })}
          {!lowItems.length && (
            <div className="md:col-span-2 xl:col-span-3">
              <Empty title="Kam qolgan buyum yo'q" desc="Barcha buyumlar minimal zaxiradan yuqori." icon={<CheckCircle2 className="h-4 w-4" />} />
            </div>
          )}
        </div>
      )}

      {tab === "forecast" && <ForecastPanel />}

      {/* item detail */}
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open ? <h2 className="font-display text-[17px] font-semibold text-navy">{open.name}</h2> : null} sub={open ? `SKU ${open.sku} · ${open.category}` : null}
        footer={
          open && can("stock.adjust") ? (
            <>
              <Btn variant="outline" onClick={() => setOpen(null)}>Yopish</Btn>
              <Btn variant="primary" onClick={() => { setAdj({ item: open, delta: "-1", note: "" }); setOpen(null); }}>
                <SlidersHorizontal className="h-4 w-4" /> Zaxirani tuzatish
              </Btn>
            </>
          ) : null
        }
      >
        {open && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { l: "Joriy zaxira", v: `${open.stock} ${open.unit}` },
                { l: "Minimal", v: `${open.min} ${open.unit}` },
                { l: "Oyda berilgan", v: `${open.issuedMonth} ${open.unit}` },
                { l: "Birlik narxi", v: `${num(open.price)} so'm` },
                { l: "Zaxira qiymati", v: shortSum(open.stock * open.price) + " so'm" },
                { l: "Raf joyi", v: open.location },
              ].map((x) => (
                <div key={x.l} className="rounded-[5px] border border-line bg-mist p-3">
                  <div className="label-xs">{x.l}</div>
                  <div className="num mt-1 text-[15px] font-semibold text-ink">{x.v}</div>
                </div>
              ))}
            </div>
            <div>
              <h4 className="label-xs mb-2">Oxirgi harakatlar</h4>
              <ul className="space-y-1.5">
                {d.movements.filter((m) => m.itemId === open.id).slice(0, 6).map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 rounded-[4px] border border-line px-3 py-2 text-[12.5px]">
                    <span className="num font-semibold text-navy500">{m.doc}</span>
                    <span className="min-w-0 flex-1 truncate text-muted">{m.itemName}</span>
                    <span className={cn("num font-semibold", m.type === "in" ? "text-ok" : "text-bad")}>
                      {m.type === "in" ? "+" : "−"}
                      {m.qty}
                    </span>
                    <span className="num text-faint">{rel(m.date)}</span>
                  </li>
                ))}
                {!d.movements.some((m) => m.itemId === open.id) && <li className="text-[13px] text-muted">Harakat yo'q.</li>}
              </ul>
            </div>
            <div className="rounded-[5px] border border-warn/30 bg-warnbg p-3 text-[12.5px] leading-relaxed text-warn">
              <AlertTriangle className="mb-1 h-4 w-4" /> Minimal zaxira {open.min} {open.unit}. Chegaradan pastga tushsa tizim avtomatik
              ogohlantiradi va yetkazib berish buyurtmasi shakllantiriladi.
            </div>
          </div>
        )}
      </Drawer>

      {/* adjust stock */}
      <Modal
        open={!!adj}
        onClose={() => setAdj(null)}
        title="Zaxirani tuzatish"
        sub={adj ? `${adj.item.name} · joriy ${adj.item.stock} ${adj.item.unit}` : ""}
        footer={
          <>
            <Btn variant="outline" onClick={() => setAdj(null)}>Bekor qilish</Btn>
            <Btn
              variant="primary"
              onClick={() => {
                if (!adj) return;
                adjustStock(adj.item.id, Number(adj.delta) || 0, adj.note);
                setAdj(null);
              }}
            >
              Saqlash
            </Btn>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Farq (musbat — qabul, manfiy — yozib olish)" hint="Har bir tuzatish audit jurnaliga yoziladi.">
            <Input type="number" value={adj?.delta ?? ""} onChange={(e) => setAdj((p) => (p ? { ...p, delta: e.target.value } : p))} />
          </Field>
          <Field label="Izoh (majburiy)" hint="Inventarizatsiya bayonnomasi yoki sabab">
            <Input value={adj?.note ?? ""} onChange={(e) => setAdj((p) => (p ? { ...p, note: e.target.value } : p))} placeholder="Masalan: oylik inventarizatsiya, C-04 raf" />
          </Field>
        </div>
      </Modal>

      <Modal
        open={recvOpen}
        onClose={() => setRecvOpen(false)}
        title="Kirish — omborga qabul qilish"
        sub="Tranzaksiya ID, sabab va mas'ul shaxs bilan qayd etiladi"
        footer={
          <>
            <Btn variant="outline" onClick={() => setRecvOpen(false)}>Bekor qilish</Btn>
            <Btn
              variant="primary"
              onClick={async () => {
                const qty = Number(recv.qty);
                if (!recv.productId || !Number.isInteger(qty) || qty < 1) return toast({ title: "Miqdor noto'g'ri", tone: "danger" });
                if (recv.reason.trim().length < 3) return toast({ title: "Sabab majburiy", desc: "Yetkazib beruvchi yoki hujjat raqamini yozing", tone: "danger" });
                await receiveStock(recv.productId, qty, recv.reason);
                setRecvOpen(false);
              }}
            >
              Qabul qilish
            </Btn>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Mahsulot">
            <Select value={recv.productId} onChange={(e) => setRecv({ ...recv, productId: e.target.value })}>
              {d.items.map((i) => (
                <option key={i.id} value={i.id}>{i.name} — qolgan {i.stock} {i.unit}</option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Miqdor">
              <Input type="number" value={recv.qty} onChange={(e) => setRecv({ ...recv, qty: e.target.value })} />
            </Field>
            <Field label="Joriy zaxira">
              <Input value={String(d.items.find((i) => i.id === recv.productId)?.stock ?? 0)} disabled />
            </Field>
          </div>
          <Field label="Sabab / hujjat (majburiy)" hint="Masalan: KIR-2026-0341 — «Papir» MChJ dan 100 dona">
            <Input value={recv.reason} onChange={(e) => setRecv({ ...recv, reason: e.target.value })} placeholder="Yetkazib beruvchi yoki qabul hujjati" />
          </Field>
        </div>
      </Modal>

      {/* add item */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Yangi buyum qo'shish"
        sub="Ombor katalogiga qo'shiladi va xodimlarga ko'rinadi"
        footer={
          <>
            <Btn variant="outline" onClick={() => setAddOpen(false)}>Bekor qilish</Btn>
            <Btn
              variant="primary"
              onClick={() => {
                if (!form.name.trim()) return toast({ title: "Nom majburiy", tone: "danger" });
                addItem({
                  name: form.name,
                  category: form.category,
                  unit: form.unit,
                  stock: Number(form.stock) || 0,
                  min: Number(form.min) || 0,
                  price: Number(form.price) || 0,
                  kind: (form as any).kind ?? "consumable",
                });
                setForm({ name: "", category: "Yozuv buyumlari", unit: "dona", stock: "0", min: "10", price: "0" });
                setAddOpen(false);
              }}
            >
              Qo'shish
            </Btn>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Buyum nomi">
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Masalan: A4 qog'oz, 500 varaq" />
            </Field>
          </div>
          <Field label="Kategoriya">
            <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
          <Field label="O'lchov birligi">
            <Select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
              {["dona", "papka", "quti", "kitob", "to'plam"].map((u) => (
                <option key={u}>{u}</option>
              ))}
            </Select>
          </Field>
          <Field label="Boshlang'ich zaxira">
            <Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          </Field>
          <Field label="Minimal zaxira">
            <Input type="number" value={form.min} onChange={(e) => setForm({ ...form, min: e.target.value })} />
          </Field>
          <Field label="Turi">
            <Select value={(form as any).kind ?? "consumable"} onChange={(e) => setForm({ ...form, kind: e.target.value } as any)}>
              <option value="consumable">Xarjlanuvchi (consumable)</option>
              <option value="equipment">Jihoz (equipment)</option>
              <option value="maintenance">Ta'mir materiali</option>
            </Select>
          </Field>
          <Field label="Birlik narxi (so'm)">
            <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </Field>
        </div>
      </Modal>
    </div>
  );
}

export { limitFor };


function ForecastPanel() {
  const { d, inst } = useStore();
  const fc = d.forecast;
  if (!fc) {
    return (
      <Card>
        <Empty title="Prognoz hisoblanmoqda" desc="Tarixiy ma'lumot yetarli emas — ko'proq berish yozuvlari paydo bo'lgach prognoz shakllanadi." />
      </Card>
    );
  }
  const maxBar = Math.max(...fc.monthly.map((m) => m.actual ?? m.predicted ?? 0), 1);
  const nextMonth = fc.monthly.find((m) => m.actual === null);
  const reqCost = fc.requirements.reduce((s, r) => s + r.cost, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card tone="navy">
          <div className="label-xs text-navy200">Keyingi oy prognozi</div>
          <div className="num mt-2 text-[24px] leading-none font-semibold text-white">
            {num(nextMonth?.predicted ?? 0)}
          </div>
          <div className="mt-1.5 text-[11.5px] text-navy200">dona · joriy tendensiya asosida</div>
        </Card>
        <Card>
          <div className="label-xs">Model ishonchi</div>
          <div className="num mt-2 text-[24px] leading-none font-semibold text-ok">{fc.confidence}%</div>
          <div className="mt-1.5 text-[11.5px] text-muted">tarixiy qamrov bo'yicha</div>
        </Card>
        <Card tone={fc.shortages.length ? "warn" : "plain"}>
          <div className="label-xs">Kutilayotgan kamchilik</div>
          <div className="num mt-2 text-[24px] leading-none font-semibold text-warn">{fc.shortages.length}</div>
          <div className="mt-1.5 text-[11.5px] text-muted">45 kun ichida tugashi kutilayotgan</div>
        </Card>
        <Card>
          <div className="label-xs">Tavsiya etilgan xarid</div>
          <div className="num mt-2 text-[22px] leading-none font-semibold text-navy">{shortSum(reqCost)}</div>
          <div className="mt-1.5 text-[11.5px] text-muted">so'm · {fc.requirements.length} ta mahsulot</div>
        </Card>
      </div>

      <Card>
        <CardHead
          title="Oylik sarf: tarix va prognoz"
          sub={fc.method}
          right={<Badge tone="navy">9 oy (6 tarix + 3 prognoz)</Badge>}
        />
        <div className="flex items-end gap-1.5 sm:gap-2.5" style={{ height: 190 }}>
          {fc.monthly.map((m, i) => {
            const v = m.actual ?? m.predicted ?? 0;
            const h = Math.max(4, (v / maxBar) * 170);
            const isPred = m.actual === null;
            return (
              <div key={m.m + i} className="group flex min-w-0 flex-1 flex-col items-center gap-1.5">
                <span className="num text-[10.5px] text-faint">{num(v)}</span>
                <div
                  className={cn(
                    "w-full rounded-t-[3px] transition-all",
                    isPred ? "border border-dashed border-navy500 bg-infobg" : "bg-navy"
                  )}
                  style={{ height: h }}
                  title={`${m.m}: ${num(v)} dona${isPred ? " (prognoz)" : ""}`}
                />
                <span className={cn("text-[11px]", isPred ? "text-info" : "text-muted")}>{m.m}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-[11.5px] text-muted">
          <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm bg-navy" /> Tarixiy haqiqiy sarf</span>
          <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm border border-dashed border-navy500 bg-infobg" /> Prognoz (model)</span>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card flush>
          <div className="px-4 pt-4 pb-3 sm:px-5">
            <h3 className="font-display text-[15px] font-semibold text-ink">Kutilayotgan kamchiliklar</h3>
            <p className="text-[12.5px] text-muted">Zaxira / kunlik sarf — qolgan kunlar</p>
          </div>
          {fc.shortages.length ? (
            <Table minWidth={560}>
              <thead>
                <tr>
                  <TH>Mahsulot</TH>
                  <TH right>Zaxira</TH>
                  <TH right>Kunlik sarf</TH>
                  <TH right>Qolgan kun</TH>
                  <TH right>Tugash sanasi</TH>
                </tr>
              </thead>
              <tbody>
                {fc.shortages.map((x) => (
                  <TR key={x.itemId}>
                    <TD>{x.name}</TD>
                    <TD right mono>{x.stock}</TD>
                    <TD right mono className="text-muted">{x.perDay}</TD>
                    <TD right mono className={cn("font-semibold", (x.daysLeft ?? 99) <= 14 ? "text-bad" : "text-warn")}>
                      {x.daysLeft}
                    </TD>
                    <TD right mono className="text-muted">{x.eta ?? "—"}</TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          ) : (
            <div className="px-4 pb-5 sm:px-5">
              <Empty title="45 kun ichida kamchilik kutilmaydi" />
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHead title="Ko'p so'ralgan mahsulotlar" sub="Joriy oy chiqishlari bo'yicha" />
            <BarList data={fc.topItems.map((x) => ({ name: x.name, value: x.value, hint: `${x.qty} dona berilgan` }))} />
          </Card>

          <Card>
            <CardHead title="Sarfdagi o'ta o'sish" sub="So'nggi 30 kun × oldingi 30 kun" />
            {fc.spikes.length ? (
              <ul className="space-y-2">
                {fc.spikes.map((x) => (
                  <li key={x.name} className="flex items-center justify-between gap-3 rounded-[5px] border border-warn/30 bg-warnbg px-3 py-2">
                    <span className="min-w-0 truncate text-[13px] text-ink">{x.name}</span>
                    <span className="num shrink-0 text-[13px] font-semibold text-warn">+{x.change}%</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13px] text-muted">Aningcha o'sish qayd etilmadi.</p>
            )}
          </Card>
        </div>
      </div>

      <Card flush>
        <div className="px-4 pt-4 pb-3 sm:px-5">
          <h3 className="font-display text-[15px] font-semibold text-ink">Tavsiya etilgan xarid qo'llanmasi</h3>
          <p className="text-[12.5px] text-muted">30 kunlik prognoz + minimal zaxira − qolgan zaxira</p>
        </div>
        {fc.requirements.length ? (
          <Table minWidth={720}>
            <thead>
              <tr>
                <TH>Mahsulot</TH>
                <TH right>Tavsiya miqdori</TH>
                <TH right>Taxminiy xarj</TH>
                <TH>Asos</TH>
              </tr>
            </thead>
            <tbody>
              {fc.requirements.map((r) => (
                <TR key={r.name}>
                  <TD className="font-medium">{r.name}</TD>
                  <TD right mono className="font-semibold">{num(r.qty)}</TD>
                  <TD right mono>{num(r.cost)}</TD>
                  <TD className="text-muted">{r.reason}</TD>
                </TR>
              ))}
            </tbody>
          </Table>
        ) : (
          <div className="px-4 pb-5 sm:px-5">
            <Empty title="Qo'shimcha xarid talab qilinmaydi" desc="Barcha mahsulotlar prognoz bo'yicha yetarli." />
          </div>
        )}
      </Card>
    </div>
  );
}
