"use client";

import { useEffect, type ReactNode } from "react";
import { X, Search, Check } from "lucide-react";
import { STATUS_LABEL, STATUS_TONE, type ReqStatus } from "@/lib/data";

export const cn = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

/* ------------------------------- surfaces ------------------------------- */

export function Card({
  children,
  className,
  flush,
  tone = "plain",
}: {
  children: ReactNode;
  className?: string;
  flush?: boolean;
  tone?: "plain" | "navy" | "warn";
}) {
  return (
    <section
      className={cn(
        "rounded-lg border transition-colors",
        tone === "navy" && "border-navy bg-navy text-white",
        tone === "warn" && "border-warn/30 bg-warnbg",
        tone === "plain" && "border-line bg-white",
        !flush && "p-4 sm:p-5",
        className
      )}
    >
      {children}
    </section>
  );
}

export function CardHead({
  title,
  sub,
  right,
  className,
}: {
  title: string;
  sub?: string;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-start justify-between gap-3", className)}>
      <div className="min-w-0">
        <h3 className="font-display text-[15px] leading-tight font-semibold text-ink">{title}</h3>
        {sub && <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{sub}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function PageHeader({
  title,
  desc,
  actions,
  eyebrow,
}: {
  title: string;
  desc?: string;
  actions?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="label-xs mb-1.5">{eyebrow}</div>}
        <h1 className="font-display text-[26px] leading-[1.1] font-semibold tracking-tight text-navy sm:text-[30px]">
          {title}
        </h1>
        {desc && <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-muted">{desc}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* -------------------------------- badges -------------------------------- */

type Tone = "ok" | "warn" | "bad" | "info" | "muted" | "navy";

const TONES: Record<Tone, string> = {
  ok: "bg-okbg text-ok border-ok/20",
  warn: "bg-warnbg text-warn border-warn/25",
  bad: "bg-badbg text-bad border-bad/20",
  info: "bg-infobg text-info border-info/20",
  muted: "bg-mist text-muted border-line",
  navy: "bg-navy text-white border-navy",
};

export function Badge({ children, tone = "muted", className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-0.5 text-[11px] leading-5 font-semibold whitespace-nowrap",
        TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ s, children }: { s?: ReqStatus; children?: ReactNode }) {
  const toneMap: Record<string, Tone> = {
    ok: "ok",
    warn: "warn",
    danger: "bad",
    info: "info",
    muted: "muted",
  };
  const tone = s ? toneMap[STATUS_TONE[s]] : "muted";
  return <Badge tone={tone}>{children ?? (s ? STATUS_LABEL[s] : "")}</Badge>;
}

export function LevelBadge({ level }: { level: "high" | "medium" | "low" }) {
  const map = {
    high: { t: "Yuqori", c: "bg-badbg text-bad border-bad/25" },
    medium: { t: "O'rta", c: "bg-warnbg text-warn border-warn/25" },
    low: { t: "Past", c: "bg-infobg text-info border-info/20" },
  } as const;
  return <span className={cn("rounded-[3px] border px-1.5 py-0.5 text-[11px] font-semibold", map[level].c)}>{map[level].t}</span>;
}

/* -------------------------------- buttons ------------------------------- */

export function Btn({
  children,
  onClick,
  variant = "outline",
  size = "md",
  type = "button",
  disabled,
  className,
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "outline" | "ghost" | "danger" | "ok" | "white";
  size?: "sm" | "md" | "lg";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  title?: string;
}) {
  const v = {
    primary: "bg-navy text-white hover:bg-navy700 border-navy",
    outline: "bg-white text-ink border-line hover:border-navy500 hover:text-navy500",
    ghost: "bg-transparent text-muted border-transparent hover:bg-line2 hover:text-ink",
    danger: "bg-bad text-white border-bad hover:bg-[#8f1d17]",
    ok: "bg-ok text-white border-ok hover:bg-[#12672f]",
    white: "bg-white text-navy border-white hover:bg-line2",
  }[variant];
  const s = { sm: "h-7 px-2.5 text-[12px]", md: "h-9 px-3.5 text-[13px]", lg: "h-11 px-5 text-[14px]" }[size];
  return (
    <button
      type={type}
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border font-medium transition-all duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45",
        v,
        s,
        className
      )}
    >
      {children}
    </button>
  );
}

/* -------------------------------- inputs -------------------------------- */

const fieldCls =
  "w-full rounded-[4px] border border-line bg-white px-3 py-2 text-[13.5px] text-ink placeholder:text-faint transition-colors focus:border-navy500 focus:outline-none";

export function Input({ className, ...p }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...p} className={cn(fieldCls, className)} />;
}

export function Textarea({ className, ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...p} className={cn(fieldCls, "min-h-24 resize-y leading-relaxed", className)} />;
}

export function Select({ className, children, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...p} className={cn(fieldCls, "cursor-pointer pr-8", className)}>
      {children}
    </select>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label-xs mb-1.5 block">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11.5px] text-faint">{hint}</span>}
    </label>
  );
}

export function SearchBox({
  value,
  onChange,
  placeholder = "Qidirish…",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(fieldCls, "py-1.5 pl-8 text-[13px]")}
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-faint hover:text-ink"
          aria-label="Tozalash"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; count?: number }[];
  className?: string;
}) {
  return (
    <div className={cn("inline-flex flex-wrap items-center gap-0.5 rounded-[5px] border border-line bg-white p-0.5", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "cursor-pointer rounded-[3px] px-2.5 py-1.5 text-[12.5px] font-medium transition-colors",
            value === o.value ? "bg-navy text-white" : "text-muted hover:bg-line2 hover:text-ink"
          )}
        >
          {o.label}
          {o.count !== undefined && (
            <span className={cn("num ml-1.5 text-[11px]", value === o.value ? "text-navy200" : "text-faint")}>{o.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

/* -------------------------------- overlay ------------------------------- */

export function Modal({
  open,
  onClose,
  title,
  sub,
  children,
  footer,
  width = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  sub?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", h);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center overflow-y-auto bg-navy/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-6">
      <div className="absolute inset-0" onClick={onClose} aria-hidden />
      <div className={cn("pop relative w-full rounded-t-xl border border-line bg-white shadow-2xl sm:rounded-lg", width)}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h3 className="font-display text-[16px] font-semibold text-navy">{title}</h3>
            {sub && <p className="mt-0.5 text-[12.5px] text-muted">{sub}</p>}
          </div>
          <button onClick={onClose} className="cursor-pointer rounded p-1 text-faint transition-colors hover:bg-line2 hover:text-ink" aria-label="Yopish">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[65vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-mist px-5 py-3 sm:rounded-b-lg">{footer}</div>}
      </div>
    </div>
  );
}

export function Drawer({
  open,
  onClose,
  title,
  sub,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  sub?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", h);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] bg-navy/40 backdrop-blur-[2px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden />
      <aside className="slide-left absolute top-0 right-0 flex h-full w-full flex-col border-l border-line bg-white shadow-2xl sm:w-[560px] lg:w-[620px]">
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            {title}
            {sub && <div className="mt-1 text-[12.5px] text-muted">{sub}</div>}
          </div>
          <button onClick={onClose} className="cursor-pointer rounded p-1 text-faint transition-colors hover:bg-line2 hover:text-ink" aria-label="Yopish">
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-mist px-5 py-3">{footer}</footer>}
      </aside>
    </div>
  );
}

/* --------------------------------- table -------------------------------- */

export function Table({ children, className, minWidth = 720 }: { children: ReactNode; className?: string; minWidth?: number }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <table className={cn("w-full border-collapse text-left", className)} style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function TH({ children, className, right }: { children?: ReactNode; className?: string; right?: boolean }) {
  return (
    <th
      className={cn(
        "label-xs border-b border-line bg-mist/70 px-3 py-2.5 font-semibold whitespace-nowrap",
        right && "text-right",
        className
      )}
    >
      {children}
    </th>
  );
}

export function TD({ children, className, right, mono }: { children?: ReactNode; className?: string; right?: boolean; mono?: boolean }) {
  return (
    <td
      className={cn(
        "border-b border-line2 px-3 py-2.5 align-middle text-[13px] text-ink",
        right && "text-right",
        mono && "num",
        className
      )}
    >
      {children}
    </td>
  );
}

export function TR({ children, onClick, className, active }: { children: ReactNode; onClick?: () => void; className?: string; active?: boolean }) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        "transition-colors",
        onClick && "cursor-pointer",
        onClick && "hover:bg-infobg/60",
        active && "bg-infobg",
        className
      )}
    >
      {children}
    </tr>
  );
}

/* --------------------------------- misc --------------------------------- */

export function Progress({ value, tone = "navy", height = 6 }: { value: number; tone?: "navy" | "ok" | "warn" | "bad"; height?: number }) {
  const c = { navy: "bg-navy500", ok: "bg-ok", warn: "bg-warn", bad: "bg-bad" }[tone];
  return (
    <div className="w-full overflow-hidden rounded-full bg-line2" style={{ height }}>
      <div
        className={cn("h-full rounded-full transition-[width] duration-700 ease-out", c)}
        style={{ width: `${Math.max(2, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function Empty({ title, desc, action, icon }: { title: string; desc?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-line bg-mist/60 px-6 py-12 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-faint">
        {icon ?? <Search className="h-4 w-4" />}
      </div>
      <p className="font-display text-[15px] font-semibold text-ink">{title}</p>
      {desc && <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-muted">{desc}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Avatar({ name, tone = "navy", size = 32 }: { name: string; tone?: "navy" | "ok" | "warn" | "bad"; size?: number }) {
  const bg = { navy: "bg-navy text-white", ok: "bg-okbg text-ok", warn: "bg-warnbg text-warn", bad: "bg-badbg text-bad" }[tone];
  const ini = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span
      className={cn("num inline-flex shrink-0 items-center justify-center rounded-full font-semibold", bg)}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {ini}
    </span>
  );
}

export function Timeline({ items }: { items: { at: string; label: string; by: string; note?: string }[] }) {
  return (
    <ol className="relative ml-1 border-l border-line pl-4">
      {items.map((h, i) => (
        <li key={i} className="relative pb-4 last:pb-0">
          <span
            className={cn(
              "absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white",
              i === items.length - 1 ? "bg-ok" : "bg-navy500"
            )}
          />
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-[13px] font-semibold text-ink">{h.label}</span>
            <span className="num text-[11.5px] text-faint">{new Date(h.at).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span>
          </div>
          <div className="text-[12px] text-muted">
            {h.by}
            {h.note && <span className="text-faint"> — {h.note}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Spark({ points, tone = "ok" }: { points: number[]; tone?: "ok" | "bad" | "navy" }) {
  const max = Math.max(...points, 1);
  const min = Math.min(...points);
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${(i / (points.length - 1)) * 100},${28 - ((p - min) / (max - min || 1)) * 24}`)
    .join(" ");
  const c = { ok: "#17803d", bad: "#b3261e", navy: "#1e4e8c" }[tone];
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-7 w-full" aria-hidden>
      <path d={path} fill="none" stroke={c} strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  );
}

export function Stat({
  label,
  value,
  sub,
  tone = "plain",
  icon,
  spark,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: "plain" | "ok" | "warn" | "bad" | "navy";
  icon?: ReactNode;
  spark?: number[];
}) {
  const border = {
    plain: "border-line",
    ok: "border-ok/30",
    warn: "border-warn/30",
    bad: "border-bad/30",
    navy: "border-navy",
  }[tone];
  const accent = { plain: "text-navy", ok: "text-ok", warn: "text-warn", bad: "text-bad", navy: "text-white" }[tone];
  return (
    <div className={cn("rounded-lg border bg-white p-4", border, tone === "navy" && "bg-navy")}>
      <div className="flex items-start justify-between gap-2">
        <span className={cn("label-xs", tone === "navy" && "text-navy200")}>{label}</span>
        {icon && <span className={cn("shrink-0", accent)}>{icon}</span>}
      </div>
      <div className={cn("num mt-2 text-[26px] leading-none font-semibold tracking-tight", accent, tone === "navy" && "text-white")}>
        {value}
      </div>
      {sub && <div className={cn("mt-1.5 text-[12px] leading-snug", tone === "navy" ? "text-navy200" : "text-muted")}>{sub}</div>}
      {spark && (
        <div className="mt-2 -mb-1">
          <Spark points={spark} tone={tone === "bad" ? "bad" : tone === "ok" ? "ok" : "navy"} />
        </div>
      )}
    </div>
  );
}

export function CheckRow({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-[13px] leading-relaxed">
      <span className={cn("mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full", ok ? "bg-okbg text-ok" : "bg-warnbg text-warn")}>
        <Check className="h-2.5 w-2.5" strokeWidth={3} />
      </span>
      <span className={ok ? "text-ink" : "text-warn"}>{children}</span>
    </li>
  );
}
