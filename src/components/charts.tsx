"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { shortSum } from "@/lib/data";

export const C = {
  navy: "#0b2545",
  navy500: "#1e4e8c",
  navy200: "#9fb8d6",
  ok: "#17803d",
  warn: "#b45309",
  bad: "#b3261e",
  line: "#e2e7ee",
  muted: "#5b6b80",
};

const axis = { fontSize: 11, fill: C.muted, fontFamily: "IBM Plex Mono, monospace" };

function Tip({ active, payload, label, unit }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded border border-line bg-white px-2.5 py-2 text-[12px] shadow-lg">
      <div className="label-xs mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-sm" style={{ background: p.color || p.fill }} />
          <span className="text-muted">{p.name}</span>
          <span className="num ml-auto font-semibold text-ink">
            {unit === "sum" ? shortSum(p.value) : p.value?.toLocaleString("ru-RU")}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Monthly issued quantity — soft area with hairline grid. */
export function TrendArea({
  data,
  xKey = "m",
  yKey = "issued",
  name = "Berilgan",
  height = 220,
  color = C.navy500,
  unit,
}: {
  data: any[];
  xKey?: string;
  yKey?: string;
  name?: string;
  height?: number;
  color?: string;
  unit?: "sum" | "count";
}) {
  return (
    <div style={{ height, width: "100%" }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: -18 }}>
          <defs>
            <linearGradient id={`g-${yKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={C.line} strokeDasharray="2 4" vertical={false} />
          <XAxis dataKey={xKey} tick={axis} axisLine={{ stroke: C.line }} tickLine={false} />
          <YAxis tick={axis} axisLine={false} tickLine={false} width={54} tickFormatter={(v) => (unit === "sum" ? shortSum(v) : v)} />
          <Tooltip cursor={{ stroke: C.navy200 }} content={<Tip unit={unit} />} />
          <Area type="monotone" dataKey={yKey} name={name} stroke={color} strokeWidth={2} fill={`url(#g-${yKey})`} dot={false} activeDot={{ r: 3.5, fill: color, stroke: "#fff", strokeWidth: 2 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Department comparison — horizontal bars. */
export function CompareBars({ data, height = 220, unit = "sum" }: { data: { name: string; value: number }[]; height?: number; unit?: "sum" | "count" }) {
  return (
    <div style={{ height, width: "100%" }}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 8 }} barCategoryGap={8}>
          <CartesianGrid stroke={C.line} strokeDasharray="2 4" horizontal={false} />
          <XAxis type="number" tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => (unit === "sum" ? shortSum(v) : v)} />
          <YAxis type="category" dataKey="name" tick={{ ...axis, fontSize: 10.5 }} axisLine={false} tickLine={false} width={132} />
          <Tooltip cursor={{ fill: "#eef1f6" }} content={<Tip unit={unit} />} />
          <Bar dataKey="value" name="Sarf" fill={C.navy500} radius={[0, 3, 3, 0]} barSize={14} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Request status split. */
export function Donut({ data, height = 200 }: { data: { name: string; value: number; color: string }[]; height?: number }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div style={{ height, width: "100%" }} className="relative">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="#fff" strokeWidth={2}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Pie>
          <Tooltip content={<Tip />} />
          <Legend
            verticalAlign="bottom"
            height={34}
            formatter={(v) => <span style={{ fontSize: 11.5, color: C.muted }}>{v}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-x-0 top-[38%] text-center">
        <div className="num text-[24px] leading-none font-semibold text-navy">{total}</div>
        <div className="label-xs mt-1">jami so'rov</div>
      </div>
    </div>
  );
}

/** Grouped monthly bars. */
export function MonthBars({ data, height = 220 }: { data: any[]; height?: number }) {
  return (
    <div style={{ height, width: "100%" }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: -18 }} barGap={3}>
          <CartesianGrid stroke={C.line} strokeDasharray="2 4" vertical={false} />
          <XAxis dataKey="m" tick={axis} axisLine={{ stroke: C.line }} tickLine={false} />
          <YAxis tick={axis} axisLine={false} tickLine={false} width={54} />
          <Tooltip cursor={{ fill: "#eef1f6" }} content={<Tip />} />
          <Bar dataKey="issued" name="Soni" fill={C.navy} radius={[2, 2, 0, 0]} barSize={12} />
          <Bar dataKey="value" name="Qiymati" fill={C.navy200} radius={[2, 2, 0, 0]} barSize={12} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Risk score arc — hand-drawn SVG so it matches the hairline system. */
export function Gauge({ value, size = 168 }: { value: number; size?: number }) {
  const r = 66;
  const c = Math.PI * r; // half circumference
  const pct = Math.max(0, Math.min(100, value)) / 100;
  const color = value >= 70 ? C.bad : value >= 40 ? C.warn : C.ok;
  const label = value >= 70 ? "Yuqori xavf" : value >= 40 ? "O'rta xavf" : "Past xavf";
  return (
    <div className="flex flex-col items-center" style={{ width: size }}>
      <svg width={size} height={size / 2 + 26} viewBox="0 0 160 100" aria-label={`Risk balli ${value}`}>
        <path d="M14 88 A66 66 0 0 1 146 88" fill="none" stroke="#eef1f6" strokeWidth="12" strokeLinecap="round" />
        <path
          d="M14 88 A66 66 0 0 1 146 88"
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`}
          style={{ transition: "stroke-dasharray .9s cubic-bezier(.22,1,.36,1)" }}
        />
        {[0, 25, 50, 75, 100].map((t) => {
          const a = Math.PI * (1 - t / 100);
          const x1 = 80 + Math.cos(a) * 54;
          const y1 = 88 - Math.sin(a) * 54;
          const x2 = 80 + Math.cos(a) * 48;
          const y2 = 88 - Math.sin(a) * 48;
          return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c3ccda" strokeWidth="1.5" />;
        })}
        <text x="80" y="78" textAnchor="middle" className="num" fontSize="30" fontWeight="600" fill={color}>
          {value}
        </text>
        <text x="80" y="94" textAnchor="middle" fontSize="9.5" letterSpacing="1.6" fill="#8b98ab">
          RISK BALLI
        </text>
      </svg>
      <span className="mt-0.5 text-[12.5px] font-semibold" style={{ color }}>
        {label}
      </span>
    </div>
  );
}

/** Dense horizontal bar list — used for consumption rankings. */
export function BarList({ data, unit = "sum" }: { data: { name: string; value: number; hint?: string }[]; unit?: "sum" | "count" }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <ul className="space-y-3">
      {data.map((d, i) => (
        <li key={d.name}>
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <span className="truncate text-[13px] text-ink">
              <span className="num mr-2 text-[11px] text-faint">{String(i + 1).padStart(2, "0")}</span>
              {d.name}
            </span>
            <span className="num shrink-0 text-[12.5px] font-semibold text-navy">
              {unit === "sum" ? shortSum(d.value) + " so'm" : d.value.toLocaleString("ru-RU")}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-line2">
            <div
              className="h-full rounded-full bg-navy500 transition-[width] duration-700"
              style={{ width: `${(d.value / max) * 100}%`, background: i === 0 ? C.navy : undefined }}
            />
          </div>
          {d.hint && <div className="mt-1 text-[11.5px] text-faint">{d.hint}</div>}
        </li>
      ))}
    </ul>
  );
}

/** Anomaly heatmap: department × month. */
export function Heatmap({ rows }: { rows: { name: string; cells: number[] }[] }) {
  const months = ["Sen", "Okt", "Noy", "Dek", "Yan", "Fev"];
  const color = (v: number) => {
    if (v === 0) return "bg-line2";
    if (v === 1) return "bg-infobg";
    if (v === 2) return "bg-navy200";
    if (v === 3) return "bg-warn/70";
    return "bg-bad/80";
  };
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[460px]">
        <div className="mb-1.5 grid grid-cols-[150px_repeat(6,1fr)] gap-1">
          <span />
          {months.map((m) => (
            <span key={m} className="label-xs text-center">
              {m}
            </span>
          ))}
        </div>
        {rows.map((r) => (
          <div key={r.name} className="mb-1 grid grid-cols-[150px_repeat(6,1fr)] items-center gap-1">
            <span className="truncate pr-2 text-[12px] text-muted">{r.name}</span>
            {r.cells.map((v, i) => (
              <div
                key={i}
                title={`${r.name} · ${months[i]}: ${v === 0 ? "anomalija yo'q" : v <= 2 ? "kam" : v === 3 ? "o'rta" : "yuqori"}`}
                className={`h-6 rounded-[3px] transition-transform duration-150 hover:scale-[1.08] ${color(v)}`}
              />
            ))}
          </div>
        ))}
        <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-faint">
          <span className="flex items-center gap-1.5">
            <i className="h-3 w-3 rounded-[2px] bg-line2" /> yo'q
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-3 w-3 rounded-[2px] bg-infobg" /> past
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-3 w-3 rounded-[2px] bg-warn/70" /> o'rta
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-3 w-3 rounded-[2px] bg-bad/80" /> yuqori
          </span>
        </div>
      </div>
    </div>
  );
}
