import { SITE } from "@/lib/site";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 leading-7 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">About {SITE.name}</h1>
      <p className="mt-4 text-ink-soft">
        {SITE.name} is a free practice site for the IELTS exam. Anyone can take full Listening mock tests under realistic conditions, and read sample answers
        for Writing and Speaking, without creating an account.
      </p>
      <h2 className="mt-10 text-xl font-semibold">Test materials</h2>
      <p className="mt-2 text-ink-soft">
        All listening scripts, questions and sample answers were written for this site in the format of the IELTS test. No official or copyrighted
        exam papers are used. Charts, tables and maps in the Writing samples are invented. Listening recordings are produced with Kokoro, an open-source speech-synthesis model released under the Apache 2.0 licence.
      </p>
      <p className="mt-2 text-ink-soft">
        Two new Listening tests are published every day. Each is written by AI, checked automatically (every answer must be in the recording, in
        order and within the word limit), reviewed by a second, independent AI model and recorded with Kokoro. A test is published only if it passes
        every check, and stays for a day before a newer one replaces it. Daily tests are not reviewed by a person.
      </p>
      <h2 className="mt-10 text-xl font-semibold">Writing and Speaking samples</h2>
      <p className="mt-2 text-ink-soft">
        The samples show one good way to answer each question, with the ideas behind it and useful phrases. They are not official answers and have no band
        score. They are there to give you ideas, not to be learned by heart.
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
