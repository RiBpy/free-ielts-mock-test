export function Passage({ passage, sectionTitle }) {
  return (
    <article aria-label={`${sectionTitle}: ${passage.title}`} className="mx-auto max-w-2xl">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">{sectionTitle}</p>
      <h2 className="mt-1 font-serif text-2xl font-semibold leading-tight">{passage.title}</h2>
      <div className="mt-5 font-serif text-[1.0625rem] leading-8 text-ink">
        {passage.paragraphs.map((p, i) => (
          <p key={i} className="mb-5 flex gap-3">
            {passage.lettered && <span className="w-5 shrink-0 font-sans text-sm font-bold leading-8 text-ink-soft">{p.letter}</span>}
            <span>{p.text}</span>
          </p>
        ))}
      </div>
    </article>
  );
}
