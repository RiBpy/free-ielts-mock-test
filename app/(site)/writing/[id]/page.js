import { notFound } from "next/navigation";
import { AnswerText, BackLink, PhraseList, PreviousNext, SampleNote } from "@/components/samples/SampleParts";
import { WritingFigure } from "@/components/test/figures/WritingFigure";
import { Badge } from "@/components/ui/Badge";
import { WRITING_SECTIONS, countWords, findWritingSample } from "@/lib/samples";

export const dynamicParams = false;

export function generateStaticParams() {
  return WRITING_SECTIONS.flatMap((s) => s.items.map((item) => ({ id: item.id })));
}

export async function generateMetadata({ params }) {
  const sample = findWritingSample((await params).id);
  return sample ? { title: `${sample.item.title}: ${sample.section.label} sample answer`, description: sample.item.question } : {};
}

export default async function WritingSamplePage({ params }) {
  const sample = findWritingSample((await params).id);
  if (!sample) notFound();
  const { section, item, previous, next } = sample;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <BackLink href={`/writing#${section.id}`}>All Writing samples</BackLink>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">{item.title}</h1>
      <p className="mt-3 flex flex-wrap gap-2">
        <Badge>{section.label}</Badge>
        <Badge>{item.type}</Badge>
      </p>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-6">
          <section aria-labelledby="question" className="rounded-lg border border-line bg-surface p-5">
            <h2 id="question" className="text-sm font-medium text-accent-700">
              Question
            </h2>
            <div className="mt-2 space-y-3 leading-7">
              <p className="font-medium">{item.question}</p>
              {item.task && <p>{item.task}</p>}
              {item.bullets && (
                <ul className="list-disc space-y-1 pl-5">
                  {item.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              <p className="text-sm leading-6 text-ink-soft">{section.closing}</p>
              {item.opening && (
                <p className="text-sm leading-6 text-ink-soft">
                  Begin your letter as follows: <span className="text-ink">{item.opening}</span>
                </p>
              )}
              <p className="text-sm leading-6 text-ink-muted">
                Write at least {section.minWords} words, in about {section.minutes} minutes.
              </p>
            </div>
          </section>
          <WritingFigure figure={item.figure} />
          <section aria-labelledby="ideas" className="rounded-lg border border-line bg-surface p-5">
            <h2 id="ideas" className="font-semibold">
              What to write
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-ink-soft">
              {item.ideas.map((idea) => (
                <li key={idea}>{idea}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="min-w-0 space-y-6">
          <section aria-labelledby="answer" className="rounded-lg border border-line bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="answer" className="font-semibold">
                Sample answer
              </h2>
              <p className="text-sm text-ink-muted tabular-nums">{countWords(item.answer.join("\n"))} words</p>
            </div>
            <AnswerText paragraphs={item.answer} phrases={item.phrases} className="mt-4" />
          </section>
          <PhraseList phrases={item.phrases} id="phrases" />
        </div>
      </div>

      <SampleNote />
      <PreviousNext base="/writing" previous={previous} next={next} />
    </div>
  );
}
