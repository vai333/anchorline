import Link from "next/link";
import { overview } from "@/lib/views/data";
import { Status, Pct } from "@/components/ui";
import { SiteHeader } from "@/components/site-header";

export const dynamic = "force-dynamic";

const FACES = [
  { href: "/desk", title: "Audit desk", who: "Karthik, investment head", q: "Is it running and inside the rules?" },
  { href: "/family", title: "Family 07", who: "A family's point of contact", q: "Is our money safe?" },
  { href: "/brief", title: "Board brief", who: "Mr Anand, owner", q: "Are we up?" },
];

export default async function Home({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const demo = (await searchParams).demo === "1";
  let o: Awaited<ReturnType<typeof overview>> | undefined;
  try {
    o = await overview(demo ? "demo" : "public");
  } catch {
    o = undefined;
  }
  const q = demo ? "?demo=1" : "";
  const r = o?.rules;
  const LIMITS = [
    [`${r?.max_position_pct ?? 10}%`, "Most in any one stock"],
    [`${r?.cash_floor_pct ?? 10}%`, "Always kept in cash"],
    ["3 days", "Longest any holding is kept"],
    [`−${r?.halt_line_pct ?? 5}%`, "Everything is sold"],
  ];
  return (
    <div className="min-h-screen">
      <SiteHeader demo={demo} />

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-5 pb-20 pt-20 text-center sm:pt-28">
        <p className="inline-flex h-8 items-center gap-2 rounded-lg border border-line bg-surface pl-[3px] pr-3 text-[13px] font-medium">
          <span className="inline-flex h-6 items-center rounded-[5px] bg-subtle px-2 text-[11px] uppercase tracking-[0.06em]">Pilot</span>
          Anchorline Capital · paper trading
        </p>
        <h1 className="mx-auto mt-7 max-w-3xl text-[44px] leading-[1.05] sm:text-[64px]">Every paper trade is traced to one news item</h1>
        <p className="mx-auto mt-6 max-w-xl text-[18px] leading-relaxed text-ink-muted">
          …and checked by code before it reaches Alpaca. A $100,000 <b className="font-medium text-ink">paper</b> account. No real money, nobody awake at 2 am IST.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link href="/tour" className="inline-flex h-12 items-center rounded-xl border border-accent bg-accent px-5 text-[16px] text-on-accent">
            Take the 7-stop guided tour
          </Link>
          <Link href="/demo" className="inline-flex h-12 items-center rounded-xl border border-line bg-surface px-5 text-[16px] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-subtle">
            Replay a demo day
          </Link>
        </div>
        <p className="mt-3 text-[13px] text-ink-muted">The tour takes about 3 minutes, on demo data.</p>
        {o && (
          <p className="mt-8 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] text-ink-muted">
            <Status word={o.mode} />
            <span className="tnum">Portfolio <Pct v={o.returnPct} words={false} /></span>
            <span aria-hidden>·</span>
            <span className="tnum">SPY <Pct v={o.spyReturnPct} words={false} /></span>
            <span aria-hidden>·</span>
            <span className="tnum">{o.completed} of 20 trades completed</span>
          </p>
        )}
      </section>

      {/* Limits */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="rounded-3xl bg-subtle px-6 py-12 sm:px-12 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div>
              <h2 className="font-display text-[36px] leading-[1.08] sm:text-[44px]">What it will not do</h2>
              <p className="mt-4 max-w-md text-[16px] leading-relaxed text-ink-muted">
                Go all in on the hottest stock. Before and during each US session it reads company news and SEC filings, and a deterministic risk gate approves or refuses every order.
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              {LIMITS.map(([v, label]) => (
                <div key={label} className="rounded-2xl bg-surface p-6 [box-shadow:inset_0_0_0_1px_var(--line)]">
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-display text-[36px] leading-none">{v}</dd>
                  <dd className="mt-3 text-[14px] text-ink-muted">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Three views */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="text-center font-display text-[36px] leading-tight sm:text-[44px]">Three views of one system</h2>
        <p className="mx-auto mt-3 max-w-lg text-center text-[16px] text-ink-muted">Each answers one person&apos;s first question.</p>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {FACES.map((f) => (
            <Link key={f.href} href={`${f.href}${q}`} className="group flex flex-col rounded-2xl border border-line bg-surface p-6 transition-shadow hover:[box-shadow:var(--shadow-pop)]">
              <span className="text-[13px] text-ink-muted">{f.who}</span>
              <span className="mt-2 font-display text-[24px] leading-tight">
                {f.title} <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
              </span>
              <span className="mt-3 text-[15px]">“{f.q}”</span>
              {o && (
                <span className="mt-auto border-t border-line pt-4 text-[13px] text-ink-muted tnum [margin-top:1.5rem]">
                  {f.href === "/desk"
                    ? `${o.mode.replace("_", " ")} · largest position ${o.largestPct.toFixed(1)}% of a ${o.rules.max_position_pct}% cap`
                    : f.href === "/family"
                      ? `Family 07 holds 700 units · NAV $${o.nav.toFixed(4)}`
                      : `${o.returnPct >= 0 ? "+" : "−"}${Math.abs(o.returnPct).toFixed(2)}% since $100,000`}
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-[13px] text-ink-muted">
          <span className="font-display text-[16px] text-ink">Anchorline</span>
          <nav className="flex flex-wrap gap-5" aria-label="Footer">
            <Link href="/tour" className="hover:text-ink">Guided tour</Link>
            <Link href="/demo" className="hover:text-ink">Demo mode</Link>
            <Link href="/api/health" className="hover:text-ink">System health</Link>
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
