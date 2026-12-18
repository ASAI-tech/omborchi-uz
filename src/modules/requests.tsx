"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Minus,
  PackageCheck,
  Plus,
  Printer,
  Search,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { dateTimeFmt, estMinutes, itemStatus, num, rel, shortSum, STATUS_LABEL, type Req, type ReqLine } from "@/lib/data";
import {
  Avatar,
  Badge,
  Btn,
  Card,
  CardHead,
  CheckRow,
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
  Textarea,
  Timeline,
  cn,
} from "@/components/ui";
import { Logo } from "@/components/logo";
import { limitFor } from "./inventory";

/* --------------------------- printable document -------------------------- */

export function IssueDocModal({ req, docNo: docNoProp, onClose }: { req: Req | null; docNo?: string; onClose: () => void }) {
  const { d, inst, user } = useStore();
  if (!req) return null;
  const emp = d.employees.find((e) => e.id === req.employeeId);
  const dept = d.departments.find((x) => x.id === req.deptId);
  const docNo = docNoProp || req.history.find((h) => h.label.startsWith("Berildi"))?.label.replace("Berildi (", "").replace(")", "") || "CHQ-2026-0000";
  const total = req.lines.reduce((s, l) => s + (l.issued ?? 0) * (d.items.find((i) => i.id === l.itemId)?.price ?? 0), 0);

  return (
    <Modal
      open={!!req}
      onClose={onClose}
      title="Chiqarish varaqasi"
      sub={`${docNo} · ${dateTimeFmt(req.createdAt)}`}
      width="max-w-3xl"
      footer={
        <>
          <Btn variant="outline" onClick={onClose}>
            Yopish
          </Btn>
          <Btn variant="primary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Chop etish / PDF
          </Btn>
        </>
      }
    >
      <div className="print-sheet rounded-[4px] border border-line p-5">
        <div className="flex items-start justify-between gap-4 border-b-2 border-navy pb-3">
          <div className="flex items-center gap-3">
            <Logo className="h-9 w-9 text-navy" />
            <div>
              <div className="font-display text-[15px] leading-tight font-semibold text-navy">{inst.name}</div>
              <div className="text-[11.5px] text-muted">{inst.region} · INN {inst.inn}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="label-xs">Hujjat raqami</div>
            <div className="num text-[15px] font-semibold text-navy">{docNo}</div>
            <div className="num text-[11.5px] text-muted">{dateTimeFmt(req.createdAt)}</div>
          </div>
        </div>

        <h4 className="mt-4 text-center font-display text-[16px] font-semibold tracking-wide text-ink">
          ISH BUYUMLARINI CHIQARISH VARAQASI
        </h4>

        <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[12.5px] sm:grid-cols-3">
          <div>
            <span className="text-faint">So'rov: </span>
            <span className="num font-semibold">{req.code}</span>
          </div>
          <div>
            <span className="text-faint">Xodim: </span>
            <span className="font-semibold">{emp?.fio}</span>
          </div>
          <div>
            <span className="text-faint">Bo'lim: </span>
            <span>{dept?.name}</span>
          </div>
          <div>
            <span className="text-faint">Lavozim: </span>
            <span>{emp?.position}</span>
          </div>
          <div>
            <span className="text-faint">Beruvchi: </span>
            <span>{user.fio}</span>
          </div>
          <div>
            <span className="text-faint">Holat: </span>
            <span className="font-semibold text-ok">{STATUS_LABEL[req.status]}</span>
          </div>
        </div>

        <table className="mt-4 w-full border-collapse text-left">
          <thead>
            <tr>
              {["№", "Buyum", "SKU", "So'ralgan", "Berilgan", "Birlik narxi", "Jami"].map((h) => (
                <th key={h} className="label-xs border-y border-navy/40 bg-mist px-2 py-2">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {req.lines.map((l, i) => {
              const item = d.items.find((x) => x.id === l.itemId);
              const price = item?.price ?? 0;
              const q = l.issued ?? l.qty;
              return (
                <tr key={l.itemId}>
                  <td className="num border-b border-line px-2 py-2 text-[12.5px]">{i + 1}</td>
                  <td className="border-b border-line px-2 py-2 text-[12.5px]">{l.name}</td>
                  <td className="num border-b border-line px-2 py-2 text-[12px] text-muted">{item?.sku}</td>
                  <td className="num border-b border-line px-2 py-2 text-[12.5px]">{l.qty}</td>
                  <td className="num border-b border-line px-2 py-2 text-[12.5px] font-semibold">{q}</td>
                  <td className="num border-b border-line px-2 py-2 text-[12.5px]">{num(price)}</td>
                  <td className="num border-b border-line px-2 py-2 text-[12.5px] font-semibold">{num(price * q)}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={6} className="border-t-2 border-navy px-2 py-2 text-right text-[13px] font-semibold">
                Umumiy qiymat:
              </td>
              <td className="num border-t-2 border-navy px-2 py-2 text-[13px] font-semibold">{num(total)} so'm</td>
            </tr>
          </tfoot>
        </table>

        <div className="mt-6 grid grid-cols-2 gap-6 text-[12px]">
          <div>
            <div className="label-xs mb-6">Ombor boshqaruvchisi</div>
            <div className="border-t border-ink pt-1">{user.fio}</div>
          </div>
          <div>
            <div className="label-xs mb-6">Qabul qildi (xodim)</div>
            <div className="border-t border-ink pt-1">{emp?.fio}</div>
          </div>
        </div>
        <p className="mt-5 border-t border-line pt-2 text-[11px] leading-relaxed text-faint">
          Ushbu hujjat SHAFFOF TA'MINOT platformasi orqali avtomatik shakllantirilgan. Har bir berish audit jurnalida qayd
          etiladi va keyinchalik o'zgartirib bo'lmaydi.
        </p>
      </div>
    </Modal>
  );
}

/* ------------------------------ staff view ------------------------------ */

function StaffRequests() {
  const { d, inst, role, can, approve, reject, startPrepare, markReady, issue, toast } = useStore();
  const [status, setStatus] = useState("all");
  const [dept, setDept] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [rejectFor, setRejectFor] = useState<Req | null>(null);
  const [reason, setReason] = useState("");
  const [issueFor, setIssueFor] = useState<Req | null>(null);
  const [qtys, setQtys] = useState<Record<string, string>>({});
  const [doc, setDoc] = useState<{ req: Req; docNo: string } | null>(null);

  const open = d.requests.find((r) => r.id === openId) ?? null;

  const rows = d.requests.filter((r) => {
    const emp = d.employees.find((e) => e.id === r.employeeId);
    const s = q.toLowerCase();
    const okQ = !s || r.code.toLowerCase().includes(s) || (emp?.fio ?? "").toLowerCase().includes(s);
    const okS = status === "all" || r.status === status;
    const okD = dept === "all" || r.deptId === dept;
    return okQ && okS && okD;
  });

  const counts = (s: string) => (s === "all" ? d.requests.length : d.requests.filter((r) => r.status === s).length);

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · yetkazib berish`}
        title="Yetkazib berish so'rovlari"
        desc="Xodimlar so'rovlarini ko'rib chiqing, rad etishda sababni ko'rsating va berilgan miqdorni haqiqiy holda qayd eting."
        actions={
          <Badge tone="warn">
            <Clock className="h-3 w-3" /> {d.requests.filter((r) => r.status === "pending").length} ta tasdiqlash kutilmoqda
          </Badge>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto">
          <option value="all">Barcha holatlar</option>
          {(["pending", "approved", "preparing", "ready", "issued", "confirmed", "rejected", "cancelled"] as const).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]} ({counts(s)})
            </option>
          ))}
        </Select>
        <Select value={dept} onChange={(e) => setDept(e.target.value)} className="w-auto">
          <option value="all">Barcha bo'limlar</option>
          {d.departments.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </Select>
        <SearchBox value={q} onChange={setQ} placeholder="Kod yoki xodim F.I.Sh." className="min-w-[220px] flex-1" />
      </div>

      <Card flush>
        {rows.length ? (
          <Table minWidth={920}>
            <thead>
              <tr>
                <TH>Kodi</TH>
                <TH>Xodim / bo'lim</TH>
                <TH>Buyumlar</TH>
                <TH>Yaratilgan</TH>
                <TH>Kutilgan vaqt</TH>
                <TH>Holat</TH>
                <TH right>Amal</TH>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const emp = d.employees.find((e) => e.id === r.employeeId);
                const dp = d.departments.find((x) => x.id === r.deptId);
                return (
                  <TR key={r.id} onClick={() => setOpenId(r.id)}>
                    <TD mono className="font-semibold text-navy500">
                      {r.code}
                    </TD>
                    <TD>
                      <div className="flex items-center gap-2">
                        <Avatar name={emp?.fio ?? "?"} size={26} />
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-medium">{emp?.fio}</div>
                          <div className="truncate text-[11.5px] text-faint">{dp?.name}</div>
                        </div>
                      </div>
                    </TD>
                    <TD className="text-muted">
                      {r.lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}
                    </TD>
                    <TD className="text-muted">{rel(r.createdAt)}</TD>
                    <TD mono className="text-muted">
                      {estMinutes(r.status) ? `${estMinutes(r.status)} daq` : "—"}
                    </TD>
                    <TD>
                      <div className="flex flex-wrap gap-1">
                        <StatusBadge s={r.status} />
                        {r.risk && (
                          <Badge tone="bad">
                            <ShieldAlert className="h-3 w-3" /> risk
                          </Badge>
                        )}
                      </div>
                    </TD>
                    <TD right>
                      <Btn size="sm" variant="outline">
                        Ko'rish
                      </Btn>
                    </TD>
                  </TR>
                );
              })}
            </tbody>
          </Table>
        ) : (
          <div className="p-5">
            <Empty title="So'rov topilmadi" desc="Filtrlarni o'zgartiring." icon={<ClipboardList className="h-4 w-4" />} />
          </div>
        )}
      </Card>

      {/* detail drawer */}
      <Drawer
        open={!!open}
        onClose={() => setOpenId(null)}
        title={
          open && (
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="num font-display text-[17px] font-semibold text-navy">{open.code}</h2>
              <StatusBadge s={open.status} />
            </div>
          )
        }
        sub={open && `${dateTimeFmt(open.createdAt)} · ${d.departments.find((x) => x.id === open.deptId)?.name}`}
        footer={
          open && (
            <>
              <Btn variant="ghost" onClick={() => setOpenId(null)}>
                Yopish
              </Btn>
              {open.status === "issued" && <Btn variant="outline" onClick={() => { setDoc({ req: open, docNo: open.history.find((h) => h.label.startsWith("Berildi"))?.label.replace("Berildi (", "").replace(")", "") ?? "" }); setOpenId(null); }}>Hujjatni ko'rish</Btn>}
              {["pending", "review"].includes(open.status) && can("request.approve") && <Btn variant="ok" onClick={() => { approve(open.id); }}>Tasdiqlash</Btn>}
              {["pending", "review"].includes(open.status) && can("request.reject") && (
                <Btn variant="danger" onClick={() => { setRejectFor(open); setReason(""); }}>
                  Rad etish
                </Btn>
              )}
              {open.status === "approved" && <Btn variant="primary" onClick={() => startPrepare(open.id)}>Tayyorlashni boshlash</Btn>}
              {open.status === "preparing" && <Btn variant="primary" onClick={() => markReady(open.id)}>Tayyor deb belgilash</Btn>}
              {open.status === "ready" && can("request.issue") && (
                <Btn variant="primary" onClick={() => { setIssueFor(open); setQtys(Object.fromEntries(open.lines.map((l) => [l.itemId, String(l.qty)]))); }}>
                  Berishni rasmiylashtirish
                </Btn>
              )}
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { l: "Xodim", v: d.employees.find((e) => e.id === open.employeeId)?.fio ?? "—" },
                { l: "Bo'lim", v: d.departments.find((x) => x.id === open.deptId)?.name ?? "—" },
                { l: "Buyum turi", v: `${open.lines.length} xil` },
                { l: "Jami dona", v: String(open.lines.reduce((s, l) => s + l.qty, 0)) },
                { l: "Muhimlik", v: open.priority === "high" ? "Shoshilinch" : "Oddiy" },
                { l: "Kutish vaqti", v: estMinutes(open.status) ? `${estMinutes(open.status)} daq` : "tugallandi" },
              ].map((x) => (
                <div key={x.l} className="rounded-[5px] border border-line bg-mist p-2.5">
                  <div className="label-xs">{x.l}</div>
                  <div className="mt-1 truncate text-[13px] font-semibold text-ink">{x.v}</div>
                </div>
              ))}
            </div>

            {open.risk && (
              <div className="flex items-start gap-2.5 rounded-[5px] border border-bad/30 bg-badbg p-3">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-bad" />
                <div className="text-[12.5px] leading-relaxed">
                  <b className="text-bad">Risk signal: </b>
                  <span className="text-ink">{open.risk}</span>
                </div>
              </div>
            )}

            {open.reason && (
              <div className="rounded-[5px] border border-line bg-mist p-3 text-[12.5px] leading-relaxed">
                <span className="label-xs mb-1 block">Rad etish sababi</span>
                <span className="text-ink">{open.reason}</span>
              </div>
            )}

            {(open.location || open.justification || open.reason) && (
              <div className="rounded-[5px] border border-line bg-mist p-3 text-[12.5px] leading-relaxed">
                {open.location && <div><span className="label-xs">Ish joyi: </span><span className="text-ink">{open.location}</span></div>}
                {open.justification && <div className="mt-1"><span className="label-xs">Asos: </span><span className="text-ink">{open.justification}</span></div>}
              </div>
            )}

            <div>
              <h4 className="label-xs mb-2">So'ralgan buyumlar</h4>
              <Table minWidth={420}>
                <thead>
                  <tr>
                    <TH>Buyum</TH>
                    <TH right>So'ralgan</TH>
                    <TH right>Berilgan</TH>
                    <TH right>Zaxira</TH>
                  </tr>
                </thead>
                <tbody>
                  {open.lines.map((l) => {
                    const it = d.items.find((x) => x.id === l.itemId);
                    return (
                      <TR key={l.itemId}>
                        <TD>{l.name}</TD>
                        <TD right mono className="font-semibold">
                          {l.qty}
                        </TD>
                        <TD right mono className={l.issued !== undefined ? "font-semibold text-ok" : "text-faint"}>
                          {l.issued ?? "—"}
                        </TD>
                        <TD right mono className="text-muted">
                          {it?.stock ?? "—"}
                        </TD>
                      </TR>
                    );
                  })}
                </tbody>
              </Table>
            </div>

            <div>
              <h4 className="label-xs mb-3">Oqim tarixi</h4>
              <Timeline items={open.history} />
            </div>
          </div>
        )}
      </Drawer>

      {/* reject modal — reason mandatory */}
      <Modal
        open={!!rejectFor}
        onClose={() => setRejectFor(null)}
        title="So'rovni rad etish"
        sub={rejectFor ? `${rejectFor.code} · sabab majburiy` : ""}
        footer={
          <>
            <Btn variant="outline" onClick={() => setRejectFor(null)}>
              Bekor qilish
            </Btn>
            <Btn
              variant="danger"
              onClick={() => {
                if (!reason.trim()) {
                  toast({ title: "Sabab majburiy", desc: "Rad etish uchun sababni yozing", tone: "danger" });
                  return;
                }
                reject(rejectFor!.id, reason);
                setRejectFor(null);
                setOpenId(null);
              }}
            >
              Rad etish
            </Btn>
          </>
        }
      >
        <div className="space-y-3">
          <div className="rounded-[5px] border border-warn/30 bg-warnbg p-3 text-[12.5px] leading-relaxed text-warn">
            <AlertTriangle className="mb-1 h-4 w-4" /> Rad etish sababi xodimga yuboriladi va audit jurnalida saqlanadi.
          </div>
          <Field label="Sabab" hint="Masalan: oylik limit oshib ketdi / zaxira yetarli emas / ruxsat darajasi yetarli emas">
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Rad etish sababini yozing…" />
          </Field>
          <div className="flex flex-wrap gap-1.5">
            {["Oylik limit oshib ketdi.", "Zaxira yetarli emas.", "Xodim ruxsat darajasi yetarli emas.", "Boshqa sabab (izoh yozing)."].map((s) => (
              <button key={s} onClick={() => setReason(s)} className="cursor-pointer rounded-full border border-line px-2.5 py-1 text-[11.5px] text-muted transition-colors hover:border-navy500 hover:text-navy">
                {s}
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {/* issue modal — actual quantities */}
      <Modal
        open={!!issueFor}
        onClose={() => setIssueFor(null)}
        title="Haqiqiy miqdorda berish"
        sub={issueFor ? `${issueFor.code} · ombordan chiqish` : ""}
        footer={
          <>
            <Btn variant="outline" onClick={() => setIssueFor(null)}>
              Bekor qilish
            </Btn>
            <Btn
              variant="primary"
              onClick={async () => {
                const lines = issueFor!.lines.map((l) => ({ ...l, issued: Math.max(0, Number(qtys[l.itemId] ?? l.qty) || 0) }));
                const docNo = await issue(issueFor!.id, lines.map((l) => ({ itemId: l.itemId, qty: l.issued ?? 0 })));
                if (!docNo) return;
                setDoc({ req: { ...issueFor!, status: "issued", lines }, docNo });
                setIssueFor(null);
                setOpenId(null);
              }}
            >
              <FileText className="h-4 w-4" /> Hujjatni yaratish
            </Btn>
          </>
        }
      >
        <div className="space-y-3">
          {issueFor?.lines.map((l) => {
            const it = d.items.find((x) => x.id === l.itemId);
            const val = Number(qtys[l.itemId] ?? l.qty);
            const over = it ? val > it.stock : false;
            return (
              <div key={l.itemId} className="rounded-[5px] border border-line p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[13.5px] font-semibold text-ink">{l.name}</div>
                    <div className="num text-[11.5px] text-faint">
                      So'ralgan: {l.qty} · zaxirada: {it?.stock ?? 0} {it?.unit}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => setQtys({ ...qtys, [l.itemId]: String(Math.max(0, val - 1)) })} className="cursor-pointer rounded border border-line p-1.5 text-muted hover:border-navy500" aria-label="Kamaytirish">
                      <Minus className="h-3 w-3" />
                    </button>
                    <input
                      value={qtys[l.itemId] ?? String(l.qty)}
                      onChange={(e) => setQtys({ ...qtys, [l.itemId]: e.target.value })}
                      className="num w-16 rounded border border-line px-2 py-1.5 text-center text-[14px] font-semibold focus:border-navy500 focus:outline-none"
                    />
                    <button onClick={() => setQtys({ ...qtys, [l.itemId]: String(val + 1) })} className="cursor-pointer rounded border border-line p-1.5 text-muted hover:border-navy500" aria-label="Ko'paytirish">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                {over && (
                  <div className="mt-2 flex items-center gap-1.5 text-[12px] text-bad">
                    <AlertTriangle className="h-3.5 w-3.5" /> Zaxirada {it?.stock} dona — ko'p berib bo'lmaydi
                  </div>
                )}
                {val < l.qty && val > 0 && (
                  <div className="mt-2 text-[12px] text-warn">Qisman beriladi: {l.qty - val} dona rad etiladi (sabab qayd etiladi).</div>
                )}
              </div>
            );
          })}
        </div>
      </Modal>

      <IssueDocModal req={doc?.req ?? null} docNo={doc?.docNo} onClose={() => setDoc(null)} />
    </div>
  );
}

/* ----------------------------- employee view ---------------------------- */

function EmployeeRequests() {
  const { d, user, inst, submitRequest, confirmReceipt, cancelRequest, reportIssue } = useStore();
  const [q, setQ] = useState("");
  const [cart, setCart] = useState<ReqLine[]>([]);
  const [meta, setMeta] = useState({ reason: "", location: "", justification: "", departmentId: user.deptId });
  const [openId, setOpenId] = useState<string | null>(null);
  const [issueFor, setIssueFor] = useState<Req | null>(null);
  const [issueText, setIssueText] = useState("");

  const mine = d.requests.filter((r) => r.employeeId === user.id);
  const open = mine.find((r) => r.id === openId) ?? null;

  const catalog = d.items.filter((i) => {
    const s = q.toLowerCase();
    return i.stock > 0 && (!s || i.name.toLowerCase().includes(s) || i.sku.toLowerCase().includes(s) || i.category.toLowerCase().includes(s));
  });

  const checks = cart.map((l) => {
    const it = d.items.find((x) => x.id === l.itemId)!;
    const limit = limitFor(it);
    return {
      name: l.name,
      okStock: l.qty <= it.stock,
      okLimit: l.qty <= limit,
      limit,
      stock: it.stock,
      qty: l.qty,
    };
  });
  const overLimit = checks.some((c) => !c.okLimit);
  const valid = cart.length > 0 && checks.every((c) => c.okStock && c.okLimit) && meta.reason.trim().length > 2;

  const setQty = (itemId: string, qty: number) =>
    setCart((p) => (qty <= 0 ? p.filter((l) => l.itemId !== itemId) : p.map((l) => (l.itemId === itemId ? { ...l, qty } : l))));

  const add = (itemId: string) => {
    const it = d.items.find((x) => x.id === itemId)!;
    setCart((p) => {
      const ex = p.find((l) => l.itemId === itemId);
      if (ex) return p.map((l) => (l.itemId === itemId ? { ...l, qty: l.qty + 1 } : l));
      return [...p, { itemId, name: it.name, qty: 1 }];
    });
  };

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · ${d.departments.find((x) => x.id === user.deptId)?.name ?? "Bo'lim"}`}
        title="Yetkazib berish so'rovlari"
        desc="Kerakli buyumlarni tanlang, miqdorni belgilang va so'rov yuboring. Zaxira va oylik limit avtomatik tekshiriladi."
        actions={<Badge tone="info">{mine.length} ta so'rov</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* catalog */}
        <div className="space-y-4">
          <Card>
            <CardHead title="Buyum tanlash" sub="Mavjud zaxira bo'yicha qidiring" />
            <SearchBox value={q} onChange={setQ} placeholder="Daftar, ruchka, A4 qog'oz…" className="mb-3" />
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {catalog.map((i) => {
                const inCart = cart.find((l) => l.itemId === i.id);
                const st = itemStatus(i);
                return (
                  <li key={i.id} className={cn("rounded-[6px] border p-3 transition-colors", inCart ? "border-navy bg-infobg" : "border-line bg-white")}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-semibold text-ink">{i.name}</div>
                        <div className="num text-[11.5px] text-faint">
                          {i.sku} · qolgan {i.stock} {i.unit}
                        </div>
                      </div>
                      <Badge tone={st === "ok" ? "ok" : st === "low" ? "warn" : "bad"}>{st === "ok" ? "mavjud" : "kam"}</Badge>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-[11.5px] text-muted">oylik limit: {limitFor(i)} {i.unit}</span>
                      {inCart ? (
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => setQty(i.id, inCart.qty - 1)} className="cursor-pointer rounded border border-line bg-white p-1 text-muted hover:border-navy500" aria-label="Kamaytirish">
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="num w-8 text-center text-[14px] font-semibold">{inCart.qty}</span>
                          <button onClick={() => setQty(i.id, inCart.qty + 1)} className="cursor-pointer rounded border border-line bg-white p-1 text-muted hover:border-navy500" aria-label="Ko'paytirish">
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <Btn size="sm" variant="outline" onClick={() => add(i.id)}>
                          <Plus className="h-3.5 w-3.5" /> Qo'shish
                        </Btn>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
            {!catalog.length && <Empty title="Mavjud buyum topilmadi" desc="Boshqa nom bilan qidiring." />}
          </Card>

          <Card flush>
            <div className="flex items-center justify-between px-4 pt-4 pb-3 sm:px-5">
              <div>
                <h3 className="font-display text-[15px] font-semibold text-ink">Mening so'rovlarim</h3>
                <p className="text-[12.5px] text-muted">Holat, kutish vaqti va qabul tasdig'i</p>
              </div>
            </div>
            {mine.length ? (
              <ul className="divide-y divide-line2">
                {mine.map((r) => (
                  <li key={r.id} className="flex cursor-pointer flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-infobg sm:px-5" onClick={() => setOpenId(r.id)}>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="num text-[13px] font-semibold text-navy500">{r.code}</span>
                        <StatusBadge s={r.status} />
                        {r.status === "pending" || r.status === "approved" || r.status === "preparing" || r.status === "ready" ? (
                          <Badge tone="info">
                            <Clock className="h-3 w-3" /> ~{estMinutes(r.status)} daq
                          </Badge>
                        ) : null}
                      </div>
                      <div className="mt-1 truncate text-[13px] text-ink">{r.lines.map((l) => `${l.issued ?? l.qty} × ${l.name}`).join(", ")}</div>
                      <div className="num text-[11.5px] text-faint">{rel(r.createdAt)}</div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-faint" />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-4 pb-5 sm:px-5">
                <Empty title="So'rovlar yo'q" desc="Yuqoridan buyum tanlab, birinchi so'rovingizni yuboring." />
              </div>
            )}
          </Card>
        </div>

        {/* cart */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card tone={cart.length ? "plain" : "plain"}>
            <CardHead title="So'rov savati" sub={cart.length ? `${cart.length} ta buyum tanlandi` : "Hali buyum tanlanmagan"} />
            {cart.length ? (
              <>
                <ul className="mb-3 space-y-2">
                  {cart.map((l) => (
                    <li key={l.itemId} className="flex items-center justify-between gap-2 rounded-[5px] border border-line px-2.5 py-2">
                      <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{l.name}</span>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => setQty(l.itemId, l.qty - 1)} className="cursor-pointer rounded border border-line p-1 text-muted hover:border-navy500" aria-label="Kamaytirish">
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="num w-7 text-center text-[13.5px] font-semibold">{l.qty}</span>
                        <button onClick={() => setQty(l.itemId, l.qty + 1)} className="cursor-pointer rounded border border-line p-1 text-muted hover:border-navy500" aria-label="Ko'paytirish">
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mb-3 space-y-2.5 rounded-[5px] border border-line bg-white p-3">
                  <Field label="Ish sababi (majburiy)">
                    <Input value={meta.reason} onChange={(e) => setMeta({ ...meta, reason: e.target.value })} placeholder="Masalan: oylik hisobot uchun daftar kerak" />
                  </Field>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <Field label="Ish joyi (bino/xona)">
                      <Input value={meta.location} onChange={(e) => setMeta({ ...meta, location: e.target.value })} placeholder="2-etaj, 14-xona" />
                    </Field>
                    <Field label="Bo'lim">
                      <Select value={meta.departmentId} onChange={(e) => setMeta({ ...meta, departmentId: e.target.value })}>
                        {d.departments.map((x) => (
                          <option key={x.id} value={x.id}>{x.name}</option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                  <Field label={overLimit ? "Qo'shimcha asos (limit oshgani uchun majburiy)" : "Qo'shimcha asos (ixtiyoriy)"}>
                    <Textarea
                      value={meta.justification}
                      onChange={(e) => setMeta({ ...meta, justification: e.target.value })}
                      placeholder="Nima uchun limitdan ko'p kerakligini yozing…"
                      className="min-h-16"
                    />
                  </Field>
                </div>

                <ul className="mb-4 space-y-2 rounded-[5px] border border-line bg-mist p-3">
                  {checks.map((c) => (
                    <div key={c.name}>
                      <CheckRow ok={c.okStock}>
                        {c.name}: zaxira {c.stock} — {c.okStock ? "yetarli" : "yetarli emas"}
                      </CheckRow>
                      <div className="ml-6 -mt-1.5">
                        <CheckRow ok={c.okLimit}>
                          oylik limit {c.limit} — {c.okLimit ? "doirasida" : "oshib ketdi"}
                        </CheckRow>
                      </div>
                    </div>
                  ))}
                </ul>

                <Btn
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={!valid}
                  onClick={async () => {
                    if (!valid) return;
                    const code = await submitRequest({ lines: cart, ...meta });
                    if (code) {
                      setCart([]);
                      setMeta({ reason: "", location: "", justification: "", departmentId: user.deptId });
                    }
                  }}
                >
                  <PackageCheck className="h-4 w-4" /> So'rovni yuborish
                </Btn>
                <p className="mt-2 text-center text-[11.5px] text-faint">O'rtacha tayyorlash vaqti: 18 daqiqa · rad etishda sabab majburiy</p>
              </>
            ) : (
              <div className="rounded-[5px] border border-dashed border-line bg-mist px-4 py-6 text-center">
                <ClipboardList className="mx-auto mb-2 h-5 w-5 text-faint" />
                <p className="text-[13px] text-muted">Buyum tanlang — 5 daftar va 2 ruchka kabi.</p>
                <p className="mt-1 text-[11.5px] text-faint">So'rov cheksiz emas: har bir buyum uchun oylik limit bor.</p>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* employee detail */}
      <Drawer
        open={!!open}
        onClose={() => setOpenId(null)}
        title={
          open && (
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="num font-display text-[17px] font-semibold text-navy">{open.code}</h2>
              <StatusBadge s={open.status} />
            </div>
          )
        }
        sub={open && dateTimeFmt(open.createdAt)}
        footer={
          open && (
            <>
              <Btn variant="ghost" onClick={() => setOpenId(null)}>
                Yopish
              </Btn>
              {open.status === "pending" && (
                <Btn variant="outline" onClick={() => { cancelRequest(open.id); setOpenId(null); }}>
                  <XCircle className="h-4 w-4" /> Bekor qilish
                </Btn>
              )}
              {open.status === "issued" && (
                <>
                  <Btn variant="outline" onClick={() => { setIssueFor(open); setIssueText(""); }}>
                    <AlertTriangle className="h-4 w-4" /> Nochorlik
                  </Btn>
                  <Btn variant="ok" onClick={() => { confirmReceipt(open.id); setOpenId(null); }}>
                    <CheckCircle2 className="h-4 w-4" /> Qabul qilaman
                  </Btn>
                </>
              )}
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <div className="rounded-[6px] border border-line bg-mist p-3">
              <div className="flex items-center justify-between">
                <span className="label-xs">Kutilgan tayyorlash</span>
                <span className="num text-[20px] font-semibold text-navy">{estMinutes(open.status)} daq</span>
              </div>
              <div className="mt-2">
                <Progress value={estMinutes(open.status) === 0 ? 100 : 100 - estMinutes(open.status) * 3} tone="navy" />
              </div>
            </div>

            {open.reason && (
              <div className="rounded-[5px] border border-bad/30 bg-badbg p-3 text-[12.5px] leading-relaxed text-bad">
                <b>Sabab: </b>
                {open.reason}
              </div>
            )}

            <div>
              <h4 className="label-xs mb-2">Buyumlar</h4>
              <Table minWidth={380}>
                <thead>
                  <tr>
                    <TH>Buyum</TH>
                    <TH right>So'ralgan</TH>
                    <TH right>Berilgan</TH>
                  </tr>
                </thead>
                <tbody>
                  {open.lines.map((l) => (
                    <TR key={l.itemId}>
                      <TD>{l.name}</TD>
                      <TD right mono>
                        {l.qty}
                      </TD>
                      <TD right mono className={l.issued !== undefined ? "font-semibold text-ok" : "text-faint"}>
                        {l.issued ?? "—"}
                      </TD>
                    </TR>
                  ))}
                </tbody>
              </Table>
            </div>

            <div>
              <h4 className="label-xs mb-3">Oqim tarixi</h4>
              <Timeline items={open.history} />
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        open={!!issueFor}
        onClose={() => setIssueFor(null)}
        title="Nochor yoki noto'g'ri buyum haqida"
        sub={issueFor ? issueFor.code : ""}
        footer={
          <>
            <Btn variant="outline" onClick={() => setIssueFor(null)}>
              Bekor qilish
            </Btn>
            <Btn
              variant="danger"
              onClick={() => {
                reportIssue(issueFor!.id, issueText);
                setIssueFor(null);
                setOpenId(null);
              }}
            >
              Yuborish
            </Btn>
          </>
        }
      >
        <Field label="Muammoni tasvirlang" hint="Masalan: 5 daftar o'rniga 3 ta berildi / nomi noto'g'ri">
          <Textarea value={issueText} onChange={(e) => setIssueText(e.target.value)} placeholder="Nima yuz berdi…" />
        </Field>
      </Modal>
    </div>
  );
}

export function RequestsPage() {
  const { role } = useStore();
  return role === "employee" ? <EmployeeRequests /> : <StaffRequests />;
}
