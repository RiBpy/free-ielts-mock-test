import { ListChecks, ScanSearch, Scale, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { ModuleCards } from "@/components/home/ModuleCards";
import { SampleReport } from "@/components/home/SampleReport";
import { Faq } from "@/components/home/Faq";
import { BAND_SCALE } from "@/lib/scoring/ielts-bands";
import { SITE } from "@/lib/site";

const STEPS = [
  {
    Icon: ListChecks,
    title: "Objective marking where an answer is right or wrong",
    text: "Listening is marked against a fixed answer key with defined accepted spellings and word limits. Each answer is explained, and the script shows the moment in the recording that proves it.",
  },
  {
    Icon: Scale,
    title: "Criteria-based assessment for Writing and Speaking",
    text: "An AI model is given the exact task, your complete response and the four public assessment criteria. It must award a band for each criterion and justify every band with evidence from what you actually wrote or said.",
  },
  {
    Icon: ScanSearch,
    title: "Evidence is checked before you see it",
    text: "Every quoted error is checked against your response. Quotes that do not appear in your text are removed. Overall bands are calculated by fixed rules, not by the AI.",
  },
  {
    Icon: ShieldCheck,
    title: "Limits are stated, not hidden",
    text: "If a response is too short to assess, or a criterion such as pronunciation cannot be judged from the evidence available, the report says so instead of producing a number.",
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
              Practise IELTS Listening, Writing and Speaking for free, under exam conditions, with two new Listening tests every day. Get
              strict, criterion-by-criterion feedback that tells you what is holding your score back.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/mock-test" size="lg">
                Start Free Mock Test
              </ButtonLink>
              <ButtonLink href="#sample-report" variant="secondary" size="lg">
                See a sample report
              </ButtonLink>
            </div>
            <p className="mt-6 max-w-xl text-sm leading-6 text-ink-muted">
              All scores are estimates, not official IELTS results. {SITE.name} is not affiliated with IELTS or its owners.
            </p>
          </div>
          <div className="rounded-lg border border-line bg-canvas p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">What you get after each test</p>
            <ul className="mt-4 space-y-3 text-sm">
              {[
                ["Listening", "Raw score out of 40, estimated band, every answer explained and marked in the script"],
                ["Writing", "Four criterion bands per task, error table quoting your own sentences, revised example"],
                ["Speaking", "Transcript, measured pauses and speaking rate, bands for three of the four criteria with quoted evidence"],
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

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="modules-heading">
        <h2 id="modules-heading" className="text-2xl font-semibold tracking-tight">
          Three modules, each in the real exam format
        </h2>
        <p className="mt-2 max-w-2xl text-ink-soft">
          Timers, question navigation and instructions follow the computer-delivered test. Answers are not revealed until you submit.
        </p>
        <div className="mt-8">
          <ModuleCards />
        </div>
      </section>

      <section className="border-y border-line bg-surface" aria-labelledby="eval-heading">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="eval-heading" className="text-2xl font-semibold tracking-tight">
            How evaluation works
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            Feedback is written to be useful, not comforting. Scores are not inflated, praise is not given unless the evidence supports it,
            and nothing is invented to fill a section.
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

      <section id="sample-report" className="scroll-mt-8 border-y border-line bg-surface" aria-labelledby="sample-heading">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="sample-heading" className="text-2xl font-semibold tracking-tight">
            What a report looks like
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            Every band is justified, and every error is quoted from the response itself, with a correction and the reason.
          </p>
          <div className="mt-8">
            <SampleReport />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight">
          Frequently asked questions
        </h2>
        <div className="mt-8">
          <Faq />
        </div>
      </section>
    </>
  );
}
