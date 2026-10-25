import { Badge } from "@/components/ui/Badge";

const CRITERIA = [
  { name: "Task Response", band: 6, note: "Clear position, but the second body paragraph lists reasons without developing any of them." },
  { name: "Coherence and Cohesion", band: 6, note: "Logical paragraphing; linking is mechanical ('Firstly', 'Secondly', 'In conclusion') and 'this' often has an unclear referent." },
  { name: "Lexical Resource", band: 6, note: "Adequate range for the topic; several collocation errors and repetition of 'traffic' (9 times)." },
  { name: "Grammatical Range and Accuracy", band: 5, note: "Complex sentences are attempted but frequently contain errors in agreement and articles that cause some strain." },
];

const ROWS = [
  {
    original: "Free transport will make less people to drive.",
    problem: "'People' is countable, so it needs 'fewer'. 'Make … to drive' is not the right pattern.",
    corrected: "Free transport would encourage fewer people to drive.",
  },
  {
    original: "the government should invest money to the buses",
    problem: "Wrong preposition after 'invest', and an article is not needed for a general category.",
    corrected: "the government should invest in buses",
  },
];

export function SampleReport() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">Writing Task 2 · sample excerpt</p>
          <p className="mt-0.5 font-semibold">Free public transport essay, 271 words</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-ink-muted">Estimated task band</p>
          <p className="text-2xl font-semibold tabular-nums">6.0</p>
        </div>
      </div>
      <div className="grid gap-px bg-line sm:grid-cols-2">
        {CRITERIA.map((c) => (
          <div key={c.name} className="bg-surface px-5 py-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium">{c.name}</p>
              <span className="text-lg font-semibold tabular-nums">{c.band}</span>
            </div>
            <p className="mt-1 text-sm leading-6 text-ink-soft">{c.note}</p>
          </div>
        ))}
      </div>
      <div className="border-t border-line px-5 py-4">
        <p className="text-sm font-medium">Evidence-based corrections</p>
        <div className="relative mt-3 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="text-xs text-ink-muted">
              <tr>
                <th className="pb-2 pr-4 font-medium">Candidate wrote</th>
                <th className="pb-2 pr-4 font-medium">Problem</th>
                <th className="pb-2 font-medium">Correction</th>
              </tr>
            </thead>
            <tbody className="align-top">
              {ROWS.map((r) => (
                <tr key={r.original} className="border-t border-line">
                  <td className="py-2 pr-4 text-danger-700">“{r.original}”</td>
                  <td className="py-2 pr-4 text-ink-soft">{r.problem}</td>
                  <td className="py-2 text-success-700">{r.corrected}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="border-t border-line bg-canvas px-5 py-3 text-xs leading-5 text-ink-muted">
        <Badge className="mr-2">Example</Badge>
        This excerpt was written by hand to show the report format, for an example essay. It was not produced from a real
        candidate. Full reports also include task-fulfilment notes, an improvement plan and an illustrative revision.
      </p>
    </div>
  );
}
