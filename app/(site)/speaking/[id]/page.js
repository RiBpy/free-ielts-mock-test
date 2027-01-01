import { notFound } from "next/navigation";
import { AnswerText, BackLink, PhraseList, PreviousNext, SampleNote } from "@/components/samples/SampleParts";
import { SPEAKING_SAMPLES, countWords, findSpeakingSample, speakingAnswers } from "@/lib/samples";

export const dynamicParams = false;

const WORDS_PER_MINUTE = 150;

export function generateStaticParams() {
  return SPEAKING_SAMPLES.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }) {
  const sample = findSpeakingSample((await params).id);
  return sample ? { title: `${sample.item.title}: Speaking sample answers`, description: `${sample.item.part2.text} Sample answers for Parts 1, 2 and 3.` } : {};
}

function Answers({ questions, phrases }) {
  return (
    <div className="divide-y divide-line rounded-lg border border-line bg-surface">
      {questions.map(({ q, a }) => (
        <div key={q} className="p-5">
          <h4 className="font-medium leading-7">{q}</h4>
          <AnswerText paragraphs={[a]} phrases={phrases} className="mt-2 text-ink-soft" />
        </div>
      ))}
    </div>
  );
}

function Part({ id, name, text, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="mt-12 scroll-mt-8">
      <h2 id={`${id}-heading`} className="text-xl font-semibold">
        {name}
      </h2>
      <p className="mt-1 text-sm leading-6 text-ink-soft">{text}</p>
      <div className="mt-4 space-y-6">{children}</div>
    </section>
  );
}

export default async function SpeakingSamplePage({ params }) {
  const sample = findSpeakingSample((await params).id);
  if (!sample) notFound();
  const { item, previous, next } = sample;
  const { part1, part2, part3, phrases } = item;
  const minutes = Math.round((countWords(part2.answer.join(" ")) / WORDS_PER_MINUTE) * 2) / 2;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <BackLink href="/speaking">All Speaking samples</BackLink>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">{item.title}</h1>
      <p className="mt-2 leading-7 text-ink-soft">{speakingAnswers(item).length} questions, with sample answers from one speaker.</p>
      <nav aria-label="On this page" className="no-print mt-5 flex flex-wrap gap-2">
        {[["part-1", "Part 1"], ["part-2", "Part 2"], ["part-3", "Part 3"], ["phrases", "Useful phrases"]].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-md border border-line-strong bg-surface px-3 py-1.5 text-sm hover:bg-canvas">
            {label}
          </a>
        ))}
      </nav>

      <Part id="part-1" name="Part 1" text="Short questions about everyday life.">
        {part1.map((t) => (
          <div key={t.topic}>
            <h3 className="mb-2 text-sm font-medium text-accent-700">{t.topic}</h3>
            <Answers questions={t.questions} phrases={phrases} />
          </div>
        ))}
      </Part>

      <Part id="part-2" name="Part 2" text="One minute to make notes, then a talk of one to two minutes.">
        <div className="grid gap-6 sm:grid-cols-[3fr_2fr]">
          <div className="rounded-lg border border-line-strong bg-surface p-5">
            <h3 className="text-sm font-medium text-accent-700">Cue card</h3>
            <p className="mt-2 font-medium leading-7">{part2.text}</p>
            <p className="mt-2 text-sm">You should say:</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-6">
              {part2.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <p className="mt-2 text-sm leading-6">{part2.closing}</p>
          </div>
          <div className="rounded-lg border border-dashed border-line-strong p-5">
            <h3 className="text-sm font-medium text-accent-700">Notes from the one minute</h3>
            <ul className="mt-2 space-y-2 text-sm leading-6 text-ink-soft">
              {part2.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="rounded-lg border border-line bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-semibold">Sample talk</h3>
            <p className="text-sm text-ink-muted">about {minutes} minutes when spoken</p>
          </div>
          <AnswerText paragraphs={part2.answer} phrases={phrases} className="mt-4 text-ink-soft" />
        </div>
        <div>
          <h3 className="mb-2 text-sm font-medium text-accent-700">A short question after the talk</h3>
          <Answers questions={[part2.roundOff]} phrases={phrases} />
        </div>
      </Part>

      <Part id="part-3" name="Part 3" text="A discussion with wider questions. Short follow-up questions are normal.">
        <Answers questions={part3} phrases={phrases} />
      </Part>

      <div className="mt-12">
        <PhraseList phrases={phrases} id="phrases" />
      </div>
      <SampleNote />
      <PreviousNext base="/speaking" previous={previous} next={next} />
    </div>
  );
}
