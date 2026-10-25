"use client";

import { ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { isAnswered } from "@/lib/tests/answers";
import { cn } from "@/lib/cn";

/**
 * Bottom navigation listing every question by part, in the style of the
 * computer-delivered test. Answered numbers are filled; flagged ones marked.
 */
export function QuestionNav({ sections, index, answers, flags, current, onJump, onToggleFlag, activeSectionId }) {
  const numbers = Object.keys(index).map(Number).sort((a, b) => a - b);
  const pos = numbers.indexOf(current);

  return (
    <nav aria-label="Question navigation" className="no-print sticky bottom-0 z-20 border-t border-line bg-surface">
      <div className="mx-auto flex max-w-[1600px] items-center gap-2 px-2 py-2 sm:px-4">
        <Button variant="ghost" size="sm" onClick={() => pos > 0 && onJump(numbers[pos - 1])} disabled={pos <= 0} aria-label="Previous question">
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        <div className="relative flex min-w-0 flex-1 gap-4 overflow-x-auto py-1">
          {sections.map((s) => {
            const sNumbers = numbers.filter((n) => index[n].sectionId === s.id);
            const done = sNumbers.filter((n) => isAnswered(answers, index, n)).length;
            return (
              <div key={s.id} className="flex shrink-0 items-center gap-1.5">
                <span className={cn("mr-1 text-xs font-medium", s.id === activeSectionId ? "text-accent-700" : "text-ink-muted")}>
                  {s.title}
                  <span className="sr-only">
                    , {done} of {sNumbers.length} answered
                  </span>
                </span>
                {sNumbers.map((n) => {
                  const answered = isAnswered(answers, index, n);
                  const flagged = flags.includes(n);
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => onJump(n)}
                      aria-label={`Question ${n}${answered ? ", answered" : ", not answered"}${flagged ? ", flagged for review" : ""}`}
                      aria-current={n === current ? "true" : undefined}
                      className={cn(
                        "relative h-7 min-w-7 rounded border px-1 text-xs font-semibold tabular-nums transition-colors",
                        answered ? "border-accent-600 bg-accent-600 text-white" : "border-line-strong bg-surface text-ink-soft hover:bg-canvas",
                        n === current && "ring-2 ring-accent-500 ring-offset-1",
                      )}
                    >
                      {n}
                      {flagged && <span aria-hidden className="absolute -right-1 -top-1 size-2.5 rounded-full border border-surface bg-warning-700" />}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
        <Button
          variant={flags.includes(current) ? "secondary" : "ghost"}
          size="sm"
          onClick={() => onToggleFlag(current)}
          aria-pressed={flags.includes(current)}
          title="Flag the current question for review"
        >
          <Flag className={cn("size-4", flags.includes(current) && "fill-warning-700 text-warning-700")} aria-hidden />
          <span className="hidden lg:inline">Review {current}</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => pos < numbers.length - 1 && onJump(numbers[pos + 1])} disabled={pos >= numbers.length - 1} aria-label="Next question">
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </nav>
  );
}

/** Scroll a question into view and focus its first control. */
export function focusQuestion(n) {
  requestAnimationFrame(() => {
    const el = document.getElementById(`q-${n}`);
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.focus({ preventScroll: true });
  });
}
