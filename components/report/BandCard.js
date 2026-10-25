import { formatBand } from "@/lib/scoring/ielts-bands";
import { cn } from "@/lib/cn";

export function BandCard({ label, band, sub, large, className, children }) {
  return (
    <div className={cn("rounded-lg border border-line bg-surface p-5 print-avoid-break", className)}>
      <p className="text-sm text-ink-muted">{label}</p>
      <p className={cn("mt-1 font-semibold tabular-nums", large ? "text-5xl" : "text-3xl")}>{band === null || band === undefined ? "—" : formatBand(band)}</p>
      {sub && <p className="mt-2 text-sm leading-6 text-ink-soft">{sub}</p>}
      {children}
    </div>
  );
}
