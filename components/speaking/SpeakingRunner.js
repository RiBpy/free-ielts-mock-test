"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Mic } from "lucide-react";
import { IntroLayout } from "@/components/test/IntroLayout";
import { ModePicker } from "@/components/test/ModePicker";
import { ExamHeader } from "@/components/test/ExamHeader";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { useRecorder } from "@/lib/hooks/useRecorder";
import { useServiceStatus } from "@/lib/hooks/useServiceStatus";
import { useNow } from "@/lib/hooks/useNow";
import { saveReport, newReportId, clearGenerated } from "@/lib/storage/local";
import { MicCheck } from "./MicCheck";
import { SpeakingStage } from "./SpeakingStage";
import { SpeakingReview } from "./SpeakingReview";

const MODES = [
  {
    id: "exam",
    title: "Exam mode",
    points: ["Questions follow on automatically, as with a real examiner", "Each answer is recorded once, with no retries", "No hints or feedback until the end"],
  },
  {
    id: "practice",
    title: "Practice mode",
    points: ["You start each answer when you are ready", "Listen back and re-record any answer", "Still no hints or feedback until the end"],
  },
];

const TRANSCRIBE_TIMEOUT_MS = 120000;
const EVALUATE_TIMEOUT_MS = 300000;
// Free speech-to-text services accept only so many requests a minute, and a test has
// about 15 answers, so a busy service is waited out instead of stopping the evaluation.
const BUSY_WAITS_MS = [10000, 20000, 30000, 30000];

function extensionFor(mime) {
  if (mime.includes("mp4")) return "m4a";
  if (mime.includes("ogg")) return "ogg";
  return "webm";
}

async function postWithTimeout(url, init, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) throw Object.assign(new Error(data?.error || `Request failed (HTTP ${res.status}).`), { code: data?.code });
    return data;
  } catch (err) {
    if (err.name === "AbortError") throw new Error("The request took too long. Check your connection and try again.");
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/** Transcribe one answer. Waits while the service is busy, and tries once more after any other failure. */
async function transcribe(form, onBusy) {
  let waits = 0;
  let retried = false;
  for (;;) {
    try {
      return await postWithTimeout("/api/speaking/transcribe", { method: "POST", body: form }, TRANSCRIBE_TIMEOUT_MS);
    } catch (err) {
      if (err.code === "rate_limited" && waits < BUSY_WAITS_MS.length) {
        onBusy();
        await new Promise((resolve) => setTimeout(resolve, BUSY_WAITS_MS[waits]));
        waits += 1;
      } else if (retried || ["rate_limited", "not_configured", "local_rate_limited"].includes(err.code)) {
        throw err;
      } else {
        retried = true;
      }
    }
  }
}

export function SpeakingRunner({ test }) {
  const router = useRouter();
  const recorder = useRecorder();
  const status = useServiceStatus();
  const [mode, setMode] = useState("exam");
  const [phase, setPhase] = useState("intro"); // intro | check | test | review | processing
  const [startedAt, setStartedAt] = useState(null);
  const [result, setResult] = useState(null); // { steps, recordings, notes }
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);
  const transcripts = useRef({});
  const busy = useRef(false);
  const now = useNow(phase === "test");

  // Recordings exist only in this tab, so warn before the page is closed.
  useEffect(() => {
    if (phase !== "test" && phase !== "review" && phase !== "processing") return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [phase]);

  const answered = result ? result.steps.filter((s) => s.kind !== "intro" && result.recordings[s.id]?.blob) : [];

  const saveAndOpen = useCallback(
    (evaluation, evaluationError) => {
      const report = {
        id: newReportId(),
        module: "speaking",
        testId: test.id,
        title: test.title,
        generated: Boolean(test.generated),
        mode,
        createdAt: new Date().toISOString(),
        durationSeconds: startedAt ? Math.round((Date.now() - startedAt) / 1000) : null,
        band: evaluation?.overall?.band ?? null,
        questions: result.steps
          .filter((s) => s.kind !== "intro")
          .map((s) => ({
            id: s.id,
            partId: s.partId,
            text: s.kind === "cue-card" ? s.cueCard.text : s.text,
            bullets: s.cueCard?.bullets ?? null,
            recorded: Boolean(result.recordings[s.id]?.blob),
            durationSec: result.recordings[s.id]?.duration ?? null,
            transcript: transcripts.current[s.id]?.text ?? null,
          })),
        notes: result.notes || null,
        evaluation: evaluation ?? null,
        evaluationError: evaluationError ?? null,
      };
      if (!saveReport(report)) {
        setError({ message: "The report could not be saved in this browser (storage may be full or disabled)." });
        setPhase("review");
        busy.current = false;
        return;
      }
      recorder.release();
      if (test.generated) clearGenerated("speaking", test.id);
      router.replace(`/report/${report.id}`);
    },
    [mode, recorder, result, router, startedAt, test],
  );

  const evaluate = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    setPhase("processing");
    try {
      const todo = answered.filter((s) => !transcripts.current[s.id]);
      let done = answered.length - todo.length;
      for (const step of todo) {
        const label = `Transcribing answer ${done + 1} of ${answered.length}`;
        const show = (text) => setProgress({ label: text, value: done, max: answered.length + 1 });
        show(label);
        const rec = result.recordings[step.id];
        const form = new FormData();
        form.append("file", rec.blob, `answer.${extensionFor(rec.mimeType)}`);
        form.append("testId", test.id);
        form.append("responseId", step.id);
        if (test.token) form.append("token", test.token);
        transcripts.current[step.id] = await transcribe(form, () => show(`${label}: the service is busy, waiting a moment`));
        done += 1;
      }
      setProgress({ label: "Assessing your speaking against the four criteria", value: answered.length, max: answered.length + 1 });
      const responses = result.steps
        .filter((s) => s.kind !== "intro")
        .map((s) => ({
          id: s.id,
          durationSec: Math.min(200, Math.round((result.recordings[s.id]?.duration ?? 0) * 10) / 10),
          transcript: transcripts.current[s.id]?.text ?? null,
          words: transcripts.current[s.id]?.words ?? null,
          pronunciation: transcripts.current[s.id]?.pronunciation ?? null,
        }));
      const evaluation = await postWithTimeout(
        "/api/evaluate/speaking",
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ testId: test.id, mode, responses, token: test.token }) },
        EVALUATE_TIMEOUT_MS,
      );
      saveAndOpen(evaluation);
    } catch (err) {
      busy.current = false;
      setPhase("review");
      setError({ message: err.message, transcribed: Object.keys(transcripts.current).length });
    }
  }, [answered, mode, result, saveAndOpen, test.id]);

  if (phase === "intro" || phase === "check") {
    return (
      <IntroLayout moduleName="Speaking" title={test.title}>
        {phase === "intro" ? (
          <>
            <section className="rounded-lg border border-line bg-surface p-5">
              <h2 className="font-semibold">How this test works</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-ink-soft">
                <li>Part 1: short questions about familiar topics, one at a time.</li>
                <li>Part 2: a cue card. You get one minute to prepare and make notes, then speak for up to two minutes. Recording stops automatically at two minutes.</li>
                <li>Part 3: a discussion of more abstract questions linked to Part 2.</li>
                <li>
                  The examiner&apos;s voice is computer-generated
                  {test.tts ? " by your browser, so it depends on the voices installed on your device" : ""}. Each question is also shown on screen.
                </li>
                <li>Find a quiet room and speak at your normal volume. The whole test takes 11–14 minutes.</li>
              </ul>
            </section>
            <Alert tone="info" title="Your recordings and privacy">
              Your answers are recorded in this browser tab only. Nothing is uploaded during the test. When you finish, you will see exactly what will be sent
              for transcription and assessment, and you decide whether to send it. Recordings are not stored by this site, and they are lost if you close the
              tab.
            </Alert>
            {status && (!status.transcription?.available || !status.evaluation?.available) && (
              <Alert tone="warning" title="Automatic assessment is not available on this site at the moment">
                You can still take the test and listen back to your answers, but they cannot be transcribed or scored.
              </Alert>
            )}
            <ModePicker value={mode} onChange={setMode} options={MODES} />
            <Button size="lg" onClick={() => setPhase("check")} disabled={!recorder.supported}>
              <Mic className="size-5" aria-hidden /> Continue to microphone check
            </Button>
            {!recorder.supported && (
              <Alert tone="danger">This browser cannot record audio. Please use a recent version of Chrome, Edge, Firefox or Safari.</Alert>
            )}
          </>
        ) : (
          <MicCheck
            recorder={recorder}
            onReady={() => {
              setStartedAt(Date.now());
              setPhase("test");
            }}
          />
        )}
      </IntroLayout>
    );
  }

  const elapsed = startedAt ? Math.floor((now - startedAt) / 1000) : 0;

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <ExamHeader
        title={test.title}
        mode={mode}
        timer={phase === "test" ? { seconds: elapsed, label: "Elapsed", countUp: true } : null}
        onExit={() => recorder.release()}
        saveNote="Your recordings are kept only in this tab and will be lost."
      />
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
        {phase === "test" && (
          <SpeakingStage
            test={test}
            mode={mode}
            recorder={recorder}
            onFinished={(r) => {
              setResult(r);
              setPhase("review");
            }}
          />
        )}
        {(phase === "review" || phase === "processing") && result && (
          <SpeakingReview
            test={test}
            result={result}
            status={status}
            processing={phase === "processing"}
            progress={progress}
            error={error}
            onEvaluate={evaluate}
            onSaveWithout={() => saveAndOpen(null, error?.message ?? "Not submitted for evaluation.")}
          />
        )}
      </main>
    </div>
  );
}
