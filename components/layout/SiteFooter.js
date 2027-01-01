import Link from "next/link";
import { SITE } from "@/lib/site";

const LINKS = [
  { href: "/mock-test", label: "Listening tests" },
  { href: "/writing", label: "Writing samples" },
  { href: "/speaking", label: "Speaking samples" },
  { href: "/about", label: "About" },
  { href: "/scoring", label: "How scoring works" },
  { href: "/privacy", label: "Privacy and local data" },
  { href: "/about#disclaimer", label: "Disclaimer" },
];

export function SiteFooter() {
  return (
    <footer className="no-print mt-20 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto]">
        <div className="max-w-xl space-y-3">
          <p className="font-semibold">{SITE.name}</p>
          <p className="text-sm leading-6 text-ink-muted">{SITE.disclaimer}</p>
          <p className="text-xs text-ink-muted">
            IELTS is a registered trademark of its owners and is used here only to describe the exam this site helps you practise for.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid gap-2 text-sm">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-ink-soft hover:text-ink hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
