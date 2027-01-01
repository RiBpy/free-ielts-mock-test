import Link from "next/link";
import { SITE } from "@/lib/site";
import { ButtonLink } from "@/components/ui/Button";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/mock-test", label: "Listening tests" },
  { href: "/writing", label: "Writing samples" },
  { href: "/speaking", label: "Speaking samples" },
  { href: "/scoring", label: "How scoring works" },
  { href: "/reports", label: "My reports" },
];

export function SiteHeader() {
  return (
    // Sticky: --site-header-height in globals.css must match its height.
    <header data-site-header className="no-print sticky top-0 z-30 border-b border-line bg-surface">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2 focus:shadow"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span aria-hidden className="grid size-7 place-items-center rounded bg-accent-600 text-sm font-bold text-white">
            B
          </span>
          {SITE.name}
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm text-ink-soft hover:bg-canvas hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <ButtonLink href="/mock-test" size="sm">
            Start free test
          </ButtonLink>
        </div>
      </div>
      <nav aria-label="Main (mobile)" className="scrollbar-none relative flex gap-1 overflow-x-auto border-t border-line px-2 py-1 md:hidden">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className="shrink-0 rounded px-3 py-1.5 text-sm text-ink-soft hover:bg-canvas">
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
