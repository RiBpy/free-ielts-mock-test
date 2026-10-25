import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

/** Frame for the screen shown before a test starts. */
export function IntroLayout({ moduleName, title, children }) {
  return (
    <div className="min-h-dvh bg-canvas">
      <div className="border-b border-line bg-surface">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Link href="/mock-test" className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink">
            <ChevronLeft className="size-4" aria-hidden /> All tests
          </Link>
          <ThemeToggle />
        </div>
      </div>
      <main id="main" className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <p className="text-sm font-medium text-accent-700">{moduleName}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <div className="mt-6 space-y-6">{children}</div>
      </main>
    </div>
  );
}
