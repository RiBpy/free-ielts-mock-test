import { SampleCard } from "@/components/samples/SampleParts";
import { WRITING_SECTIONS } from "@/lib/samples";

const total = WRITING_SECTIONS.reduce((n, s) => n + s.items.length, 0);

export const metadata = {
  title: "Writing sample answers",
  description: `${total} IELTS-style Writing questions with sample answers: charts, tables, maps and processes, letters and essays, with ideas and useful phrases.`,
};

export default function WritingSamplesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Writing sample answers</h1>
      <p className="mt-2 max-w-2xl leading-7 text-ink-soft">
        {total} questions, each with a full sample answer, the ideas behind it and useful phrases. There is nothing to submit: read them to see what
        to write and how to organise it.
      </p>
      <nav aria-label="Kinds of question" className="mt-6 flex flex-wrap gap-2">
        {WRITING_SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="rounded-md border border-line-strong bg-surface px-3 py-1.5 text-sm hover:bg-canvas">
            {s.name} <span className="text-ink-muted">({s.items.length})</span>
          </a>
        ))}
      </nav>
      <div className="mt-10 space-y-12">
        {WRITING_SECTIONS.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-heading`} className="scroll-mt-8">
            <h2 id={`${s.id}-heading`} className="text-xl font-semibold">
              {s.name}
            </h2>
            <p className="mt-1 text-sm leading-6 text-ink-soft">
              {s.text} At least {s.minWords} words, in about {s.minutes} minutes.
            </p>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {s.items.map((item) => (
                <SampleCard key={item.id} href={`/writing/${item.id}`} title={item.title} label={item.type} text={item.question} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
