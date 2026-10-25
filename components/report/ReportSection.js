export function ReportSection({ letter, title, children, id }) {
  return (
    <section id={id} className="print-avoid-break rounded-lg border border-line bg-surface">
      <h3 className="flex items-center gap-2 border-b border-line px-5 py-3 font-semibold">
        {letter && (
          <span aria-hidden className="grid size-6 place-items-center rounded bg-canvas text-xs font-bold text-ink-soft">
            {letter}
          </span>
        )}
        {title}
      </h3>
      <div className="space-y-3 px-5 py-4 text-sm leading-6">{children}</div>
    </section>
  );
}

export function Field({ label, children }) {
  if (!children) return null;
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">{label}</p>
      <p className="mt-0.5 text-ink">{children}</p>
    </div>
  );
}

export function Empty({ children }) {
  return <p className="text-ink-muted">{children}</p>;
}
