import { SITE } from "@/lib/site";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 leading-7 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">About {SITE.name}</h1>
      <p className="mt-4 text-ink-soft">
        {SITE.name} is a free practice site for the IELTS exam. It lets anyone take full mock tests in all four modules under realistic conditions and get
        strict, specific feedback without creating an account.
      </p>
      <h2 className="mt-10 text-xl font-semibold">Test materials</h2>
      <p className="mt-2 text-ink-soft">
        All reading passages, listening scripts, questions and writing and speaking prompts were written for this site in the format of the IELTS test.
        No official or copyrighted exam papers are used. Chart and table data in writing tasks is invented for practice. Listening recordings and examiner
        questions are produced with Kokoro, an open-source speech-synthesis model released under the Apache 2.0 licence.
      </p>
      <p className="mt-2 text-ink-soft">
        You can also ask for a brand-new AI-generated test in any module. It is written on demand by the same AI service that assesses Writing and
        Speaking, checked automatically (for example, every answer must appear in the passage or recording) and read aloud by your browser&apos;s
        built-in voices where audio is needed. Generated tests are not reviewed by a person, so they are a useful source of extra practice rather than a
        replacement for the ready-made tests.
      </p>
      <h2 className="mt-10 text-xl font-semibold">Feedback philosophy</h2>
      <p className="mt-2 text-ink-soft">
        Feedback is meant to be useful, not comforting. Bands are not inflated, praise is given only where there is evidence for it, and when the evidence
        is not good enough to judge something, the report says so.
      </p>
      <h2 id="disclaimer" className="mt-10 scroll-mt-8 text-xl font-semibold">
        Disclaimer
      </h2>
      <p className="mt-2 text-ink-soft">{SITE.disclaimer}</p>
      <p className="mt-2 text-ink-soft">
        Bands shown on this site are estimates for practice only. They may differ from the result you would receive in an official test and must not be
        presented as IELTS results.
      </p>
    </div>
  );
}
