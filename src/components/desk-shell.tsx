import Link from "next/link";
import type { ReactNode } from "react";
import type { Overview, Schema } from "@/lib/views/data";
import { nextJob } from "@/lib/views/data";
import { Status, Meter, DemoRibbon, When } from "./ui";
import { Clocks } from "./clock";

/* Small line icons (24px grid, stroke-based) for the sidebar. */
const ICON: Record<string, ReactNode> = {
  Today: <path d="M3 12h4l3 8 4-16 3 8h4" />,
  Trades: <path d="M7 4v16M7 4 3 8M7 4l4 4M17 20V4m0 16-4-4m4 4 4-4" />,
  Signals: <path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16M5 19h.01" />,
  "Rules and inbox": <path d="M4 6h16v12H4zM4 7l8 6 8-6" />,
  Sources: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9Z" />,
  "Costs and health": <path d="M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.4 8.8 11.4 8.8 11.4s8.8-6 8.8-11.4Z" />,
};
const Icon = ({ name }: { name: string }) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {ICON[name]}
  </svg>
);

const TABS = [
  ["", "Today", "Is it running and inside the rules?"],
  ["/trades", "Trades", "Every trade, the news behind it, and how it ended."],
  ["/signals", "Signals", "Every news item read, and why most were skipped."],
  ["/rules", "Rules and inbox", "The live rule set and the emails that changed it."],
  ["/sources", "Sources", "How far each news source can be trusted."],
  ["/health", "Costs and health", "Scheduled jobs, model spend and errors."],
] as const;

/** Karthik's audit desk frame (PRD §10): persistent status (sidebar) and screen navigation, Cal.com app layout. */
export function DeskShell({ o, schema, active, children }: { o: Overview; schema: Schema; active: string; children: ReactNode }) {
  const q = schema === "demo" ? "?demo=1" : "";
  const nj = nextJob();
  const tab = TABS.find((t) => t[1] === active);
  const nav = (mobile: boolean) =>
    TABS.map(([path, label]) => (
      <Link
        key={label}
        href={`/desk${path}${q}`}
        aria-current={active === label ? "page" : undefined}
        className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-[14px] font-medium transition-colors ${
          active === label ? "bg-surface text-ink shadow-[0_0_0_1px_var(--line),0_1px_2px_rgba(0,0,0,0.04)]" : "text-ink-muted hover:bg-surface hover:text-ink"
        } ${mobile ? "shrink-0" : ""}`}
      >
        <Icon name={label} />
        {label}
      </Link>
    ));
  const drawdown = <Meter label="Drawdown from start" value={-o.drawdownPct} max={6} unit="%" warnAt={2} marks={[{ at: 3, label: "−3% pause" }, { at: 5, label: "−5% halt" }]} />;

  return (
    <div className="min-h-screen bg-bg">
      {schema === "demo" && <DemoRibbon />}
      <div className="lg:flex">
        {/* Sidebar (desktop) */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-subtle/50 px-3 pb-4 pt-5 lg:flex">
          <Link href={`/${q}`} className="px-3">
            <span className="font-display text-[22px] font-bold">Anchorline</span>
            <span className="mt-0.5 block text-[12px] text-ink-muted">Audit desk{schema === "demo" ? " · demo data" : ""}</span>
          </Link>
          <nav className="mt-6 flex flex-col gap-0.5" aria-label="Audit desk screens">
            {nav(false)}
          </nav>
          <div className="mt-auto space-y-3">
            <div className="space-y-3 rounded-xl border border-line bg-surface p-3.5 text-[12px]">
              <div className="flex items-center justify-between">
                <Status word={o.mode} />
                <span className="text-ink-muted">
                  Rules <span className="font-mono text-ink">v{o.ruleVersion}</span>
                </span>
              </div>
              {drawdown}
              <dl className="space-y-1.5 border-t border-line pt-3 text-ink-muted">
                <div className="flex justify-between gap-2">
                  <dt>Completed</dt>
                  <dd className="tnum text-ink">
                    <b>{o.completed}</b> of 20
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Now</dt>
                  <dd className="text-ink"><Clocks /></dd>
                </div>
                <div>
                  <dt>Next</dt>
                  <dd className="mt-0.5 text-ink">{nj.name} · <When at={nj.at} withDate={false} /></dd>
                </div>
              </dl>
            </div>
            <div className="flex gap-3 px-3 text-[12px] text-ink-muted">
              <Link href={`/brief${q}`} className="hover:text-ink">Board brief</Link>
              <Link href={`/family${q}`} className="hover:text-ink">Family 07</Link>
              <Link href="/tour" className="hover:text-ink">Tour</Link>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Top bar (mobile and tablet) */}
          <div className="border-b border-line bg-subtle/50 px-4 pb-3 pt-4 lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <Link href={`/${q}`} className="font-display text-[20px] font-bold">Anchorline</Link>
              <div className="flex items-center gap-3 text-[12px] text-ink-muted">
                <span className="tnum">Completed <b className="text-ink">{o.completed}</b> of 20</span>
                <Status word={o.mode} />
              </div>
            </div>
            <nav className="-mx-1 mt-3 flex gap-1 overflow-x-auto px-1" aria-label="Audit desk screens (compact)">
              {nav(true)}
            </nav>
            <div className="mt-3">{drawdown}</div>
          </div>

          <main className="mx-auto max-w-6xl px-5 py-8 lg:px-10 lg:py-10">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-[28px] leading-tight">{tab?.[1] ?? active}</h1>
                {tab && <p className="mt-1 text-[14px] text-ink-muted">{tab[2]}</p>}
              </div>
            </div>
            {o.mode !== "LIVE" && (
              <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-subtle px-4 py-3 text-[13px]">
                <Status word={o.mode} />
                <span>
                  {o.modeReason}. No new entries; exits, stops and reports continue{o.mode === "HALTED" ? " (all positions were sold)" : ""}.
                </span>
              </div>
            )}
            {children}
            <footer className="mt-12 border-t border-line pt-5 text-[12px] text-ink-muted">Paper trading only (Alpaca paper). Read-only by link; Pause, Resume and Halt need the admin passcode.</footer>
          </main>
        </div>
      </div>
    </div>
  );
}

export function FeedBanner({ feeds }: { feeds: { news: Date | null; edgar: Date | null } }) {
  const late = (d: Date | null) => !d || Date.now() - new Date(d).getTime() > 30 * 60_000;
  const items = [
    ["News feed", feeds.news],
    ["SEC EDGAR feed", feeds.edgar],
  ].filter(([, d]) => late(d as Date | null)) as [string, Date | null][];
  if (!items.length) return null;
  return (
    <div className="mb-6 flex flex-wrap items-start gap-x-3 gap-y-1 rounded-xl border border-warning/30 bg-warning/5 px-4 py-3 text-[13px]" role="alert">
      <b className="text-warning">⚠ DEGRADED</b>
      <span>
        {items.map(([n, d]) => (
          <span key={n} className="mr-3">
            {n} last succeeded <When at={d} />.
          </span>
        ))}
        <span className="text-ink-muted">Trading continues on the feeds that work; see Costs and health.</span>
      </span>
    </div>
  );
}
