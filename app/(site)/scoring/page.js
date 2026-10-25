import { CONVERSION_TABLES } from "@/lib/scoring/ielts-bands";

export const metadata = { title: "How scoring works" };

function ConversionTable({ table }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <table className="w-full text-left text-sm">
        <caption className="border-b border-line px-4 py-2 text-left font-semibold">{table.label}</caption>
        <thead className="bg-canvas text-xs text-ink-muted">
          <tr>
            <th scope="col" className="px-4 py-2 font-medium">Raw score (out of {table.maxRaw})</th>
            <th scope="col" className="px-4 py-2 font-medium">Estimated band</th>
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => {
            const upper = i === 0 ? table.maxRaw : table.rows[i - 1].min - 1;
            return (
              <tr key={r.min} className="border-t border-line">
                <td className="px-4 py-1.5 tabular-nums">{upper === r.min ? r.min : `${r.min}–${upper}`}</td>
                <td className="px-4 py-1.5 font-medium tabular-nums">{r.band.toFixed(1)}</td>
              </tr>
            );
          })}
          <tr className="border-t border-line text-ink-muted">
            <td className="px-4 py-1.5">Below {table.rows.at(-1).min}</td>
            <td className="px-4 py-1.5">Not estimated</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function ScoringPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">How scoring works</h1>
      <p className="mt-3 leading-7 text-ink-soft">
        Every band on this site is an estimate. This page explains exactly how each one is produced, and what it cannot tell you.
      </p>

      <div className="mt-10 space-y-10 leading-7">
        <section>
          <h2 className="text-xl font-semibold">Listening and Reading</h2>
          <p className="mt-2 text-ink-soft">
            Answers are marked against a fixed answer key, on the server, after you submit. Each question is worth one mark. Spelling must be correct;
            capital letters do not matter. Where a question has more than one acceptable form (for example “14” and “14th”), each accepted form is listed
            in your report. Answers that exceed the word limit are marked wrong, as in the real test.
          </p>
          <p className="mt-2 text-ink-soft">
            The raw score is then converted to a band using the tables below. They follow the indicative conversions that are widely published for
            40-question tests. In the real exam, conversions are adjusted for each test version, so the same raw score can lead to a slightly different
            band. Our tests have not been statistically calibrated against live tests.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {Object.values(CONVERSION_TABLES).map((t) => (
              <ConversionTable key={t.id} table={t} />
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Writing</h2>
          <p className="mt-2 text-ink-soft">
            Each task is assessed by an AI model on the four public criteria: Task Achievement (Task 1) or Task Response (Task 2), Coherence and Cohesion,
            Lexical Resource, and Grammatical Range and Accuracy. The model gives a whole band for each criterion with a justification and quoted evidence.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
            <li>Task band: the average of the four criteria, rounded to the nearest half band.</li>
            <li>Overall Writing band: (Task 1 + 2 × Task 2) ÷ 3, using the unrounded task averages, then rounded to the nearest half band.</li>
            <li>A task with no response scores 0. A task with fewer than 20 words is not assessed, and no overall band is calculated.</li>
            <li>Any quoted error that cannot be found word for word in your response is removed before you see the report.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Speaking</h2>
          <p className="mt-2 text-ink-soft">
            Your recordings are transcribed by a speech-recognition service that also returns the time of every word. From those timings we measure your
            speech rate and every pause of one second or longer. The transcripts and measurements are then assessed by an AI model on Fluency and
            Coherence, Lexical Resource, and Grammatical Range and Accuracy.
          </p>
          <p className="mt-2 text-ink-soft">
            Pronunciation is different. Word stress, rhythm, intonation and individual sounds are not visible in a transcript, so the AI is not allowed to
            score Pronunciation from text. Unless the site operator connects an audio-based pronunciation-assessment service, Pronunciation is reported as
            not assessed. Because it is one of four equally weighted criteria, no overall Speaking band is calculated in that case.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Rounding</h2>
          <p className="mt-2 text-ink-soft">
            Averages are rounded to the nearest half band: an average ending in .25 rounds up to .5, and one ending in .75 rounds up to the next whole band.
            For example, 6.25 becomes 6.5, 6.75 becomes 7.0, and 6.125 becomes 6.0.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">What these estimates are not</h2>
          <p className="mt-2 text-ink-soft">
            AI assessment has not been validated against certified IELTS examiners on this site, and no confidence figure is given because there is no
            validation data to support one. Use the bands to understand your relative strengths and weaknesses, not as a prediction of your official result.
          </p>
        </section>
      </div>
    </div>
  );
}
