import Link from "next/link";
import { overview, trades, signals, schemaFrom } from "@/lib/views/data";
import { DeskShell, FeedBanner } from "@/components/desk-shell";
import { Card, Meter, Pct, Money, When, Mono, Status, Empty, Th, Td, reasonLabel } from "@/components/ui";
import { ValueChart } from "@/components/charts";
import { AdminActions } from "@/components/admin-actions";
import { etDate, etToUtc } from "@/lib/time";
import { deskVerdict } from "@/lib/views/verdicts";

export const dynamic = "force-dynamic";
export const metadata = { title: "Today · Anchorline audit desk" };

export default async function Today({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const schema = schemaFrom(await searchParams);
  const [o, all, sig] = await Promise.all([overview(schema), trades(schema), signals(schema)]);
  const dayStart = etToUtc(etDate(new Date()), "00:00");
  const today = all.filter((t) => new Date(t.entry_at ?? 0) >= dayStart || new Date(t.exit_at ?? 0) >= dayStart || t.state === "SUBMITTED" || t.state === "PROPOSED");
  const exceptions = [
    ...all.filter((t) => t.state === "GATE_REJECTED").slice(0, 5).map((t) => ({ k: t.id, text: `${t.id} ${t.symbol} refused by ${t.reject_rule}`, href: `/desk/trades/${t.id}` })),
    ...all.filter((t) => t.state === "CLOSED" && (t.return_pct ?? 0) < 0).slice(0, 5).map((t) => ({ k: `${t.id}l`, text: `${t.id} ${t.symbol} lost ${t.return_pct?.toFixed(2)}% (${reasonLabel(t.exit_reason)})`, href: `/desk/trades/${t.id}` })),
    ...sig.rows.filter((r) => r.state === "SKIPPED" && (r.score ?? 0) >= 0.6).slice(0, 5).map((r) => ({ k: `s${r.id}`, text: `High-score signal ${r.symbols?.[0] ?? ""} (${r.score?.toFixed(2)}) skipped: ${reasonLabel(r.reason_code)}`, href: `/desk/signals` })),
  ];
  const q = schema === "demo" ? "?demo=1" : "";
  return (
    <DeskShell o={o} schema={schema} active="Today">
      <FeedBanner feeds={o.feeds} />
      {(() => {
        const v = deskVerdict(o);
        const dot = v.tone === "ok" ? "bg-positive" : v.tone === "warn" ? "bg-warning" : "bg-negative";
        return (
          <section className="mb-6 rounded-xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold">Running and inside the rules?</h2>
            </div>
            <p className="mt-2 flex gap-2.5 text-[15px] leading-relaxed">
              <span className={`mt-[9px] h-2 w-2 shrink-0 rounded-full ${dot}`} aria-hidden />
              <span>{v.text}</span>
            </p>
          </section>
        );
      })()}

      <dl className="mb-6 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-surface md:grid-cols-4">
        {[
          ["Portfolio", <Money key="a" v={o.equity} />, <>started at <Money v={o.equityStart} digits={0} /></>],
          ["Return", <Pct key="b" v={o.returnPct} />, <>pause at −{o.rules.pause_line_pct}%, halt at −{o.rules.halt_line_pct}%</>],
          ["SPY, same days", <Pct key="c" v={o.spyReturnPct} />, "the baseline to beat"],
          ["Completed trades", <span key="d" className="tnum">{o.completed}</span>, <>of 20 needed by {o.windowEnd}</>],
        ].map(([label, value, sub], i) => (
          <div key={i} className={`p-5 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""} border-line`}>
            <dt className="text-[13px] text-ink-muted">{label}</dt>
            <dd className="mt-2 text-[24px] font-semibold leading-none tracking-[-0.02em]">{value}</dd>
            <dd className="mt-2 text-[12px] text-ink-muted">{sub}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Is the portfolio beating SPY bought with the same money?" className="lg:col-span-2">
          <ValueChart data={o.series.map((p) => ({ date: p.date, value: p.equity, spy: p.spy }))} start={o.equityStart} />
        </Card>
        <Card title="Limits" description="Hard limits, checked by code on every order.">
          <div className="space-y-5">
            <Meter label="Cash (floor 10%)" value={o.cashPct} max={100} unit="%" warnAt={12} invert marks={[{ at: o.rules.cash_floor_pct, label: `${o.rules.cash_floor_pct}% floor` }]} />
            <Meter label="Largest position (cap 10%)" value={o.largestPct} max={12} unit="%" warnAt={o.rules.max_position_pct * 0.9} marks={[{ at: o.rules.entry_position_pct, label: `${o.rules.entry_position_pct}% entry` }, { at: o.rules.max_position_pct, label: `${o.rules.max_position_pct}% cap` }]} />
            <div className="flex items-baseline justify-between border-t border-line pt-4 text-[13px]">
              <span className="text-ink-muted">Model cost today</span>
              <span className="tnum"><b>${o.costTodayUsd.toFixed(4)}</b> <span className="text-ink-muted">of $5.00 · {o.callsToday} calls</span></span>
            </div>
          </div>
          <div className="mt-5 border-t border-line pt-5">
            {schema === "public" ? (
              <AdminActions mode={o.mode} openPositions={o.positions.length} openOrders={all.filter((t) => t.state === "SUBMITTED").length} ruleVersion={o.ruleVersion} />
            ) : (
              <p className="text-[13px] text-ink-muted">Admin actions are disabled in demo mode.</p>
            )}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Exceptions first" description="Refusals, losses and skipped strong signals.">
          {exceptions.length ? (
            <ul className="-my-2 divide-y divide-line text-[14px]">
              {exceptions.map((e) => (
                <li key={e.k} className="flex gap-2.5 py-2.5">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-warning" aria-hidden />
                  <Link href={`${e.href}${q}`} className="link">{e.text}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No rule hits, losses or high-score rejections.</Empty>
          )}
        </Card>
        <Card title="Today's orders" className="lg:col-span-2" flush={today.length > 0}>
          {today.length ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr><Th>Trade</Th><Th>Stock</Th><Th>Status</Th><Th right>Size</Th><Th right>Result vs SPY</Th><Th>Reason</Th></tr>
                </thead>
                <tbody>
                  {today.map((t) => (
                    <tr key={t.id} className="hover:bg-subtle/50">
                      <Td><Link href={`/desk/trades/${t.id}${q}`} className="link"><Mono>{t.id}</Mono></Link></Td>
                      <Td><Mono>{t.symbol}</Mono></Td>
                      <Td>{t.state.replace("_", " ")}{t.reject_rule ? ` (${t.reject_rule})` : ""}</Td>
                      <Td right>{t.size_pct?.toFixed(1)}%</Td>
                      <Td right>{t.return_pct === null ? "open" : <><Pct v={t.return_pct} words={false} /> vs <Pct v={t.spy_return_pct} words={false} /></>}</Td>
                      <Td className="max-w-[340px] text-ink-muted">{t.headline}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty>
              QUIET DAY so far: no orders today. {sig.counts.length ? `Skipped by reason: ${sig.counts.slice(0, 5).map((c) => `${reasonLabel(c.r)} ${c.n}`).join(", ")}.` : ""}
            </Empty>
          )}
        </Card>
      </div>
      <p className="mt-6 text-[12px] text-ink-muted">Updated <When at={new Date()} /> · window {o.windowStart} to {o.windowEnd}</p>
    </DeskShell>
  );
}
