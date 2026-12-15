import Link from "next/link";
import { DemoRibbon } from "@/components/ui";
import { DemoRunner } from "./demo-runner";
import { SiteHeader } from "@/components/site-header";

export const metadata = { title: "Demo mode · Anchorline" };

export default function Demo() {
  return (
    <div className="min-h-screen bg-bg">
      <DemoRibbon />
      <SiteHeader demo active="demo" />
      <main className="mx-auto max-w-3xl px-5 pb-20 pt-12">
        <h1 className="text-[40px] leading-tight">Demo mode</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-ink-muted">
          The same code as the live pilot, run against a separate demo database with a simulated broker, recorded news, a scripted model and a fake mailbox. Nothing here touches Alpaca, Gemini or Gmail.
        </p>
        <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">
          A fast clock replays one trading day: pre-open reading, the 08:30 ET report, the 09:35 ET batch through the risk gate, an injected email, a rule-change email, a take-profit, the 15:50 ET flatten and end of day.
        </p>
        <p className="mt-5 text-[14px]">
          Watch it in: <Link href="/desk?demo=1" className="link">audit desk</Link> · <Link href="/desk/trades?demo=1" className="link">trades</Link> · <Link href="/desk/rules?demo=1" className="link">rules and inbox</Link> · <Link href="/family?demo=1" className="link">Family 07</Link> · <Link href="/brief?demo=1" className="link">board brief</Link>
        </p>
        <div className="mt-8 rounded-2xl bg-subtle p-6">
          <DemoRunner />
        </div>
      </main>
    </div>
  );
}
