"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, LogOut, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { formatClock } from "@/lib/hooks/useNow";
import { cn } from "@/lib/cn";

/**
 * Top bar shown during every test: title, mode, timer, exit and submit.
 * timer: { seconds, label, warnBelow?, countUp? } or null
 */
export function ExamHeader({ title, mode, timer, onSubmit, submitLabel = "Submit", submitDisabled, submitSummary, exitHref = "/mock-test", onExit, saveNote = "Your answers are saved in this browser." }) {
  const router = useRouter();
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const warn = timer && !timer.countUp && timer.warnBelow && timer.seconds <= timer.warnBelow;

  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-3 sm:px-5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{title}</p>
          {mode && (
            <p className="text-xs text-ink-muted">
              <Badge tone={mode === "exam" ? "accent" : "neutral"} className="px-1.5 py-0">
                {mode === "exam" ? "Exam mode" : "Practice mode"}
              </Badge>
            </p>
          )}
        </div>

        {timer && (
          <div
            className={cn(
              "flex items-center gap-2 rounded-md border px-3 py-1.5 tabular-nums",
              warn ? "border-danger-200 bg-danger-50 text-danger-700" : "border-line bg-canvas",
            )}
            role="timer"
            aria-live={warn ? "polite" : "off"}
            aria-label={`${timer.label}: ${formatClock(timer.seconds)}`}
          >
            <Clock className="size-4" aria-hidden />
            <span className="hidden text-xs text-ink-muted sm:inline">{timer.label}</span>
            <span className="text-sm font-semibold">{formatClock(timer.seconds)}</span>
          </div>
        )}

        <ThemeToggle />
        <Button variant="ghost" size="sm" onClick={() => setConfirmExit(true)} aria-label="Exit test">
          <LogOut className="size-4" aria-hidden />
          <span className="hidden sm:inline">Exit</span>
        </Button>
        {onSubmit && (
          <Button size="sm" onClick={() => setConfirmSubmit(true)} disabled={submitDisabled}>
            <Send className="size-4" aria-hidden />
            <span className="hidden sm:inline">{submitLabel}</span>
          </Button>
        )}
      </div>

      <Dialog
        open={confirmExit}
        onClose={() => setConfirmExit(false)}
        title="Leave this test?"
        description={`${saveNote} Anything not yet saved may be lost, and in exam mode the timer keeps running while you are away.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmExit(false)}>
              Stay in test
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmExit(false);
                onExit?.();
                router.push(exitHref);
              }}
            >
              Exit test
            </Button>
          </>
        }
      />

      <Dialog
        open={confirmSubmit}
        onClose={() => setConfirmSubmit(false)}
        title="Submit your answers?"
        description="You cannot change your answers after submitting."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmSubmit(false)}>
              Keep working
            </Button>
            <Button
              onClick={() => {
                setConfirmSubmit(false);
                onSubmit();
              }}
            >
              Submit
            </Button>
          </>
        }
      >
        {submitSummary}
      </Dialog>
    </header>
  );
}
