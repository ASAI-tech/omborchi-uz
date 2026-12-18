"use client";

import { useMemo, useState } from "react";
import { Building2, Phone, Search, UserPlus, Users } from "lucide-react";
import { useStore } from "@/lib/store";
import { dateFmt, num, rel, shortSum, STATUS_LABEL, type Employee } from "@/lib/data";
import {
  Avatar,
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
import { BarList, CompareBars } from "@/components/charts";

export function PeoplePage({ tab }: { tab?: string }) {
  return tab === "departments" ? <Departments /> : <Employees />;
}

function Employees() {
  const { d, inst, can, addEmployee, toast } = useStore();
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("all");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState<Employee | null>(null);
  const [add, setAdd] = useState(false);
  const [form, setForm] = useState({ fio: "", position: "", deptId: "d1", phone: "+998 " });

  const rows = d.employees.filter((e) => {
    const s = q.toLowerCase();
    const okQ = !s || e.fio.toLowerCase().includes(s) || e.position.toLowerCase().includes(s) || e.phone.includes(s);
    const okD = dept === "all" || e.deptId === dept;
    const okS = status === "all" || e.status === status;
    return okQ && okD && okS;
  });

  const statusTone = (s: Employee["status"]) => (s === "active" ? "ok" : s === "vacation" ? "warn" : "bad");
  const statusLabel = (s: Employee["status"]) => (s === "active" ? "Faol" : s === "vacation" ? "Dam olishda" : "Bloklangan");

  const empRequests = open ? d.requests.filter((r) => r.employeeId === open.id) : [];

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · kadrlar`}
        title="Xodimlar boshqaruvi"
        desc="Muassasa xodimlari, ularning bo'limlari va so'rov faoliyati. Har bir xodim faqat o'z muassasasi doirasida ishlaydi."
        actions={
          can("employee.manage") ? (
            <Btn variant="primary" onClick={() => setAdd(true)}>
              <UserPlus className="h-4 w-4" /> Xodim qo'shish
            </Btn>
          ) : (
            <Badge tone="muted">Ko'rish huquqi</Badge>
          )
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { l: "Jami xodimlar", v: num(d.employees.length) },
          { l: "Faol", v: num(d.employees.filter((e) => e.status === "active").length) },
          { l: "Dam olishda", v: num(d.employees.filter((e) => e.status === "vacation").length) },
          { l: "Bloklangan", v: num(d.employees.filter((e) => e.status === "blocked").length) },
        ].map((x) => (
          <Card key={x.l} className="p-3.5">
            <div className="label-xs">{x.l}</div>
            <div className="num mt-1.5 text-[22px] leading-none font-semibold text-navy">{x.v}</div>
          </Card>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={setQ} placeholder="F.I.Sh., lavozim yoki telefon…" className="min-w-[240px] flex-1" />
        <Select value={dept} onChange={(e) => setDept(e.target.value)} className="w-auto">
          <option value="all">Barcha bo'limlar</option>
          {d.departments.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto">
          <option value="all">Barcha holatlar</option>
          <option value="active">Faol</option>
          <option value="vacation">Dam olishda</option>
          <option value="blocked">Bloklangan</option>
        </Select>
      </div>

      <Card flush>
        {rows.length ? (
          <Table minWidth={860}>
            <thead>
              <tr>
                <TH>Xodim</TH>
                <TH>Lavozim</TH>
                <TH>Bo'lim</TH>
                <TH>Telefon</TH>
                <TH>Ishga kirgan</TH>
                <TH right>So'rovlar</TH>
                <TH right>Holat</TH>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => {
                const cnt = d.requests.filter((r) => r.employeeId === e.id).length;
                return (
                  <TR key={e.id} onClick={() => setOpen(e)}>
                    <TD>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={e.fio} size={30} tone={e.status === "blocked" ? "bad" : e.status === "vacation" ? "warn" : "navy"} />
                        <span className="text-[13.5px] font-medium">{e.fio}</span>
                      </div>
                    </TD>
                    <TD className="text-muted">{e.position}</TD>
                    <TD className="text-muted">{d.departments.find((x) => x.id === e.deptId)?.name}</TD>
                    <TD mono className="text-muted">
                      {e.phone}
                    </TD>
                    <TD mono className="text-muted">
                      {dateFmt(e.joined)}
                    </TD>
                    <TD right mono>
                      {cnt}
                    </TD>
                    <TD right>
                      <Badge tone={statusTone(e.status)}>{statusLabel(e.status)}</Badge>
                    </TD>
                  </TR>
                );
              })}
            </tbody>
          </Table>
        ) : (
          <div className="p-5">
            <Empty title="Xodim topilmadi" desc="Qidiruvni tozalang yoki filtrni o'zgartiring." icon={<Users className="h-4 w-4" />} />
          </div>
        )}
      </Card>

      <Drawer
        open={!!open}
        onClose={() => setOpen(null)}
        title={open && <h2 className="font-display text-[17px] font-semibold text-navy">{open.fio}</h2>}
        sub={open && `${open.position} · ${d.departments.find((x) => x.id === open.deptId)?.name}`}
      >
        {open && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { l: "Telefon", v: open.phone },
                { l: "Ishga kirgan", v: dateFmt(open.joined) },
                { l: "So'rovlar soni", v: String(empRequests.length) },
                { l: "Holat", v: statusLabel(open.status) },
              ].map((x) => (
                <div key={x.l} className="rounded-[5px] border border-line bg-mist p-3">
                  <div className="label-xs">{x.l}</div>
                  <div className="num mt-1 text-[13.5px] font-semibold text-ink">{x.v}</div>
                </div>
              ))}
            </div>
            <div>
              <h4 className="label-xs mb-2">So'rov tarixi</h4>
              {empRequests.length ? (
                <ul className="space-y-1.5">
                  {empRequests.map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-3 rounded-[5px] border border-line px-3 py-2.5">
                      <div className="min-w-0">
                        <div className="num text-[13px] font-semibold text-navy500">{r.code}</div>
                        <div className="truncate text-[12px] text-muted">{r.lines.map((l) => l.name).join(", ")}</div>
                      </div>
                      <div className="text-right">
                        <StatusBadge s={r.status} />
                        <div className="num mt-1 text-[11px] text-faint">{rel(r.createdAt)}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-muted">So'rov yo'q.</p>
              )}
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        open={add}
        onClose={() => setAdd(false)}
        title="Yangi xodim qo'shish"
        sub="Xodim muassasa doirasida faollashadi"
        footer={
          <>
            <Btn variant="outline" onClick={() => setAdd(false)}>
              Bekor qilish
            </Btn>
            <Btn
              variant="primary"
              onClick={() => {
                if (!form.fio.trim()) return toast({ title: "F.I.Sh. majburiy", tone: "danger" });
                addEmployee({ ...form, deptId: form.deptId || d.departments[0].id });
                setForm({ fio: "", position: "", deptId: d.departments[0].id, phone: "+998 " });
                setAdd(false);
              }}
            >
              Qo'shish
            </Btn>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="F.I.Sh.">
              <Input value={form.fio} onChange={(e) => setForm({ ...form, fio: e.target.value })} placeholder="Rahimov Sardor" />
            </Field>
          </div>
          <Field label="Lavozim">
            <Input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} placeholder="Mutaxassis" />
          </Field>
          <Field label="Bo'lim">
            <Select value={form.deptId} onChange={(e) => setForm({ ...form, deptId: e.target.value })}>
              {d.departments.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Telefon">
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Field>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Departments() {
  const { d, inst } = useStore();
  const totalMonthly = d.departments.reduce((s, x) => s + x.monthly, 0);

  const spend = useMemo(
    () => d.departments.map((x) => ({ name: x.name, value: x.monthly })).sort((a, b) => b.value - a.value),
    [d.departments]
  );

  const requestsByDept = d.departments
    .map((x) => ({ name: x.name, value: d.requests.filter((r) => r.deptId === x.id).length }))
    .sort((a, b) => b.value - a.value);

  return (
    <div className="stagger">
      <PageHeader
        eyebrow={`${inst.short} · tuzilma`}
        title="Bo'limlar"
        desc="Bo'limlar kesimida sarf, byudjet va so'rov intensivligi. Direktor uchun asosiy tahlil qatlami."
        actions={<Badge tone="muted">{d.departments.length} ta bo'lim</Badge>}
      />

      <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {d.departments.map((x) => {
          const usage = Math.round((x.monthly / x.budget) * 100);
          const reqs = d.requests.filter((r) => r.deptId === x.id);
          return (
            <Card key={x.id} className="transition-shadow hover:shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-[15px] leading-tight font-semibold text-navy">{x.name}</h3>
                  <div className="mt-1 flex items-center gap-1.5 text-[12px] text-muted">
                    <Avatar name={x.head} size={20} />
                    {x.head}
                  </div>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-mist text-muted">
                  <Building2 className="h-4 w-4" />
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="label-xs">Xodim</div>
                  <div className="num text-[16px] font-semibold text-ink">{x.employees}</div>
                </div>
                <div>
                  <div className="label-xs">So'rov</div>
                  <div className="num text-[16px] font-semibold text-ink">{reqs.length}</div>
                </div>
                <div>
                  <div className="label-xs">Oylik sarf</div>
                  <div className="num text-[16px] font-semibold text-navy">{shortSum(x.monthly)}</div>
                </div>
              </div>

              <div className="mt-3">
                <div className="mb-1 flex items-baseline justify-between text-[11.5px]">
                  <span className="text-faint">Byudjet sarfi (oylik)</span>
                  <span className={cn("num font-semibold", usage > 90 ? "text-bad" : usage > 70 ? "text-warn" : "text-ok")}>{usage}%</span>
                </div>
                <Progress value={usage} tone={usage > 90 ? "bad" : usage > 70 ? "warn" : "ok"} />
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Oylik sarf taqqoslash" sub="Jami oylik sarf: " right={<Badge tone="navy">{shortSum(totalMonthly)} so'm</Badge>} />
          <CompareBars data={spend} height={260} />
        </Card>
        <Card>
          <CardHead title="So'rovlar soni bo'yicha" sub="Qaysi bo'lim ko'proq so'rayapti" />
          <BarList data={requestsByDept} unit="count" />
        </Card>
      </div>
    </div>
  );
}
