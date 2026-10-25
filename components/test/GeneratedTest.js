"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LoaderCircle, RotateCcw, Sparkles } from "lucide-react";
import { IntroLayout } from "@/components/test/IntroLayout";
import { ListeningRunner } from "@/components/listening/ListeningRunner";
import { ReadingRunner } from "@/components/reading/ReadingRunner";
import { WritingRunner } from "@/components/writing/WritingRunner";
import { SpeakingRunner } from "@/components/speaking/SpeakingRunner";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { useServiceStatus } from "@/lib/hooks/useServiceStatus";
import { clearGenerated, loadGenerated, progressKey, removeKey, saveGenerated } from "@/lib/storage/local";

const RUNNERS = { listening: ListeningRunner, reading: ReadingRunner, writing: WritingRunner, speaking: SpeakingRunner };
const GENERATE_TIMEOUT_MS = 300000;

const EXPECTED = {
  listening: "four parts and 40 questions",
  reading: "three passages and 40 questions",
  writing: "Academic and General Training versions of both tasks",
  speaking: "all three parts of the interview",
};

/**
 * Asks the server to write a brand-new test with AI, keeps it in this browser
 * (so a reload does not lose it), then hands it to the normal test runner.
 */
export function GeneratedTest({ module, moduleName }) {
  const status = useServiceStatus();
  const [state, setState] = useState({ phase: "checking" }); // checking | resume | generating | ready | error | unavailable
  const [elapsed, setElapsed] = useState(0);
  const started = useRef(false);

  const generate = useCallback(async () => {
    const previous = loadGenerated(module)?.test;
    if (previous) {
      removeKey(progressKey(module, previous.id));
      clearGenerated(module);
    }
    setState({ phase: "generating" });
    setElapsed(0);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GENERATE_TIMEOUT_MS);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ module }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.test) throw new Error(data?.error || `The test could not be generated (HTTP ${res.status}).`);
      const test = { ...data.test, token: data.token, generator: data.generator };
      saveGenerated(test);
      setState({ phase: "ready", test });
    } catch (err) {
      setState({
        phase: "error",
        message: err.name === "AbortError" ? "Writing the test took too long and was cancelled. Please try again." : err.message,
      });
    } finally {
      clearTimeout(timeout);
    }
  }, [module]);

  // Continue an unfinished generated test, or start writing a new one straight away.
  useEffect(() => {
    if (started.current || !status) return;
    started.current = true;
    const saved = loadGenerated(module);
    const wantsNew = new URLSearchParams(window.location.search).has("new");
    if (saved?.test && !wantsNew) setState({ phase: "resume", saved });
    else if (!status.evaluation?.available) setState({ phase: "unavailable" });
    else generate();
  }, [generate, module, status]);

  useEffect(() => {
    if (state.phase !== "generating") return;
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [state.phase]);

  if (state.phase === "ready") {
    const Runner = RUNNERS[module];
    return <Runner test={state.test} />;
  }

  return (
    <IntroLayout moduleName={`${moduleName} · AI-generated`} title={`New ${moduleName} test`}>
      {(state.phase === "checking" || state.phase === "generating") && (
        <section className="rounded-lg border border-line bg-surface p-6" role="status" aria-live="polite">
          <div className="flex items-center gap-3">
            <LoaderCircle className="size-5 animate-spin text-accent-700" aria-hidden />
            <p className="font-medium">{state.phase === "checking" ? "Checking that AI is available…" : "Writing a brand-new test for you…"}</p>
          </div>
          {state.phase === "generating" && (
            <>
              <p className="mt-3 text-sm leading-6 text-ink-soft">
                The AI is writing {EXPECTED[module]}, and every answer is checked before the test is shown. This usually takes between 30 seconds and two
                minutes. Please keep this page open.
              </p>
              <p className="mt-2 text-xs tabular-nums text-ink-muted">{elapsed} s</p>
            </>
          )}
        </section>
      )}

      {state.phase === "resume" && (
        <section className="space-y-4 rounded-lg border border-line bg-surface p-5">
          <div>
            <h2 className="font-semibold">You have an unfinished AI test</h2>
            <p className="mt-1 text-sm text-ink-soft">
              {state.saved.test.title}, created {new Date(state.saved.createdAt).toLocaleString()}.
            </p>
            <p className="mt-1 text-sm text-ink-muted">{state.saved.test.summary}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setState({ phase: "ready", test: state.saved.test })}>Continue this test</Button>
            <Button variant="secondary" onClick={generate} disabled={!status?.evaluation?.available}>
              <Sparkles className="size-4" aria-hidden /> Generate a different test
            </Button>
          </div>
          <p className="text-xs text-ink-muted">Generating a different test discards this one and any answers you saved for it.</p>
        </section>
      )}

      {state.phase === "error" && (
        <Alert tone="danger" title="The test could not be generated">
          <p>{state.message}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={generate}>
              <RotateCcw className="size-4" aria-hidden /> Try again
            </Button>
            <ButtonLink size="sm" variant="secondary" href={`/mock-test#${module}`}>
              Choose a ready-made test
            </ButtonLink>
          </div>
        </Alert>
      )}

      {state.phase === "unavailable" && (
        <Alert tone="warning" title="AI test generation is not available on this site at the moment">
          <p>New tests are written by the same AI service that assesses Writing and Speaking, and it is not configured here.</p>
          <p className="mt-2">
            <Link href={`/mock-test#${module}`} className="font-medium underline">
              Choose a ready-made {moduleName} test
            </Link>
          </p>
        </Alert>
      )}

      <section className="rounded-lg border border-line bg-surface p-5 text-sm leading-6 text-ink-soft">
        <h2 className="font-semibold text-ink">About AI-generated tests</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Every test is new: the passages, recordings, questions and prompts are written for you when you ask.</li>
          <li>Answers are hidden in an encrypted form until you submit, and Listening and Reading are still marked against a fixed answer key.</li>
          <li>Generated tests are not reviewed by a person and are not calibrated, so occasional errors are possible and bands are rougher estimates.</li>
          {module === "listening" && <li>The recording is read aloud by your browser&apos;s built-in voices, so it sounds less natural than the ready-made tests.</li>}
          {module === "speaking" && <li>The examiner&apos;s questions are read aloud by your browser&apos;s built-in voices.</li>}
        </ul>
      </section>
    </IntroLayout>
  );
}
