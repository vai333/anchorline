import type { ReactNode } from "react";
import { dual, dualWithDate } from "@/lib/time";

/** Shared presentational pieces (PRD §10 UX principles), in a Cal.com-style visual language. Server-safe. */

export function Card({ title, description, children, className = "", action, flush = false }: { title?: ReactNode; description?: ReactNode; children: ReactNode; className?: string; action?: ReactNode; flush?: boolean }) {
  return (
    <section className={`overflow-hidden rounded-xl border border-line bg-surface ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-3 px-5 pt-5">
          <div>
            {title && <h2 className="text-[15px] font-semibold text-ink">{title}</h2>}
            {description && <p className="mt-0.5 text-[13px] text-ink-muted">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={flush ? "mt-4" : "p-5"}>{children}</div>
    </section>
  );
}

const MODE_ICON: Record<string, string> = { LIVE: "●", PAUSED: "❚❚", EXITS_ONLY: "↘", HALTED: "■", "QUIET DAY": "○", "DEMO DATA": "◆" };
const MODE_TONE: Record<string, string> = {
  LIVE: "bg-positive/10 text-positive",
  PAUSED: "bg-warning/10 text-warning",
  EXITS_ONLY: "bg-warning/10 text-warning",
  HALTED: "bg-negative/10 text-negative",
};

/** Status is a word plus an icon, never colour alone (UX principle 4). */
export function Status({ word, className = "" }: { word: string; className?: string }) {
  const w = word.replace("_", " ");
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-[12px] font-medium ${MODE_TONE[word] ?? "bg-subtle text-ink"} ${className}`}>
      <span aria-hidden className="text-[9px]">{MODE_ICON[word] ?? MODE_ICON[w] ?? "•"}</span>
      {w}
    </span>
  );
}

const MINUS = "−";
/** Signed percentage with a word (gains and losses always carry a sign and a word). */
export function Pct({ v, digits = 2, words = true }: { v: number | null | undefined; digits?: number; words?: boolean }) {
  if (v === null || v === undefined || !Number.isFinite(v)) return <span className="text-ink-muted">n/a</span>;
  const a = Math.abs(v).toFixed(digits);
  if (Number(a) === 0) return <span className="tnum">0.{"0".repeat(digits)}%</span>;
  const up = v > 0;
  return (
    <span className={`tnum ${up ? "text-positive" : "text-negative"}`}>
      {up ? "+" : MINUS}
      {a}%{words && <span className="ml-1 text-[12px] font-normal">{up ? "up" : "down"}</span>}
    </span>
  );
}

export const money = (x: number | null | undefined, digits = 2) =>
  x === null || x === undefined ? "n/a" : `$${x.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;

export function Money({ v, digits = 2 }: { v: number | null | undefined; digits?: number }) {
  return <span className="tnum">{money(v, digits)}</span>;
}

/** Two clocks everywhere (UX principle 5). */
export function When({ at, withDate = true }: { at: Date | string | null | undefined; withDate?: boolean }) {
  if (!at) return <span className="text-ink-muted">n/a</span>;
  const d = typeof at === "string" ? new Date(at) : at;
  return (
    <time dateTime={d.toISOString()} className="tnum whitespace-nowrap">
      {withDate ? dualWithDate(d) : dual(d)}
    </time>
  );
}

export function Mono({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[13px]">{children}</span>;
}

/**
 * A value drawn against its limit lines, so a breach is visible before it happens (UX principle 6).
 * `marks` are labelled lines on the same 0..max scale.
 */
export function Meter({ label, value, max, marks, unit = "%", warnAt, invert = false }: { label: string; value: number; max: number; marks: { at: number; label: string }[]; unit?: string; warnAt?: number; invert?: boolean }) {
  const clamp = (x: number) => Math.max(0, Math.min(100, (x / max) * 100));
  const bad = warnAt !== undefined && (invert ? value <= warnAt : value >= warnAt);
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2 text-[13px]">
        <span className="text-ink-muted">{label}</span>
        <span className={`tnum font-medium ${bad ? "text-warning" : "text-ink"}`}>
          {value.toFixed(2)}
          {unit}
          {bad && <span className="ml-1 text-[12px]">near limit</span>}
        </span>
      </div>
      <div className="relative h-1.5 rounded-full bg-subtle" role="meter" aria-label={label} aria-valuenow={Number(value.toFixed(2))} aria-valuemin={0} aria-valuemax={max}>
        <div className={`h-1.5 rounded-full ${bad ? "bg-warning" : "bg-ink"}`} style={{ width: `${clamp(value)}%` }} />
        {marks.map((m) => (
          <div key={m.label} className="absolute top-[-3px] h-3 w-px bg-negative" style={{ left: `${clamp(m.at)}%` }} title={m.label} />
        ))}
      </div>
      <div className="relative mt-1.5 h-4 text-[11px] text-ink-muted">
        {marks.map((m) => (
          <span key={m.label} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${clamp(m.at)}%` }}>
            {m.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Stat({ label, children, sub }: { label: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-5">
      <div className="text-[13px] text-ink-muted">{label}</div>
      <div className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.02em] tnum">{children}</div>
      {sub && <div className="mt-2 text-[12px] text-ink-muted">{sub}</div>}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-lg bg-subtle px-5 py-8 text-center text-[14px] leading-relaxed text-ink-muted">{children}</p>;
}

export function DemoRibbon() {
  return (
    <div className="bg-ink px-4 py-2 text-center text-[12px] font-medium text-bg" role="status">
      <span className="text-warning-bg">◆</span> DEMO DATA <span className="opacity-60">· simulated broker, recorded news, fast clock · no real orders</span>
    </div>
  );
}

export function Th({ children, right = false }: { children: ReactNode; right?: boolean }) {
  return <th className={`whitespace-nowrap border-b border-line bg-subtle/60 px-4 py-2.5 text-[12px] font-medium text-ink-muted first:pl-5 last:pr-5 ${right ? "text-right" : "text-left"}`}>{children}</th>;
}
export function Td({ children, right = false, className = "" }: { children: ReactNode; right?: boolean; className?: string }) {
  return <td className={`border-b border-line px-4 py-3 align-top text-[14px] first:pl-5 last:pr-5 [tr:last-child_&]:border-b-0 ${right ? "text-right tnum" : ""} ${className}`}>{children}</td>;
}

export const reasonLabel = (r: string | null | undefined) => (r ? r.replace(/_/g, " ") : "");
