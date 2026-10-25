"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { progressKey, readJSON, writeJSON, removeKey, saveReport, newReportId, clearGenerated } from "@/lib/storage/local";
import { buildNumberIndex, countAnswered } from "@/lib/tests/answers";

const SUBMIT_TIMEOUT_MS = 20000;

/**
 * State for a Listening or Reading attempt: answers, flags, timing,
 * local persistence and submission to the marking endpoint.
 */
export function useObjectiveAttempt(test) {
  const router = useRouter();
  const key = progressKey(test.module, test.id);
  const index = useMemo(() => buildNumberIndex(test), [test]);

  const [phase, setPhase] = useState("intro"); // intro | running | submitting
  const [saved, setSaved] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const submitting = useRef(false);

  useEffect(() => {
    const p = readJSON(key);
    if (p && !p.submitted && p.answers) setSaved(p);
  }, [key]);

  // Persist on every change (debounced).
  useEffect(() => {
    if (!attempt || phase === "intro") return;
    const id = setTimeout(() => {
      setSaveFailed(!writeJSON(key, { ...attempt, savedAt: Date.now() }));
    }, 300);
    return () => clearTimeout(id);
  }, [attempt, key, phase]);

  const start = useCallback(
    (mode) => {
      const fresh = {
        mode,
        answers: {},
        flags: [],
        startedAt: Date.now(),
        sectionId: test.sections[0].id,
        current: 1,
        extra: {},
      };
      setAttempt(fresh);
      setPhase("running");
      writeJSON(key, fresh);
    },
    [key, test],
  );

  const resume = useCallback(() => {
    if (!saved) return;
    setAttempt({ extra: {}, flags: [], current: 1, ...saved });
    setPhase("running");
  }, [saved]);

  const discardSaved = useCallback(() => {
    removeKey(key);
    setSaved(null);
  }, [key]);

  const setAnswer = useCallback((n, value) => {
    setAttempt((a) => ({ ...a, answers: { ...a.answers, [n]: value } }));
  }, []);

  const setSection = useCallback((sectionId) => setAttempt((a) => ({ ...a, sectionId })), []);
  const setCurrent = useCallback((n) => setAttempt((a) => (a.current === n ? a : { ...a, current: n })), []);
  const setExtra = useCallback((patch) => setAttempt((a) => ({ ...a, extra: { ...a.extra, ...patch } })), []);

  const toggleFlag = useCallback((n) => {
    setAttempt((a) => ({ ...a, flags: a.flags.includes(n) ? a.flags.filter((x) => x !== n) : [...a.flags, n] }));
  }, []);

  const submit = useCallback(
    async ({ auto = false } = {}) => {
      if (submitting.current || !attempt) return;
      submitting.current = true;
      setPhase("submitting");
      setSubmitError(null);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
      try {
        const res = await fetch("/api/mark", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ module: test.module, testId: test.id, answers: attempt.answers, token: test.token }),
          signal: controller.signal,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data) throw new Error(data?.error || `Marking failed (HTTP ${res.status}).`);

        const report = {
          id: newReportId(),
          module: test.module,
          testId: test.id,
          title: test.title,
          generated: Boolean(test.generated),
          tts: Boolean(test.speech),
          variant: test.variant ?? null,
          mode: attempt.mode,
          createdAt: new Date().toISOString(),
          durationSeconds: Math.round((Date.now() - attempt.startedAt) / 1000),
          autoSubmitted: auto,
          band: data.band,
          raw: data.raw,
          total: data.total,
          conversionTable: data.conversionTable,
          results: data.results,
          transcript: data.transcript,
          audio: data.audio,
          timings: data.timings,
          passages: data.passages,
        };
        if (!saveReport(report)) {
          throw new Error("Your answers were marked, but the report could not be saved in this browser (storage may be full or disabled).");
        }
        writeJSON(key, { ...attempt, submitted: true });
        removeKey(key);
        if (test.generated) clearGenerated(test.module, test.id);
        router.replace(`/report/${report.id}`);
      } catch (err) {
        submitting.current = false;
        setPhase("running");
        setSubmitError(
          err.name === "AbortError"
            ? "Marking took too long. Your answers are still saved here. Check your connection and try submitting again."
            : err.message,
        );
      } finally {
        clearTimeout(timeout);
      }
    },
    [attempt, key, router, test],
  );

  const answeredCount = attempt ? countAnswered(attempt.answers, index) : 0;

  return {
    phase,
    saved,
    attempt,
    index,
    answeredCount,
    saveFailed,
    submitError,
    start,
    resume,
    discardSaved,
    setAnswer,
    setSection,
    setCurrent,
    setExtra,
    toggleFlag,
    submit,
  };
}
