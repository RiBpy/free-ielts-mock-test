"use client";

import { RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export function ResumeNotice({ saved, onResume, onDiscard, answeredCount }) {
  if (!saved) return null;
  const when = saved.savedAt ? new Date(saved.savedAt).toLocaleString() : "earlier";
  return (
    <Alert tone="warning" title="You have an unfinished attempt">
      <p>
        Saved {when} in {saved.mode === "exam" ? "exam" : "practice"} mode
        {typeof answeredCount === "number" ? `, with ${answeredCount} answered` : ""}.
        {saved.mode === "exam" && " In exam mode the timer kept running while you were away."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={onResume}>
          <RotateCcw className="size-4" aria-hidden /> Resume attempt
        </Button>
        <Button size="sm" variant="secondary" onClick={onDiscard}>
          <Trash2 className="size-4" aria-hidden /> Discard and start again
        </Button>
      </div>
    </Alert>
  );
}
