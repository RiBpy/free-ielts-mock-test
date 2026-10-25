/** Grid of criterion bands with their justifications. items: [{ name, band, justification, note? }] */
export function CriterionCards({ items }) {
  return (
    <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
      {items.map((c) => (
        <div key={c.name} className="bg-surface px-5 py-4 print-avoid-break">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm font-medium">{c.name}</p>
            <p className="text-2xl font-semibold tabular-nums">{c.band === null || c.band === undefined ? "—" : c.band}</p>
          </div>
          {c.note && <p className="mt-1 text-xs font-medium text-warning-700">{c.note}</p>}
          <p className="mt-2 text-sm leading-6 text-ink-soft">{c.justification}</p>
        </div>
      ))}
    </div>
  );
}
