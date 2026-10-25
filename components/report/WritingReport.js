"use client";

import { useState } from "react";
import { BandCard } from "./BandCard";
import { CriterionCards } from "./CriterionCards";
import { ReportSection, Field, Empty } from "./ReportSection";
import { Tabs } from "@/components/ui/Tabs";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { WritingFigure } from "@/components/test/figures/WritingFigure";
import { formatBand } from "@/lib/scoring/ielts-bands";

const ANSWERED = { yes: "Yes", partly: "Partly", no: "No" };

export function WritingReport({ report }) {
  const [active, setActive] = useState("1");
  const ev = report.evaluation;

  return (
    <>
      {ev ? (
        <div className="grid gap-4 md:grid-cols-3">
          <BandCard large label="Estimated Writing band" band={ev.overall.band} sub={ev.overall.note} />
          {ev.tasks.map((t) => (
            <BandCard
              key={t.taskNumber}
              label={`Task ${t.taskNumber} estimated band`}
              band={t.band}
              sub={`${t.wordCount} words (minimum ${t.minWords})${t.taskNumber === 2 ? " · counts double" : ""}`}
            />
          ))}
        </div>
      ) : (
        <Alert tone="warning" title="This attempt was not evaluated">
          {report.evaluationError || "AI evaluation was not available."} Your responses are saved below so you can review them or ask a teacher to mark
          them.
        </Alert>
      )}

      {ev && (
        <p className="text-xs leading-5 text-ink-muted">
          Assessed by an AI model ({ev.evaluator.model}) against the public IELTS Writing band descriptors. Criterion bands come from the model; task and
          overall bands are calculated from them by fixed rules. AI estimates have not been validated against certified examiners and can differ from an
          official result.
        </p>
      )}

      <Tabs
        className="no-print"
        label="Task"
        idPrefix="wtask"
        value={active}
        onChange={setActive}
        items={[
          { id: "1", label: "Task 1" },
          { id: "2", label: "Task 2" },
        ]}
      />

      {report.tasks.map((task) => {
        const result = ev?.tasks.find((t) => t.taskNumber === task.number);
        return (
          <div key={task.number} id={`wtask-panel-${task.number}`} role="tabpanel" className={active === String(task.number) ? "space-y-6" : "hidden space-y-6 print:block"}>
            <h2 className="text-xl font-semibold">Task {task.number}</h2>
            {result && <TaskResult task={task} result={result} />}
            <details className="rounded-lg border border-line bg-surface px-5 py-3" open={!result || result.status !== "assessed"}>
              <summary className="cursor-pointer font-medium">Task prompt and your response ({task.wordCount} words)</summary>
              <div className="mt-3 space-y-4">
                <p className="whitespace-pre-line rounded-md bg-canvas px-4 py-3 text-sm leading-6">{task.prompt}</p>
                {task.figure && <WritingFigure figure={task.figure} />}
                <p className="whitespace-pre-wrap text-sm leading-7">{task.response || <span className="text-ink-muted">No response.</span>}</p>
              </div>
            </details>
          </div>
        );
      })}
    </>
  );
}

function TaskResult({ task, result }) {
  if (result.status !== "assessed") {
    return (
      <Alert tone={result.status === "no-response" ? "danger" : "warning"} title={result.status === "no-response" ? "No response" : "Not enough evidence to assess"}>
        {result.message}
      </Alert>
    );
  }
  const r = result.report;
  const taskName = task.number === 1 ? "Task Achievement" : "Task Response";
  const underLength = result.wordCount < result.minWords;

  return (
    <>
      <ReportSection letter="A" title="Score summary">
        <p>
          Estimated Task {task.number} band: <strong className="text-base">{formatBand(result.band)}</strong>{" "}
          <span className="text-ink-muted">(average of the four criteria, rounded to the nearest half band)</span>
        </p>
        {underLength && (
          <Alert tone="warning">
            The response is {result.minWords - result.wordCount} words under the {result.minWords}-word minimum, which lowers the {taskName} band.
          </Alert>
        )}
        <CriterionCards
          items={[
            { name: taskName, ...r.criteria.taskFulfilment },
            { name: "Coherence and Cohesion", ...r.criteria.coherenceCohesion },
            { name: "Lexical Resource", ...r.criteria.lexicalResource },
            { name: "Grammatical Range and Accuracy", ...r.criteria.grammar },
          ]}
        />
      </ReportSection>

      <ReportSection letter="B" title="Task fulfilment">
        <p>
          All parts answered: <Badge tone={r.taskFulfilment.allPartsAnswered === "yes" ? "success" : r.taskFulfilment.allPartsAnswered === "no" ? "danger" : "warning"}>{ANSWERED[r.taskFulfilment.allPartsAnswered]}</Badge>
        </p>
        <Field label="Coverage">{r.taskFulfilment.partsCommentary}</Field>
        <Field label={task.number === 2 ? "Position" : "Overview / purpose"}>{r.taskFulfilment.positionOrPurpose}</Field>
        <Field label="Development and support">{r.taskFulfilment.development}</Field>
        {r.taskFulfilment.missingOrIrrelevant.length > 0 && (
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">Missing, inaccurate or irrelevant</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {r.taskFulfilment.missingOrIrrelevant.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        )}
      </ReportSection>

      <ReportSection letter="C" title="Coherence and cohesion">
        <Field label="Paragraphing">{r.coherence.paragraphing}</Field>
        <Field label="Progression">{r.coherence.progression}</Field>
        <Field label="Linking and referencing">{r.coherence.linking}</Field>
        {r.coherence.problems.length > 0 && (
          <ul className="space-y-2">
            {r.coherence.problems.map((p, i) => (
              <li key={i} className="rounded-md bg-canvas px-3 py-2">
                <q className="text-danger-700">{p.excerpt}</q>
                <p className="mt-1 text-ink-soft">{p.comment}</p>
              </li>
            ))}
          </ul>
        )}
      </ReportSection>

      <ReportSection letter="D" title="Vocabulary">
        <p>{r.vocabulary.summary}</p>
        {r.vocabulary.issues.length ? (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left">
              <thead className="text-xs text-ink-muted">
                <tr>
                  <th className="pb-2 pr-3 font-medium">You wrote</th>
                  <th className="pb-2 pr-3 font-medium">Issue</th>
                  <th className="pb-2 font-medium">Better alternative</th>
                </tr>
              </thead>
              <tbody className="align-top">
                {r.vocabulary.issues.map((v, i) => (
                  <tr key={i} className="border-t border-line">
                    <td className="py-2 pr-3 text-danger-700">“{v.excerpt}”</td>
                    <td className="py-2 pr-3">
                      <Badge className="mb-1">{v.type}</Badge>
                      <p className="text-ink-soft">{v.comment}</p>
                    </td>
                    <td className="py-2 text-success-700">{v.suggestion || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No specific vocabulary problems were identified.</Empty>
        )}
      </ReportSection>

      <ReportSection letter="E" title="Grammar">
        <p>{r.grammar.summary}</p>
        <Field label="Range and variety">{r.grammar.rangeAndVariety}</Field>
        <Field label="Effect on clarity">{r.grammar.clarityImpact}</Field>
      </ReportSection>

      <ReportSection letter="F" title="Evidence-based corrections">
        {r.corrections.length ? (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left">
              <thead className="text-xs text-ink-muted">
                <tr>
                  <th className="pb-2 pr-3 font-medium">Original</th>
                  <th className="pb-2 pr-3 font-medium">Problem</th>
                  <th className="pb-2 pr-3 font-medium">Corrected version</th>
                  <th className="pb-2 font-medium">Explanation</th>
                </tr>
              </thead>
              <tbody className="align-top">
                {r.corrections.map((c, i) => (
                  <tr key={i} className="border-t border-line">
                    <td className="py-2 pr-3 text-danger-700">“{c.original}”</td>
                    <td className="py-2 pr-3">
                      <Badge className="mb-1">{c.category}</Badge>
                      <p>{c.problem}</p>
                    </td>
                    <td className="py-2 pr-3 text-success-700">{c.corrected}</td>
                    <td className="py-2 text-ink-soft">{c.explanation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No errors were listed for this response.</Empty>
        )}
        {result.removedQuotes > 0 && (
          <p className="text-xs text-ink-muted">
            {result.removedQuotes} quoted {result.removedQuotes === 1 ? "item was" : "items were"} removed because the quoted text could not be found in your response.
          </p>
        )}
      </ReportSection>

      {r.strengths.length > 0 && (
        <ReportSection title="Strengths supported by evidence">
          <ul className="space-y-2">
            {r.strengths.map((st, i) => (
              <li key={i}>
                <p>{st.point}</p>
                <q className="text-ink-soft">{st.excerpt}</q>
              </li>
            ))}
          </ul>
        </ReportSection>
      )}

      <ReportSection letter="G" title="Improvement plan">
        <ol className="list-decimal space-y-2 pl-5">
          {r.improvementPlan.map((p, i) => (
            <li key={i}>
              <p className="font-medium">{p.action}</p>
              <p className="text-ink-soft">{p.reason}</p>
            </li>
          ))}
        </ol>
      </ReportSection>

      <ReportSection letter="H" title="Illustrative revision">
        <Alert tone="info">
          This revision keeps your main ideas and shows how they could be expressed more effectively. It is an illustration, not a model answer to
          memorise, and no band is claimed for it.
        </Alert>
        <p className="whitespace-pre-wrap leading-7">{r.revision.text}</p>
        <Field label="What changed">{r.revision.notes}</Field>
      </ReportSection>

      {r.limitations.length > 0 && (
        <Alert tone="warning" title="Limitations of this assessment">
          <ul className="list-disc pl-5">
            {r.limitations.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        </Alert>
      )}
    </>
  );
}
