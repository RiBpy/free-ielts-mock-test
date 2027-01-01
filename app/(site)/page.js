import { Captions, ListChecks, Scale, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { ModuleCards } from "@/components/home/ModuleCards";
import { Faq } from "@/components/home/Faq";
import { BAND_SCALE } from "@/lib/scoring/ielts-bands";
import { SITE } from "@/lib/site";

const STEPS = [
  {
    Icon: ListChecks,
    title: "Marked against a fixed answer key",
    text: "Each question is worth one mark. Accepted spellings and word limits are set in advance, as in the real test, so the same answers always get the same score.",
  },
  {
    Icon: Captions,
    title: "Every answer is explained",
    text: "The script opens with each answer marked in it, and you can play the moment in the recording that proves it.",
  },
  {
    Icon: Scale,
    title: "Your raw score becomes an estimated band",
    text: "The score out of 40 is converted with the indicative table that is widely published for Listening. You can see the whole table on the scoring page.",
  },
  {
    Icon: ShieldCheck,
    title: "Limits are stated, not hidden",
    text: "Real tests are adjusted slightly for each version, so the band is a guide to your level and not an official result.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="text-sm font-medium text-accent-700">Free IELTS-style practice · no account needed</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Prepare for IELTS. Know Your Real Band Score.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-ink-soft">
              Take free IELTS Listening mock tests under exam conditions, with two new tests every day. For Writing and Speaking, read
              sample answers to real-style questions and get ideas for what to write and say.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/mock-test" size="lg">
                Start free Listening test
              </ButtonLink>
              <ButtonLink href="#modules" variant="secondary" size="lg">
                See sample answers
              </ButtonLink>
            </div>
            <p className="mt-6 max-w-xl text-sm leading-6 text-ink-muted">
              All scores are estimates, not official IELTS results. {SITE.name} is not affiliated with IELTS or its owners.
            </p>
          </div>
          <div className="rounded-lg border border-line bg-canvas p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">What you can do here</p>
            <ul className="mt-4 space-y-3 text-sm">
              {[
                ["Listening: take a test", "Raw score out of 40, estimated band, and every answer explained and marked in the script"],
                ["Writing: read sample answers", "Reports, letters and essays, with the ideas behind each one and useful phrases"],
                ["Speaking: read sample answers", "All three parts, with cue card notes and natural spoken answers"],
              ].map(([k, v]) => (
                <li key={k} className="rounded-md border border-line bg-surface px-4 py-3">
                  <p className="font-medium">{k}</p>
                  <p className="mt-0.5 leading-6 text-ink-soft">{v}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="modules" className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="modules-heading">
        <h2 id="modules-heading" className="text-2xl font-semibold tracking-tight">
          Test your Listening, get ideas for Writing and Speaking
        </h2>
        <p className="mt-2 max-w-2xl text-ink-soft">
          Listening tests follow the computer-delivered exam, and answers are not shown until you submit. Writing and Speaking are for reading,
          so there is nothing to record or send.
        </p>
        <div className="mt-8">
          <ModuleCards />
        </div>
      </section>

      <section className="border-y border-line bg-surface" aria-labelledby="eval-heading">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="eval-heading" className="text-2xl font-semibold tracking-tight">
            How Listening is marked
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            You get your result as soon as you submit, with the reason for every mark.
          </p>
          <ol className="mt-8 grid gap-6 md:grid-cols-2">
            {STEPS.map(({ Icon, title, text }, i) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-md border border-line bg-canvas text-ink-soft">
                  <Icon className="size-5" aria-hidden />
                  <span className="sr-only">Step {i + 1}</span>
                </span>
                <div>
                  <h3 className="font-medium">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-ink-soft">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="bands-heading">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="bands-heading" className="text-2xl font-semibold tracking-tight">
              The IELTS band scale
            </h2>
            <p className="mt-2 text-ink-soft">
              Each module is reported on a scale from 1 to 9 in half bands. Your overall band is the average of the four module bands,
              rounded to the nearest half band (an average ending in .25 rounds up to .5, and one ending in .75 rounds up to the next whole band).
            </p>
            <p className="mt-4 text-sm text-ink-muted">
              Descriptions are paraphrased summaries of the public band scale.
            </p>
          </div>
          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">IELTS band scale summary</caption>
              <thead className="bg-canvas text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-2 font-medium">Band</th>
                  <th scope="col" className="px-4 py-2 font-medium">User level</th>
                  <th scope="col" className="hidden px-4 py-2 font-medium sm:table-cell">Description</th>
                </tr>
              </thead>
              <tbody>
                {BAND_SCALE.map((b) => (
                  <tr key={b.band} className="border-t border-line align-top">
                    <td className="px-4 py-2.5 font-semibold tabular-nums">{b.band}</td>
                    <td className="px-4 py-2.5 font-medium">
                      {b.label}
                      <p className="mt-1 font-normal leading-6 text-ink-soft sm:hidden">{b.text}</p>
                    </td>
                    <td className="hidden px-4 py-2.5 leading-6 text-ink-soft sm:table-cell">{b.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-t border-line" aria-labelledby="faq-heading">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight">
            Frequently asked questions
          </h2>
          <div className="mt-8">
            <Faq />
          </div>
        </div>
      </section>
    </>
  );
}
