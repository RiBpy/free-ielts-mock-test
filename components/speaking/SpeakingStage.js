"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Mic, Square, RotateCcw, ArrowRight, Volume2, Play } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/Progress";
import { LevelMeter } from "./MicCheck";
import { speakingSteps, examinerAudioSrc, examinerLines } from "@/lib/tests/speaking";
import { speakText, stopSpeaking } from "@/lib/listening/browser-voices";
import { formatClock } from "@/lib/hooks/useNow";

const PART_NAMES = { part1: "Part 1 · Interview", part2: "Part 2 · Long turn", part3: "Part 3 · Discussion" };

/**
 * Runs the Speaking test step by step: the examiner asks (audio + text),
 * the candidate answers (recorded), and Part 3 follow-ups are added when an
 * answer is very short.
 */
export function SpeakingStage({ test, mode, recorder, onFinished }) {
  const exam = mode === "exam";
  const [steps, setSteps] = useState(() => speakingSteps(test));
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState("asking"); // asking | ready | prep | recording | recorded | error | ending
  const [recordings, setRecordings] = useState({});
  const [notes, setNotes] = useState("");
  const [prepLeft, setPrepLeft] = useState(null);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const audioRef = useRef(null);
  const runId = useRef(0);
  const stepsRef = useRef(steps);
  const recordingsRef = useRef(recordings);
  stepsRef.current = steps;
  recordingsRef.current = recordings;
  const step = steps[index];

  // Generated tests have no recorded examiner, so the browser speaks each line.
  const examinerText = useMemo(() => (test.tts ? Object.fromEntries(examinerLines(test).map((l) => [l.id, l.text])) : null), [test]);

  const stopExaminer = useCallback(() => {
    audioRef.current?.pause();
    if (examinerText) stopSpeaking();
  }, [examinerText]);

  const playExaminer = useCallback(
    (lineId) =>
      new Promise((resolve) => {
        if (examinerText) {
          setAudioBlocked(false);
          speakText(examinerText[lineId] ?? "", { gender: "male", onBlocked: () => setAudioBlocked(true) }).then(resolve);
          return;
        }
        const el = audioRef.current;
        if (!el) return resolve();
        const done = () => {
          // An interrupted clip gets here late, when the next clip may already be using the handlers.
          if (el.onended === done) {
            el.onended = null;
            el.onerror = null;
          }
          resolve();
        };
        el.onended = done;
        // If the audio file cannot load, carry on: the question is on screen.
        el.onerror = () => setTimeout(done, 1500);
        el.src = examinerAudioSrc(test.id, lineId);
        el.play().then(
          () => setAudioBlocked(false),
          (err) => {
            if (err?.name === "NotAllowedError") setAudioBlocked(true);
            setTimeout(done, 2500);
          },
        );
      }),
    [examinerText, test.id],
  );

  useEffect(() => () => stopSpeaking(), []);

  const finish = useCallback(async () => {
    const token = ++runId.current;
    setStage("ending");
    await playExaminer("end");
    if (token !== runId.current) return;
    onFinished({ steps: stepsRef.current, recordings: recordingsRef.current, notes });
  }, [notes, onFinished, playExaminer]);

  const next = useCallback(() => {
    stopExaminer();
    if (index < stepsRef.current.length - 1) setIndex((i) => i + 1);
    else finish();
  }, [finish, index, stopExaminer]);

  const beginAnswer = useCallback(async () => {
    const current = stepsRef.current[index];
    const token = runId.current;
    stopExaminer();
    setStage("recording");
    const rec = await recorder.start(current.maxAnswerSeconds);
    if (token !== runId.current) return;
    if (!rec || rec.error) {
      setStage("error");
      return;
    }
    setRecordings((r) => {
      if (r[current.id]?.url) URL.revokeObjectURL(r[current.id].url);
      return { ...r, [current.id]: rec };
    });
    // Examiner-style prompt to extend a minimal answer in Part 3.
    if (current.followUp && current.shortAnswerSeconds && rec.duration < current.shortAnswerSeconds) {
      setSteps((s) =>
        s.some((x) => x.id === current.followUp.id)
          ? s
          : [
              ...s.slice(0, index + 1),
              { kind: "question", id: current.followUp.id, partId: current.partId, text: current.followUp.text, maxAnswerSeconds: current.maxAnswerSeconds, isFollowUp: true },
              ...s.slice(index + 1),
            ],
      );
    }
    setStage("recorded");
  }, [index, recorder, stopExaminer]);

  // Run each step when it becomes current.
  useEffect(() => {
    const token = ++runId.current;
    const current = stepsRef.current[index];
    (async () => {
      setStage("asking");
      await playExaminer(current.id);
      if (token !== runId.current) return;
      if (current.kind === "intro") {
        setIndex((i) => i + 1);
      } else if (current.kind === "cue-card") {
        setPrepLeft(current.prepSeconds);
        setStage("prep");
      } else if (exam) {
        beginAnswer();
      } else {
        setStage("ready");
      }
    })();
    return () => {
      runId.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // In exam mode, move straight on after each recording. `next` is left out of the
  // dependencies: it changes with the question, so listing it would move on twice.
  useEffect(() => {
    if (exam && stage === "recorded") next();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam, stage]);

  // Part 2 preparation countdown.
  const endPrep = useCallback(async () => {
    const token = runId.current;
    setPrepLeft(null);
    setStage("asking");
    await playExaminer("part2-begin");
    if (token !== runId.current) return;
    beginAnswer();
  }, [beginAnswer, playExaminer]);

  // Counts down to a fixed end time, so re-renders and typed notes cannot slow it.
  const endPrepRef = useRef(endPrep);
  endPrepRef.current = endPrep;
  useEffect(() => {
    if (stage !== "prep") return;
    const endsAt = Date.now() + stepsRef.current[index].prepSeconds * 1000;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setPrepLeft(left);
      if (left === 0) {
        clearInterval(id);
        endPrepRef.current();
      }
    }, 250);
    return () => clearInterval(id);
  }, [stage, index]);

  const answerSteps = steps.filter((s) => s.kind !== "intro");
  const answerNumber = answerSteps.findIndex((s) => s.id === step.id) + 1;
  const rec = recordings[step.id];

  return (
    <div className="space-y-5">
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- question text is shown on screen */}
      <audio ref={audioRef} preload="auto" className="hidden" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone="accent">{PART_NAMES[step.partId]}</Badge>
        {step.kind !== "intro" && (
          <span className="text-sm text-ink-muted">
            Question {answerNumber} of {answerSteps.length}
          </span>
        )}
      </div>
      <ProgressBar value={Math.max(0, answerNumber - 1)} max={answerSteps.length} label="Test progress" />

      {audioBlocked && (
        <Alert tone="warning">
          Your browser blocked the examiner&apos;s audio. Read the question on screen, or press Replay question.
        </Alert>
      )}

      {step.kind === "cue-card" ? (
        <CueCard step={step} />
      ) : (
        <div className="rounded-lg border border-line bg-surface p-6">
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink-muted">
            <Volume2 className="size-4" aria-hidden /> Examiner{step.isFollowUp && " · follow-up"}
          </p>
          <p className="mt-2 text-xl leading-8" aria-live="polite">
            {step.text}
          </p>
        </div>
      )}

      {stage === "prep" && (
        <div className="space-y-3 rounded-lg border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <p className="font-medium">Preparation time</p>
            <p className="text-2xl font-semibold tabular-nums" role="timer" aria-live="off">
              {formatClock(prepLeft)}
            </p>
          </div>
          <label htmlFor="notes" className="block text-sm text-ink-soft">
            Notes (optional, for your own use; they are not assessed)
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={5}
            spellCheck={false}
            className="w-full rounded-md border border-line-strong bg-surface p-3 text-sm focus:border-accent-500 focus:outline-none"
          />
          <p className="text-sm text-ink-muted">Recording starts automatically when preparation time ends.</p>
          {!exam && (
            <Button variant="secondary" onClick={endPrep}>
              I&apos;m ready, start speaking now
            </Button>
          )}
        </div>
      )}

      {stage === "recording" && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-danger-200 bg-danger-50 p-5" role="status">
          <div className="flex items-center gap-3">
            <span className="relative flex size-3">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-danger-700 opacity-50" />
              <span className="relative inline-flex size-3 rounded-full bg-danger-700" />
            </span>
            <span className="font-medium text-danger-700">Recording</span>
            <span className="tabular-nums text-ink-soft">
              {formatClock(recorder.elapsed)} / {formatClock(step.maxAnswerSeconds)}
            </span>
            <LevelMeter level={recorder.level} />
          </div>
          <Button onClick={recorder.stop}>
            <Square className="size-4" aria-hidden /> Finish answer
          </Button>
        </div>
      )}

      {stage === "ready" && (
        <div className="flex flex-wrap gap-2">
          <Button size="lg" onClick={beginAnswer}>
            <Mic className="size-5" aria-hidden /> Start answer
          </Button>
          <Button variant="ghost" onClick={() => playExaminer(step.id)}>
            <Play className="size-4" aria-hidden /> Replay question
          </Button>
        </div>
      )}

      {stage === "asking" && (
        <p className="text-sm text-ink-muted" aria-live="polite">
          Listen to the examiner…
        </p>
      )}

      {stage === "recorded" && !exam && (
        <div className="space-y-3 rounded-lg border border-line bg-surface p-5">
          <p className="text-sm font-medium">Your answer ({formatClock(rec?.duration ?? 0)})</p>
          {rec?.url && <audio controls src={rec.url} className="w-full" />}
          <div className="flex flex-wrap gap-2">
            <Button onClick={next}>
              Next question <ArrowRight className="size-4" aria-hidden />
            </Button>
            <Button variant="secondary" onClick={beginAnswer}>
              <RotateCcw className="size-4" aria-hidden /> Record again
            </Button>
          </div>
        </div>
      )}

      {stage === "error" && (
        <Alert tone="danger" title="This answer was not recorded">
          <p>{recorder.error?.message ?? "The recording was empty. Check that your microphone is working."}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={beginAnswer}>
              <Mic className="size-4" aria-hidden /> Try recording again
            </Button>
            <Button size="sm" variant="secondary" onClick={next}>
              Skip this question
            </Button>
          </div>
        </Alert>
      )}
    </div>
  );
}

function CueCard({ step }) {
  const c = step.cueCard;
  return (
    <div className="rounded-lg border-2 border-ink/80 bg-surface p-6">
      <p className="text-lg font-semibold leading-7">{c.text}</p>
      <p className="mt-3 text-sm">You should say:</p>
      <ul className="mt-1 list-disc space-y-1 pl-6">
        {c.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      <p className="mt-2">{c.closing}</p>
    </div>
  );
}
