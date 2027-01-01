import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { markPhrases } from "@/lib/samples";

/** An answer with its useful phrases marked. Single line breaks (letter endings) are kept. */
export function AnswerText({ paragraphs, phrases, className = "" }) {
  return (
    <div className={`space-y-4 leading-8 ${className}`}>
      {paragraphs.map((p) => (
        <p key={p} className="whitespace-pre-line">
          {markPhrases(p, phrases).map((piece, i) =>
            piece.phrase ? (
              <mark key={i} className="rounded-sm bg-accent-100 box-decoration-clone text-inherit">
                {piece.text}
              </mark>
            ) : (
              piece.text
            ),
          )}
        </p>
      ))}
    </div>
  );
}

export function PhraseList({ phrases, id }) {
  return (
    <section aria-labelledby={id} className="rounded-lg border border-line bg-surface p-5">
      <h2 id={id} className="font-semibold">
        Useful phrases
      </h2>
      <p className="mt-1 text-sm text-ink-muted">Marked in blue in the sample. You can use them with other topics too.</p>
      <dl className="mt-4 divide-y divide-line text-sm leading-6">
        {phrases.map(([words, meaning]) => (
          <div key={words} className="grid gap-x-4 py-2 sm:grid-cols-2">
            <dt className="font-medium">{words}</dt>
            <dd className="text-ink-soft">{meaning}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function BackLink({ href, children }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm font-medium text-accent-700 hover:underline">
      <ArrowLeft className="size-4" aria-hidden /> {children}
    </Link>
  );
}

/** Links to the samples before and after this one. */
export function PreviousNext({ base, previous, next }) {
  const box = "flex flex-col rounded-lg border border-line bg-surface p-4 text-sm transition-colors hover:border-accent-200";
  return (
    <nav aria-label="More samples" className="no-print mt-10 grid gap-4 sm:grid-cols-2">
      {previous && (
        <Link href={`${base}/${previous.id}`} className={box}>
          <span className="inline-flex items-center gap-1 text-ink-muted">
            <ArrowLeft className="size-4" aria-hidden /> Previous
          </span>
          <span className="mt-1 font-medium">{previous.title}</span>
        </Link>
      )}
      {next && (
        <Link href={`${base}/${next.id}`} className={`${box} sm:col-start-2 sm:items-end sm:text-right`}>
          <span className="inline-flex items-center gap-1 text-ink-muted">
            Next <ArrowRight className="size-4" aria-hidden />
          </span>
          <span className="mt-1 font-medium">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}

export function SampleNote() {
  return (
    <p className="mt-10 border-t border-line pt-4 text-sm leading-6 text-ink-muted">
      This sample was written for this site. It is one good way to answer, not an official answer, and it has no band score. Use it for ideas and
      language, then answer in your own words: examiners notice answers that were learned by heart.
    </p>
  );
}

/** A card in a list of samples. */
export function SampleCard({ href, title, label, text }) {
  return (
    <li>
      <Link href={href} className="group flex h-full flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-accent-200">
        <span className="text-xs font-medium text-ink-muted">{label}</span>
        <span className="mt-1 font-semibold">{title}</span>
        <span className="mt-1 text-sm leading-6 text-ink-soft">{text}</span>
        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-accent-700">
          Read the answer <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </Link>
    </li>
  );
}
