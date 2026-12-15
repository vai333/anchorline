import Link from "next/link";

/** Floating, translucent top navigation for the public pages (Cal.com style). */
export function SiteHeader({ demo = false, active }: { demo?: boolean; active?: "desk" | "family" | "brief" | "demo" }) {
  const q = demo ? "?demo=1" : "";
  const link = (key: typeof active, href: string, label: string, extra = "") => (
    <Link
      href={href}
      aria-current={active === key ? "page" : undefined}
      className={`rounded-lg px-3 py-2 transition-colors hover:bg-subtle ${active === key ? "text-ink" : "text-ink-muted hover:text-ink"} ${extra}`}
    >
      {label}
    </Link>
  );
  return (
    <div className="sticky top-0 z-40 px-4 pt-3">
      <header className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl bg-[var(--nav)] pl-5 pr-2 backdrop-blur-xl backdrop-saturate-150 [box-shadow:inset_0_0_0_1px_var(--line)]">
        <Link href={`/${q}`} className="font-display text-[20px] font-bold">
          Anchorline
        </Link>
        <nav className="flex items-center gap-0.5 text-[14px] font-medium" aria-label="Main">
          {link("desk", `/desk${q}`, "Audit desk", "hidden sm:inline-block")}
          {link("family", `/family${q}`, "Family 07", "hidden sm:inline-block")}
          {link("brief", `/brief${q}`, "Board brief", "hidden sm:inline-block")}
          <Link href="/tour" className="ml-2 rounded-[10px] border border-accent bg-accent px-3.5 py-2 text-on-accent">
            Take the tour
          </Link>
        </nav>
      </header>
    </div>
  );
}
