"use client";

import { useState } from "react";
import { Mic, Square, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { formatClock } from "@/lib/hooks/useNow";

export function LevelMeter({ level }) {
  return (
    <div className="flex h-3 w-32 items-center gap-0.5" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} className={`h-full flex-1 rounded-sm ${level * 12 > i ? (i > 9 ? "bg-danger-700" : "bg-accent-600") : "bg-line"}`} />
      ))}
    </div>
  );
}

/** Ask for microphone permission and let the candidate test a short recording. */
export function MicCheck({ recorder, onReady }) {
  const [sample, setSample] = useState(null);

  async function recordSample() {
    setSample(null);
    const r = await recorder.start(8);
    if (r && !r.error) setSample(r);
  }

  return (
    <section className="space-y-4 rounded-lg border border-line bg-surface p-5">
      <h2 className="font-semibold">Microphone check</h2>
      <p className="text-sm leading-6 text-ink-soft">
        The Speaking test records your answers so they can be transcribed and assessed after you finish. Your browser will ask for permission to use the
        microphone. Recordings stay in this browser tab until you choose to submit them.
      </p>

      {recorder.error && (
        <Alert tone="danger" title="Microphone problem">
          {recorder.error.message}
        </Alert>
      )}

      {recorder.permission !== "granted" ? (
        <Button onClick={recorder.requestPermission} disabled={recorder.permission === "requesting" || !recorder.supported}>
          <Mic className="size-4" aria-hidden /> {recorder.permission === "requesting" ? "Waiting for permission…" : "Allow microphone"}
        </Button>
      ) : (
        <div className="space-y-3">
          <p className="flex items-center gap-2 text-sm text-success-700">
            <CircleCheck className="size-4" aria-hidden /> Microphone connected
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {recorder.recording ? (
              <Button variant="secondary" onClick={recorder.stop}>
                <Square className="size-4" aria-hidden /> Stop ({formatClock(recorder.elapsed)})
              </Button>
            ) : (
              <Button variant="secondary" onClick={recordSample}>
                <Mic className="size-4" aria-hidden /> Record a test clip
              </Button>
            )}
            <LevelMeter level={recorder.level} />
          </div>
          {sample && (
            <div className="space-y-1">
              <p className="text-sm text-ink-soft">Play it back. Can you hear yourself clearly?</p>
              <audio controls src={sample.url} className="w-full max-w-md" />
            </div>
          )}
          <Button onClick={onReady} disabled={recorder.recording}>
            Continue to the test
          </Button>
        </div>
      )}
    </section>
  );
}
