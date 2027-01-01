"use client";

import { LoaderCircle, Upload, Save, Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/Progress";
import { formatClock } from "@/lib/hooks/useNow";

const PART_NAMES = { part1: "Part 1", part2: "Part 2", part3: "Part 3" };

/** End-of-test screen: listen back, see what will be uploaded, and choose whether to submit. */
export function SpeakingReview({ test, result, status, processing, progress, error, onEvaluate, onSaveWithout }) {
  const items = result.steps.filter((s) => s.kind !== "intro");
  const recorded = items.filter((s) => result.recordings[s.id]?.blob);
  const missing = items.length - recorded.length;
  const totalSeconds = recorded.reduce((t, s) => t + result.recordings[s.id].duration, 0);
  const totalBytes = recorded.reduce((t, s) => t + result.recordings[s.id].blob.size, 0);
  const canEvaluate = status?.transcription?.available && status?.evaluation?.available;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">You have finished the Speaking test</h1>
        <p className="mt-1 text-ink-soft">
          {recorded.length} of {items.length} answers recorded, {formatClock(totalSeconds)} in total.
          {missing > 0 && ` ${missing} ${missing === 1 ? "question has" : "questions have"} no recording and will be treated as unanswered.`}
        </p>
      </div>

      {error && (
        <Alert tone="danger" title="Evaluation did not complete">
          <p>{error.message}</p>
          {error.transcribed > 0 && <p className="mt-1">{error.transcribed} answers were already transcribed and will not be uploaded again if you retry.</p>}
        </Alert>
      )}

      {canEvaluate ? (
        <section className="rounded-lg border border-line bg-surface p-5">
          <h2 className="font-semibold">Before you submit</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-ink-soft">
            <li>
              Your {recorded.length} recordings ({(totalBytes / 1024 / 1024).toFixed(1)} MB) will be uploaded one at a time to a speech-to-text service (
              {status.transcription.model}) to create transcripts with word timings.
            </li>
            <li>The transcripts and timing measurements, but not the audio, are then sent to an AI model ({status.evaluation.model}) for assessment.</li>
            <li>This site does not store your recordings or transcripts on its servers. Your report is saved only in this browser.</li>
            <li>
              {status.pronunciation?.available
                ? "Pronunciation is assessed from the audio by a separate pronunciation-analysis service."
                : "Pronunciation cannot be judged from a transcript, and no audio-based pronunciation analysis is configured, so Pronunciation will not be scored and no overall Speaking band will be calculated."}
            </li>
          </ul>
          {processing ? (
            <div className="mt-4 space-y-2" role="status" aria-live="polite">
              <p className="flex items-center gap-2 text-sm font-medium">
                <LoaderCircle className="size-4 animate-spin text-accent-600" aria-hidden /> {progress?.label ?? "Working…"}
              </p>
              <ProgressBar value={progress?.value ?? 0} max={progress?.max ?? 1} label="Evaluation progress" />
              <p className="text-xs text-ink-muted">This usually takes two to four minutes. Please keep this tab open.</p>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={onEvaluate} disabled={recorded.length === 0}>
                <Upload className="size-4" aria-hidden /> {error ? "Try again" : "Upload and evaluate"}
              </Button>
              <Button variant="secondary" onClick={onSaveWithout}>
                <Save className="size-4" aria-hidden /> Finish without evaluation
              </Button>
            </div>
          )}
        </section>
      ) : (
        <Alert tone="warning" title="Automatic assessment is not available">
          <p>Transcription or AI evaluation is not configured on this site, so your answers cannot be scored. You can listen back and download them below.</p>
          <Button size="sm" variant="secondary" className="mt-3" onClick={onSaveWithout}>
            <Save className="size-4" aria-hidden /> Save a report of the questions
          </Button>
        </Alert>
      )}

      <section aria-labelledby="answers-heading">
        <h2 id="answers-heading" className="font-semibold">
          Your answers
        </h2>
        <p className="mt-1 text-sm text-ink-muted">Recordings are kept only while this tab is open. Download any you want to keep.</p>
        <ol className="mt-3 divide-y divide-line rounded-lg border border-line bg-surface">
          {items.map((s) => {
            const rec = result.recordings[s.id];
            return (
              <li key={s.id} className="space-y-2 px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm">
                    <Badge className="mr-2">{PART_NAMES[s.partId]}</Badge>
                    {s.kind === "cue-card" ? s.cueCard.text : s.text}
                  </p>
                  {rec?.blob ? <span className="text-xs tabular-nums text-ink-muted">{formatClock(rec.duration)}</span> : <Badge tone="warning">Not recorded</Badge>}
                </div>
                {rec?.url && (
                  <div className="flex items-center gap-2">
                    <audio controls src={rec.url} className="h-9 w-full" />
                    <a
                      href={rec.url}
                      download={`${test.id}-${s.id}.${rec.mimeType.includes("mp4") ? "m4a" : rec.mimeType.includes("ogg") ? "ogg" : "webm"}`}
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-line hover:bg-canvas"
                      aria-label="Download this recording"
                    >
                      <Download className="size-4" aria-hidden />
                    </a>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
