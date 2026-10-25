"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, RotateCcw, Save } from "lucide-react";
import { ExamHeader } from "@/components/test/ExamHeader";
import { IntroLayout } from "@/components/test/IntroLayout";
import { ModePicker } from "@/components/test/ModePicker";
import { ResumeNotice } from "@/components/test/ResumeNotice";
import { WritingFigure } from "@/components/test/figures/WritingFigure";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { useNow } from "@/lib/hooks/useNow";
import { useServiceStatus } from "@/lib/hooks/useServiceStatus";
import { countWords } from "@/lib/ai/text";
import { progressKey, readJSON, writeJSON, removeKey, saveReport, newReportId, clearGenerated } from "@/lib/storage/local";
import { cn } from "@/lib/cn";

const MODES = [
  { id: "exam", title: "Exam mode", points: ["60 minutes for both tasks, counting down", "Submitted automatically when time runs out", "No spelling, grammar or vocabulary help"] },
  { id: "practice", title: "Practice mode", points: ["The timer shows elapsed time", "Submit whenever you are ready", "Still no help while writing: feedback comes after submission"] },
];

const EVALUATION_TIMEOUT_MS = 300000;

export function WritingRunner({ test }) {
  const key = progressKey("writing", test.id);
  const [saved, setSaved] = useState(null);
  const [state, setState] = useState(null);
  const [mode, setMode] = useState("exam");
  const [variant, setVariant] = useState("academic");
  const status = useServiceStatus();

  useEffect(() => {
    const p = readJSON(key);
    if (p && !p.submitted) setSaved(p);
  }, [key]);

  if (!state) {
    return (
      <IntroLayout moduleName="Writing" title={test.title}>
        <ResumeNotice
          saved={saved}
          onResume={() => setState(saved)}
          onDiscard={() => {
            removeKey(key);
            setSaved(null);
          }}
        />
        <EvaluationAvailability status={status} />
        <fieldset>
          <legend className="text-sm font-medium">Test type</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.entries(test.variants).map(([id, v]) => (
              <label
                key={id}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2 text-sm",
                  variant === id ? "border-accent-500 bg-accent-50/60 font-medium" : "border-line bg-surface",
                )}
              >
                <input type="radio" name="variant" value={id} checked={variant === id} onChange={() => setVariant(id)} className="size-4 accent-accent-600" />
                {v.label}
              </label>
            ))}
          </div>
        </fieldset>
        <section className="rounded-lg border border-line bg-surface p-5">
          <h2 className="font-semibold">Instructions</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-ink-soft">
            <li>There are two tasks. Spend about 20 minutes on Task 1 and 40 minutes on Task 2.</li>
            <li>Write at least 150 words for Task 1 and at least 250 words for Task 2. Task 2 counts for twice as much as Task 1.</li>
            <li>You can move between the tasks at any time. Your writing is kept when you switch.</li>
            <li>Spell-checking and autocorrect are switched off, as in the real test. Please disable browser extensions that correct grammar.</li>
          </ul>
        </section>
        <ModePicker value={mode} onChange={setMode} options={MODES} />
        <Button
          size="lg"
          onClick={() => {
            const fresh = { mode, variant, startedAt: Date.now(), task1: "", task2: "", activeTask: "task1" };
            writeJSON(key, fresh);
            setState(fresh);
          }}
        >
          Start test
        </Button>
      </IntroLayout>
    );
  }

  return <WritingExam test={test} initial={state} storageKey={key} status={status} />;
}

function EvaluationAvailability({ status }) {
  if (!status) return null;
  if (status.evaluation?.available) {
    return (
      <Alert tone="info">
        After you submit, both responses are sent to an AI model ({status.evaluation.model}) for assessment against the four Writing criteria. Nothing
        is sent before you submit. The result is an estimate, not an official score.
      </Alert>
    );
  }
  return (
    <Alert tone="warning" title="AI evaluation is not available on this site at the moment">
      You can still take the test under exam conditions. When you submit, your responses and word counts will be saved in a report, but no band scores
      or feedback will be produced.
    </Alert>
  );
}

function WritingExam({ test, initial, storageKey, status }) {
  const router = useRouter();
  const [s, setS] = useState(initial);
  const [phase, setPhase] = useState("writing"); // writing | evaluating | failed
  const [error, setError] = useState(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const busy = useRef(false);
  const autoSubmitted = useRef(false);
  const now = useNow(phase === "writing");
  const v = test.variants[s.variant];
  const task = s.activeTask === "task1" ? v.task1 : v.task2;
  const text = s[s.activeTask];
  const words = countWords(text);
  const elapsed = Math.floor((now - s.startedAt) / 1000);
  const limit = test.durationMinutes * 60;
  const remaining = limit - elapsed;
  const locked = phase !== "writing";

  useEffect(() => {
    const id = setTimeout(() => setSaveFailed(!writeJSON(storageKey, { ...s, savedAt: Date.now() })), 400);
    return () => clearTimeout(id);
  }, [s, storageKey]);

  const buildReport = useCallback(
    (evaluation, evaluationError) => ({
      id: newReportId(),
      module: "writing",
      testId: test.id,
      title: test.title,
      generated: Boolean(test.generated),
      variant: s.variant,
      mode: s.mode,
      createdAt: new Date().toISOString(),
      durationSeconds: Math.round((Date.now() - s.startedAt) / 1000),
      band: evaluation?.overall?.band ?? null,
      tasks: [
        { number: 1, prompt: v.task1.prompt, figure: v.task1.figure ?? null, minWords: v.task1.minWords, type: v.task1.type, response: s.task1, wordCount: countWords(s.task1) },
        { number: 2, prompt: v.task2.prompt, minWords: v.task2.minWords, type: v.task2.type, response: s.task2, wordCount: countWords(s.task2) },
      ],
      evaluation: evaluation ?? null,
      evaluationError: evaluationError ?? null,
    }),
    [s, test, v],
  );

  const finish = useCallback(
    (report) => {
      if (!saveReport(report)) {
        setError({ message: "The report could not be saved in this browser (storage may be full or disabled). Copy your writing before leaving this page." });
        setPhase("failed");
        busy.current = false;
        return;
      }
      removeKey(storageKey);
      if (test.generated) clearGenerated("writing", test.id);
      router.replace(`/report/${report.id}`);
    },
    [router, storageKey, test],
  );

  const submit = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    setPhase("evaluating");

    if (!status?.evaluation?.available) {
      finish(buildReport(null, "AI evaluation was not available when this test was submitted."));
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), EVALUATION_TIMEOUT_MS);
    try {
      const res = await fetch("/api/evaluate/writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testId: test.id, variant: s.variant, task1: s.task1, task2: s.task2, token: test.token }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        throw Object.assign(new Error(data?.error || `Evaluation failed (HTTP ${res.status}).`), { code: data?.code });
      }
      finish(buildReport(data));
    } catch (err) {
      busy.current = false;
      setPhase("failed");
      setError({
        code: err.code,
        message: err.name === "AbortError" ? "The evaluation took too long and was cancelled. Your writing is still saved." : err.message,
      });
    } finally {
      clearTimeout(timeout);
    }
  }, [buildReport, finish, s, status, test.id]);

  useEffect(() => {
    if (s.mode === "exam" && remaining <= 0 && phase === "writing" && !autoSubmitted.current) {
      autoSubmitted.current = true;
      submit();
    }
  }, [remaining, s.mode, phase, submit]);

  const timer = s.mode === "exam" ? { seconds: remaining, label: "Time left", warnBelow: 600 } : { seconds: elapsed, label: elapsed > limit ? "Over time" : "Elapsed", countUp: true };
  const w1 = countWords(s.task1);
  const w2 = countWords(s.task2);

  return (
    <div className="flex h-dvh flex-col bg-canvas">
      <ExamHeader
        title={`${test.title} · ${v.label}`}
        mode={s.mode}
        timer={phase === "writing" ? timer : null}
        onSubmit={phase === "writing" ? submit : null}
        submitDisabled={locked}
        submitSummary={
          <ul className="list-disc space-y-1 pl-5">
            <li className={w1 < v.task1.minWords ? "text-warning-700" : ""}>
              Task 1: {w1} words {w1 < v.task1.minWords && `(below the ${v.task1.minWords}-word minimum)`}
            </li>
            <li className={w2 < v.task2.minWords ? "text-warning-700" : ""}>
              Task 2: {w2} words {w2 < v.task2.minWords && `(below the ${v.task2.minWords}-word minimum)`}
            </li>
            {status?.evaluation?.available ? (
              <li>Both responses will be sent for AI evaluation. This usually takes one to three minutes.</li>
            ) : (
              <li>AI evaluation is unavailable, so your responses will be saved without scores.</li>
            )}
          </ul>
        }
      />

      <div className="no-print border-b border-line bg-surface px-3 py-2 sm:px-5">
        <div className="mx-auto max-w-[1600px]">
          <Tabs
            label="Tasks"
            idPrefix="task"
            value={s.activeTask}
            onChange={(id) => setS((x) => ({ ...x, activeTask: id }))}
            items={[
              { id: "task1", label: "Task 1", badge: <Badge tone={w1 >= v.task1.minWords ? "success" : "neutral"}>{w1} words</Badge> },
              { id: "task2", label: "Task 2", badge: <Badge tone={w2 >= v.task2.minWords ? "success" : "neutral"}>{w2} words</Badge> },
            ]}
          />
        </div>
      </div>

      {phase === "evaluating" && (
        <div role="status" aria-live="assertive" className="border-b border-line bg-accent-50 px-4 py-3">
          <p className="mx-auto flex max-w-[1600px] items-center gap-2 text-sm text-accent-900">
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
            Evaluating both tasks against the IELTS Writing criteria. This usually takes one to three minutes. Please keep this page open.
          </p>
        </div>
      )}
      {(phase === "failed" || saveFailed) && (
        <div className="mx-auto w-full max-w-[1600px] space-y-2 px-3 pt-3 sm:px-5">
          {phase === "failed" && (
            <Alert tone="danger" title="Your writing was not evaluated">
              <p>{error?.message}</p>
              <p className="mt-1">Your responses are saved and locked. You can try again, or save them in a report without scores.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" onClick={submit}>
                  <RotateCcw className="size-4" aria-hidden /> Try evaluation again
                </Button>
                <Button size="sm" variant="secondary" onClick={() => finish(buildReport(null, error?.message))}>
                  <Save className="size-4" aria-hidden /> Save without evaluation
                </Button>
              </div>
            </Alert>
          )}
          {saveFailed && <Alert tone="warning">Your writing could not be saved in this browser. Do not reload the page until you submit.</Alert>}
        </div>
      )}

      <div
        id={`task-panel-${s.activeTask}`}
        role="tabpanel"
        aria-labelledby={`task-${s.activeTask}`}
        className="mx-auto grid min-h-0 w-full max-w-[1600px] flex-1 overflow-y-auto lg:grid-cols-2 lg:overflow-hidden"
      >
        <div className="border-line bg-surface px-4 py-6 sm:px-8 lg:min-h-0 lg:overflow-y-auto lg:border-r">
          <p className="text-sm font-semibold">{s.activeTask === "task1" ? "Writing Task 1" : "Writing Task 2"}</p>
          <p className="mt-1 text-sm text-ink-muted">{task.instructions}</p>
          <div className="mt-4 space-y-3 whitespace-pre-line rounded-md border border-line bg-canvas px-4 py-4 text-[0.95rem] leading-7">{task.prompt}</div>
          {task.figure && (
            <div className="mt-4">
              <WritingFigure figure={task.figure} />
            </div>
          )}
          <p className="mt-4 text-sm font-medium">Write at least {task.minWords} words.</p>
        </div>
        <div className="flex min-h-[60vh] flex-col px-4 py-6 sm:px-8 lg:min-h-0">
          <label htmlFor="writing-area" className="sr-only">
            Your response to {s.activeTask === "task1" ? "Task 1" : "Task 2"}
          </label>
          <textarea
            id="writing-area"
            value={text}
            readOnly={locked}
            maxLength={12000}
            onChange={(e) => setS((x) => ({ ...x, [x.activeTask]: e.target.value }))}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="sentences"
            autoComplete="off"
            data-gramm="false"
            data-gramm_editor="false"
            data-enable-grammarly="false"
            className="min-h-0 w-full flex-1 resize-none rounded-md border border-line-strong bg-surface p-4 text-[0.95rem] leading-7 focus:border-accent-500 focus:outline-none read-only:bg-canvas"
            placeholder="Type your answer here."
          />
          <div className="mt-2 flex items-center justify-between text-sm" aria-live="polite">
            <span className={cn("tabular-nums", words < task.minWords ? "text-ink-muted" : "text-success-700")}>
              Word count: <strong>{words}</strong>
            </span>
            {words < task.minWords && <span className="text-ink-muted">{task.minWords - words} more to reach the minimum</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
