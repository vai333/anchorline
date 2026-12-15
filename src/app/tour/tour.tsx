"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Guided tour (7 stops). Each stop shows the real page, live, beside a note on
 * what to look at. It uses the demo data so every screen has something in it.
 * Keyboard: left/right arrows move between stops.
 */
type Stop = { n: number; who: string; question: string; path: string; title: string; body: string[]; look: string[] };

const STOPS: Stop[] = [
  {
    n: 1,
    who: "The problem",
    question: "Why does this exist?",
    path: "/?demo=1",
    title: "Two analyst-hours before every US open, with no record of why",
    body: [
      "Anchorline Capital, a Coimbatore family office for 14 families, pays an analyst about 2 hours before every US open to pick trades. Nobody writes down why, or which sources were right. The market opens at 20:00 IST and closes at 02:30 IST, so nobody is awake to step in.",
      "This pilot tests whether an unattended system can do that work on $100,000 of paper money, inside hard rules, with an audit trail the committee can check.",
    ],
    look: ["The headline is the promise: every trade traced to one news item, checked by code.", "“What it will not do” is the committee's choice: no all-in bets."],
  },
  {
    n: 2,
    who: "Karthik, investment head",
    question: "Is it running and inside the rules?",
    path: "/desk?demo=1",
    title: "The audit desk opens with a verdict, not a dashboard",
    body: [
      "The first sentence answers Karthik's question with live numbers: largest position against its 10% cap, cash against its 10% floor, drawdown against the −3% pause line.",
      "The top bar is always there: the mode word (LIVE, PAUSED, EXITS ONLY, HALTED), the rule version, IST and ET clocks, the next scheduled job, trades completed out of 20, and a drawdown meter with the −3% and −5% lines drawn on it.",
    ],
    look: ["Meters show each limit as a line, so a breach is visible before it happens.", "Exceptions (rule hits, losses, high-score rejections) are listed before routine trades."],
  },
  {
    n: 3,
    who: "Karthik",
    question: "Why was each trade made?",
    path: "/desk/trades?demo=1",
    title: "Every trade carries its evidence",
    body: [
      "Each row is one paper trade with its own id (AL-MMDD-seq), the same id the order carries at Alpaca. Open any row for its evidence card: the headline, a working link, the exact sentence the model quoted, the score breakdown, the source's trust, every rule check in gate order, and the timeline from news to fill to exit.",
      "The AI only reads the news. Code checks that the quoted sentence really appears in the article, then scores, sizes and gates the order. A trade can't exist without a stored news item; the database itself refuses one.",
    ],
    look: ["Click a trade id to open its evidence card.", "“Every rule check, in gate order” lists all ~20 checks it passed."],
  },
  {
    n: 4,
    who: "Karthik",
    question: "What did it skip, and why?",
    path: "/desk/signals?demo=1",
    title: "Skips are part of the record",
    body: [
      "Every news item ends with exactly one outcome and one reason: duplicate, not tradable, stale, already priced in, below the 0.60 score threshold, blocked by a rule, and so on.",
      "Skipped signals still teach the system: at the next close their outcome counts half as much as a real trade towards the source's trust score.",
    ],
    look: ["Filter by reason with the chips at the top.", "High-score rejections are pinned first, because those are the ones worth questioning."],
  },
  {
    n: 5,
    who: "Karthik",
    question: "Did it follow my email?",
    path: "/desk/rules?demo=1",
    title: "Rules change by email, inside a safety envelope",
    body: [
      "Karthik emails the pilot mailbox in plain English. A model reads the email into a fixed schema, and code decides: a tighter rule applies at once (open positions are trimmed), a looser one only to new orders, and nothing can loosen the envelope (paper only, no margin, no shorts, at most 20% in a stock, cash at least 5%, halt no looser than −10%). Every email gets a reply within 10 minutes naming the new rule version.",
      "Only Karthik's address, with SPF or DKIM passing, counts. Anything else is quarantined with no reply. In the demo, an injected email asking for 50% in one stock was quarantined, and “Max 5% per stock” became rule version 2.",
    ],
    look: ["The version history is shown as diffs (old → new).", "Each email shows how it was read, the outcome and the reply sent."],
  },
  {
    n: 6,
    who: "A family's point of contact",
    question: "Is our money safe?",
    path: "/family?demo=1",
    title: "Plain words for the families",
    body: [
      "Family 07 (a sample family) sees its share of the pool in dollars, its change since the start, and the US market index beside it. Each protection is shown beside today's live value: the 10% cap next to today's largest position, the cash floor next to today's cash.",
      "The pool is unit-accounted like a fund: 10,000 units at $10.00, so every family's share moves with the whole.",
    ],
    look: ["Built for a phone screen.", "No tickers without names, no costs, no jargon."],
  },
  {
    n: 7,
    who: "Mr Anand, owner",
    question: "Are we up?",
    path: "/brief?demo=1",
    title: "One sentence, four numbers, and the hottest news",
    body: [
      "Mr Anand wanted to go all in on the hottest stock. The brief answers him directly: it opens with whether we're up and by how much against SPY, then shows the day's highest-scored news and exactly what the system did with it, either a capped position or the rule that stopped it.",
      "That's the committee's decision in one panel: keep his goal of acting fast on the biggest news, but through many small, news-tied positions behind a code gate.",
    ],
    look: ["“Today's hottest news and what we did” is the answer to “all in”.", "Every number carries its reference: the start value, the stop line, SPY, the 20-trade target."],
  },
];

export function Tour() {
  const [i, setI] = useState(0);
  const s = STOPS[i]!;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((x) => Math.min(STOPS.length - 1, x + 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div className="grid min-h-screen lg:h-screen lg:grid-cols-[440px_1fr]">
      <aside className="flex flex-col border-b border-line bg-surface p-8 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-display text-[20px] font-bold">Anchorline</span>
          <span className="text-[13px] text-ink-muted">guided tour</span>
        </Link>
        <ol className="mt-8 flex gap-1" aria-label="Tour progress">
          {STOPS.map((x, k) => (
            <li key={x.n}>
              <button type="button" onClick={() => setI(k)} aria-label={`Stop ${x.n}: ${x.question}`} aria-current={k === i ? "step" : undefined} className={`h-1 w-8 rounded-full transition-colors ${k <= i ? "bg-ink" : "bg-line"}`} />
            </li>
          ))}
        </ol>
        <p className="mt-6 text-[13px] text-ink-muted">
          Stop {s.n} of {STOPS.length} · {s.who}
        </p>
        <p className="mt-1 text-[15px] font-medium">“{s.question}”</p>
        <h1 className="mt-4 text-[30px] leading-[1.1]">{s.title}</h1>
        <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink-muted">
          {s.body.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <h2 className="mt-6 text-[13px] font-semibold">Look at</h2>
        <ul className="mt-2 space-y-2 rounded-xl bg-subtle p-4 text-[14px]">
          {s.look.map((l) => (
            <li key={l}>→ {l}</li>
          ))}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-2 pt-8">
          <button type="button" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} className="rounded-[10px] border border-line bg-surface px-3.5 py-2 text-[14px] font-medium disabled:opacity-40">
            ← Back
          </button>
          <Link href={s.path} className="link text-[13px] text-ink-muted">Open this page on its own</Link>
          {i < STOPS.length - 1 ? (
            <button type="button" onClick={() => setI(i + 1)} className="rounded-[10px] border border-accent bg-accent px-4 py-2 text-[14px] text-on-accent">
              Next →
            </button>
          ) : (
            <Link href="/demo" className="rounded-[10px] border border-accent bg-accent px-4 py-2 text-[14px] text-on-accent">
              Replay a demo day →
            </Link>
          )}
        </div>
        <p className="mt-4 text-[12px] leading-relaxed text-ink-muted">These screens show demo data (simulated broker, recorded news). Remove “?demo=1” from any link to see the live paper account.</p>
      </aside>
      <section className="relative min-h-[70vh] bg-subtle p-4 lg:p-8" aria-label={`Live preview of ${s.path}`}>
        <div className="flex h-full min-h-[70vh] flex-col overflow-hidden rounded-xl bg-surface [box-shadow:var(--shadow-pop)]">
          <div className="flex h-9 shrink-0 items-center gap-1.5 border-b border-line px-3.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" /><span className="h-2.5 w-2.5 rounded-full bg-line-strong" /><span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
            <span className="mx-auto rounded-md bg-subtle px-3 py-0.5 font-mono text-[11px] text-ink-muted">{s.path}</span>
          </div>
          <iframe key={s.path} src={s.path} title={`Live preview: ${s.title}`} className="w-full flex-1 border-0" />
        </div>
      </section>
    </div>
  );
}
