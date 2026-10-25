"use client";

import { BandCard } from "./BandCard";
import { CriterionCards } from "./CriterionCards";
import { ReportSection, Field, Empty } from "./ReportSection";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { formatBand } from "@/lib/scoring/ielts-bands";
import { formatClock } from "@/lib/hooks/useNow";

const PART_NAMES = { part1: "Part 1", part2: "Part 2", part3: "Part 3" };

function at(t) {
  return typeof t === "number" ? formatClock(t) : null;
}

export function SpeakingReport({ report }) {
  const ev = report.evaluation;
  if (!ev) {
    return (
      <>
        <Alert tone="warning" title="This attempt was not evaluated">
          {report.evaluationError} Recordings are not stored after the test, so this report lists the questions only.
        </Alert>
        <QuestionList questions={report.questions} />
      </>
    );
  }
  if (ev.status !== "assessed") {
    return (
      <>
        <Alert tone="warning" title="Not enough speech to assess">
          {ev.message}
        </Alert>
        <Transcripts responses={ev.responses} />
      </>
    );
  }

  const r = ev.report;
  const q = (id) => ev.responses.find((x) => x.id === id);
  const label = (id) => {
    const resp = q(id);
    return resp ? `${PART_NAMES[resp.partId]}: ${resp.question}` : id;
  };
  const a = ev.aggregate;

  return (
    <>
      <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
        <BandCard large label="Estimated Speaking band" band={ev.overall.band} sub={ev.overall.band === null ? "Not calculated" : ev.overall.note}>
          {ev.overall.band === null && (
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              {ev.overall.note} Average of three criteria: <strong>{formatBand(ev.overall.provisionalThreeCriteria)}</strong> (not an IELTS overall band).
            </p>
          )}
        </BandCard>
        <div className="rounded-lg border border-line bg-surface p-5">
          <p className="text-sm text-ink-muted">Measured from your recordings</p>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            {[
              ["Answers transcribed", a.responses],
              ["Words spoken", a.totalWords],
              ["Speaking time", formatClock(a.totalSpeakingSeconds)],
              ["Speech rate", a.wordsPerMinute ? `${a.wordsPerMinute} words/min` : "—"],
              ["Pauses of 1 s or more", ev.timestampsAvailable ? a.pauseCount : "—"],
              ["Pauses of 2 s or more", ev.timestampsAvailable ? a.longPauseCount : "—"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-ink-muted">{k}</dt>
                <dd className="font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs leading-5 text-ink-muted">
            {ev.timestampsAvailable
              ? "Pauses and speech rate are calculated from word timings in the automatic transcript. Speech recognition can miss hesitation sounds, so filler counts may be low."
              : "Word timings were not available, so pauses and speech rate could not be measured."}
          </p>
        </div>
      </div>

      <p className="text-xs leading-5 text-ink-muted">
        Assessed by an AI model ({ev.evaluator.model}) from automatic transcripts, against the public IELTS Speaking band descriptors. Overall bands are
        calculated from the criterion bands by fixed rules. AI estimates have not been validated against certified examiners.
      </p>

      <ReportSection letter="A" title="Estimated band scores">
        <CriterionCards
          items={[
            { name: "Fluency and Coherence", ...r.criteria.fluencyCoherence },
            { name: "Lexical Resource", ...r.criteria.lexicalResource },
            { name: "Grammatical Range and Accuracy", ...r.criteria.grammar },
            { name: "Pronunciation", band: r.criteria.pronunciation.band, justification: r.criteria.pronunciation.justification, note: r.criteria.pronunciation.assessed ? null : "Not assessed" },
          ]}
        />
      </ReportSection>

      <ReportSection letter="B" title="Fluency and coherence">
        <p>{r.fluency.summary}</p>
        <Field label="Pauses and hesitation">{r.fluency.pausesAndHesitation}</Field>
        <Field label="Repetition and self-correction">{r.fluency.repetitionAndSelfCorrection}</Field>
        <Field label="Extending answers">{r.fluency.extendingAnswers}</Field>
        <Field label="Organisation and relevance">{r.fluency.organisationAndRelevance}</Field>
      </ReportSection>

      <ReportSection letter="C" title="Lexical resource">
        <p>{r.lexical.summary}</p>
        {r.lexical.issues.length ? (
          <ul className="space-y-2">
            {r.lexical.issues.map((i, n) => (
              <li key={n} className="rounded-md bg-canvas px-3 py-2">
                <p className="text-xs text-ink-muted">{label(i.responseId)}</p>
                <p className="mt-1">
                  <q className="text-danger-700">{i.excerpt}</q> <Badge className="ml-1">{i.type}</Badge>
                </p>
                <p className="mt-1 text-ink-soft">{i.comment}</p>
                {i.suggestion && <p className="mt-1 text-success-700">Better: {i.suggestion}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No specific vocabulary problems were identified.</Empty>
        )}
      </ReportSection>

      <ReportSection letter="D" title="Grammatical range and accuracy">
        <p>{r.grammar.summary}</p>
        <Field label="Sentence variety">{r.grammar.sentenceVariety}</Field>
        {r.grammar.errors.length ? (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left">
              <thead className="text-xs text-ink-muted">
                <tr>
                  <th className="pb-2 pr-3 font-medium">You said</th>
                  <th className="pb-2 pr-3 font-medium">Correction</th>
                  <th className="pb-2 font-medium">Explanation</th>
                </tr>
              </thead>
              <tbody className="align-top">
                {r.grammar.errors.map((e, n) => (
                  <tr key={n} className="border-t border-line">
                    <td className="py-2 pr-3 text-danger-700">“{e.excerpt}”</td>
                    <td className="py-2 pr-3 text-success-700">{e.correction}</td>
                    <td className="py-2 text-ink-soft">{e.explanation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No clear grammatical errors were listed.</Empty>
        )}
      </ReportSection>

      <ReportSection letter="E" title="Pronunciation">
        <p>{r.pronunciation.summary}</p>
        {r.pronunciation.observations.length > 0 && (
          <ul className="list-disc space-y-1 pl-5">
            {r.pronunciation.observations.map((o, n) => (
              <li key={n}>
                <span className="text-ink-muted">{label(o.responseId)}{at(o.timestamp) && ` at ${at(o.timestamp)}`}: </span>
                {o.observation}
              </li>
            ))}
          </ul>
        )}
      </ReportSection>

      <ReportSection letter="F" title="Evidence from your recordings">
        {r.evidence.length ? (
          <ul className="space-y-2">
            {r.evidence.map((e, n) => (
              <li key={n} className="rounded-md bg-canvas px-3 py-2">
                <p className="text-xs text-ink-muted">
                  {label(e.responseId)}
                  {at(e.timestamp) && ` · ${at(e.timestamp)}`}
                </p>
                <q className="mt-1 block">{e.excerpt}</q>
                <p className="mt-1 text-ink-soft">{e.finding}</p>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No excerpts were listed.</Empty>
        )}
        {ev.removedQuotes > 0 && (
          <p className="text-xs text-ink-muted">
            {ev.removedQuotes} quoted {ev.removedQuotes === 1 ? "item was" : "items were"} removed because the text could not be found in the transcript.
          </p>
        )}
      </ReportSection>

      <ReportSection letter="G" title="Examiner feedback">
        <ol className="list-decimal space-y-1 pl-5">
          {r.examinerFeedback.mainWeaknesses.map((w, n) => (
            <li key={n}>{w}</li>
          ))}
        </ol>
        <Field label="To reach the next band">{r.examinerFeedback.toReachNextBand}</Field>
      </ReportSection>

      <ReportSection letter="H" title="Practice recommendations">
        <ol className="space-y-3">
          {r.practice.map((p, n) => (
            <li key={n}>
              <p className="font-medium">
                {n + 1}. {p.title}
              </p>
              <p className="text-xs text-ink-muted">Targets: {p.targets}</p>
              <p className="mt-1 text-ink-soft">{p.instructions}</p>
            </li>
          ))}
        </ol>
      </ReportSection>

      {r.limitations.length > 0 && (
        <Alert tone="warning" title="Limitations of this assessment">
          <ul className="list-disc pl-5">
            {r.limitations.map((l, n) => (
              <li key={n}>{l}</li>
            ))}
          </ul>
        </Alert>
      )}

      <Transcripts responses={ev.responses} />
    </>
  );
}

function Transcripts({ responses }) {
  return (
    <section aria-labelledby="transcripts-heading" className="print-break">
      <h2 id="transcripts-heading" className="text-xl font-semibold">
        Transcripts
      </h2>
      <p className="mt-1 text-sm text-ink-muted">Automatic transcripts may contain recognition errors.</p>
      <ol className="mt-4 divide-y divide-line rounded-lg border border-line bg-surface">
        {responses.map((r) => (
          <li key={r.id} className="space-y-2 px-5 py-4 text-sm print-avoid-break">
            <p className="font-medium">
              <Badge className="mr-2">{PART_NAMES[r.partId]}</Badge>
              {r.question}
              {r.followUp && <span className="ml-1 text-ink-muted">(follow-up)</span>}
            </p>
            {r.transcript ? (
              <>
                <p className="leading-6 text-ink-soft">{r.transcript}</p>
                <p className="text-xs text-ink-muted">
                  {r.metrics.wordCount} words · {formatClock(r.metrics.recordingSeconds ?? 0)} recorded
                  {r.metrics.wordsPerMinute && ` · ${r.metrics.wordsPerMinute} words/min`}
                  {r.metrics.pauses.length > 0 && ` · pauses: ${r.metrics.pauses.map((p) => `${p.seconds}s at ${formatClock(p.at)}`).join(", ")}`}
                </p>
              </>
            ) : (
              <p className="text-ink-muted">No recording.</p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function QuestionList({ questions }) {
  return (
    <ol className="divide-y divide-line rounded-lg border border-line bg-surface">
      {questions.map((q) => (
        <li key={q.id} className="px-5 py-3 text-sm">
          <Badge className="mr-2">{PART_NAMES[q.partId]}</Badge>
          {q.text}
          <span className="ml-2 text-xs text-ink-muted">{q.recorded ? `recorded, ${formatClock(q.durationSec ?? 0)}` : "not recorded"}</span>
        </li>
      ))}
    </ol>
  );
}
