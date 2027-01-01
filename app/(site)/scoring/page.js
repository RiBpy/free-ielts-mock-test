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
        Listening is the only test on this site, and its band is an estimate. This page explains exactly how it is produced, and what it cannot tell
        you. Writing and Speaking are sample answers to read, so they have no score.
      </p>

      <div className="mt-10 space-y-10 leading-7">
        <section>
          <h2 className="text-xl font-semibold">Listening</h2>
          <p className="mt-2 text-ink-soft">
            Answers are marked against a fixed answer key, on the server, after you submit. Each question is worth one mark. Spelling must be correct;
            capital letters do not matter. Where a question has more than one acceptable form (for example “14” and “14th”), each accepted form is listed
            in your report. Answers that exceed the word limit are marked wrong, as in the real test.
          </p>
          <p className="mt-2 text-ink-soft">
            The raw score is then converted to a band using the table below. It follows the indicative conversion that is widely published for
            40-question tests. In the real exam, conversions are adjusted for each test version, so the same raw score can lead to a slightly different
            band. Our tests have not been statistically calibrated against live tests.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <ConversionTable table={CONVERSION_TABLES.listening} />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold">What the band is not</h2>
          <p className="mt-2 text-ink-soft">
            It is not an official result, and it says nothing about your Reading, Writing or Speaking. Use it to follow your progress and to find the kinds of
            question you get wrong, not as a prediction of your exam score.
          </p>
        </section>
      </div>
    </div>
  );
}
