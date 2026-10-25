/** Boxed list of lettered options used by matching-style questions. */
export function OptionsBox({ title, options }) {
  return (
    <div className="rounded-md border border-line bg-canvas px-4 py-3">
      {title && <p className="mb-2 text-sm font-semibold">{title}</p>}
      <dl className="grid gap-1 text-sm">
        {options.map((o) => (
          <div key={o.key} className="flex gap-3">
            <dt className="w-8 shrink-0 font-semibold">{o.key}</dt>
            <dd className="text-ink-soft">{o.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
