"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, ListChecks } from "lucide-react";
import { useObjectiveAttempt } from "@/lib/hooks/useObjectiveAttempt";
import { useNow } from "@/lib/hooks/useNow";
import { ExamHeader } from "@/components/test/ExamHeader";
import { QuestionNav, focusQuestion } from "@/components/test/QuestionNav";
import { QuestionGroup } from "@/components/test/questions/QuestionGroup";
import { IntroLayout } from "@/components/test/IntroLayout";
import { ModePicker } from "@/components/test/ModePicker";
import { ResumeNotice } from "@/components/test/ResumeNotice";
import { SubmittingOverlay } from "@/components/test/SubmittingOverlay";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Passage } from "./Passage";
import { buildNumberIndex, countAnswered } from "@/lib/tests/answers";
import { cn } from "@/lib/cn";

const MODES = [
  { id: "exam", title: "Exam mode", points: ["60 minutes, counting down", "Answers are submitted automatically when time runs out"] },
  { id: "practice", title: "Practice mode", points: ["The timer shows elapsed time", "No automatic submission"] },
];

export function ReadingRunner({ test }) {
  const a = useObjectiveAttempt(test);
  const [mode, setMode] = useState("exam");

  if (a.phase === "intro") {
    return (
      <IntroLayout moduleName={test.variant === "general" ? "General Training Reading" : "Academic Reading"} title={test.title}>
        <ResumeNotice
          saved={a.saved}
          onResume={a.resume}
          onDiscard={a.discardSaved}
          answeredCount={a.saved ? countAnswered(a.saved.answers, buildNumberIndex(test)) : undefined}
        />
        <section className="rounded-lg border border-line bg-surface p-5">
          <h2 className="font-semibold">Instructions</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-ink-soft">
            <li>There are three passages and 40 questions. Spend about 20 minutes on each passage.</li>
            <li>Answer every question. There is no penalty for wrong answers.</li>
            <li>For completion questions, follow the word limit exactly. Answers over the limit are marked wrong.</li>
            <li>Spelling must be correct. Capital letters do not matter.</li>
            <li>Use the numbers at the bottom of the screen to move between questions, and the flag to mark questions to review.</li>
          </ul>
        </section>
        <ModePicker value={mode} onChange={setMode} options={MODES} />
        <Button size="lg" onClick={() => a.start(mode)}>
          Start test
        </Button>
      </IntroLayout>
    );
  }

  return <ReadingExam test={test} a={a} />;
}

function ReadingExam({ test, a }) {
  const { attempt } = a;
  const now = useNow(true);
  const [mobileView, setMobileView] = useState("passage");
  const autoSubmitted = useRef(false);
  const section = test.sections.find((s) => s.id === attempt.sectionId) ?? test.sections[0];
  const limit = test.durationMinutes * 60;
  const elapsed = Math.floor((now - attempt.startedAt) / 1000);
  const remaining = limit - elapsed;

  useEffect(() => {
    if (attempt.mode === "exam" && remaining <= 0 && !autoSubmitted.current) {
      autoSubmitted.current = true;
      a.submit({ auto: true });
    }
  }, [remaining, attempt.mode, a]);

  const timer =
    attempt.mode === "exam"
      ? { seconds: remaining, label: "Time left", warnBelow: 300 }
      : { seconds: elapsed, label: elapsed > limit ? "Over time" : "Elapsed", countUp: true };

  function jump(n) {
    const info = a.index[n];
    if (info.sectionId !== attempt.sectionId) a.setSection(info.sectionId);
    a.setCurrent(n);
    setMobileView("questions");
    focusQuestion(n);
  }

  const unanswered = 40 - a.answeredCount;

  return (
    <div className="flex h-dvh flex-col bg-canvas">
      <ExamHeader
        title={test.title}
        mode={attempt.mode}
        timer={timer}
        onSubmit={() => a.submit()}
        submitDisabled={a.phase === "submitting"}
        submitSummary={
          <p>
            You have answered {a.answeredCount} of {test.questionCount} questions.
            {unanswered > 0 && ` ${unanswered} ${unanswered === 1 ? "question is" : "questions are"} unanswered and will score zero.`}
            {attempt.flags.length > 0 && ` ${attempt.flags.length} flagged for review.`}
          </p>
        }
      />
      {a.phase === "submitting" && <SubmittingOverlay />}

      <div className="no-print border-b border-line bg-surface px-3 py-2 sm:px-5">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2">
          <Tabs
            label="Passages"
            idPrefix="passage"
            items={test.sections.map((s) => ({ id: s.id, label: s.title }))}
            value={section.id}
            onChange={(id) => {
              a.setSection(id);
              setMobileView("passage");
            }}
          />
          <div className="flex rounded-md border border-line p-0.5 lg:hidden" role="group" aria-label="Show">
            {[
              { id: "passage", label: "Passage", Icon: BookOpen },
              { id: "questions", label: "Questions", Icon: ListChecks },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={mobileView === id}
                onClick={() => setMobileView(id)}
                className={cn("inline-flex items-center gap-1.5 rounded px-3 py-1 text-sm", mobileView === id ? "bg-accent-50 font-medium text-accent-700" : "text-ink-soft")}
              >
                <Icon className="size-4" aria-hidden /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {(a.submitError || a.saveFailed) && (
        <div className="no-print mx-auto w-full max-w-[1600px] space-y-2 px-3 pt-3 sm:px-5">
          {a.submitError && (
            <Alert tone="danger" title="Your answers were not submitted">
              {a.submitError}
            </Alert>
          )}
          {a.saveFailed && <Alert tone="warning">Your progress could not be saved in this browser. Don't reload the page until you submit.</Alert>}
        </div>
      )}

      <div
        id={`passage-panel-${section.id}`}
        role="tabpanel"
        aria-labelledby={`passage-${section.id}`}
        className="mx-auto grid min-h-0 w-full max-w-[1600px] flex-1 lg:grid-cols-2"
      >
        <div className={cn("min-h-0 overflow-y-auto border-line bg-surface px-4 py-6 sm:px-8 lg:block lg:border-r", mobileView === "passage" ? "block" : "hidden")}>
          <Passage passage={section.passage} sectionTitle={section.title} />
        </div>
        <div className={cn("min-h-0 overflow-y-auto px-4 py-6 sm:px-8 lg:block", mobileView === "questions" ? "block" : "hidden")}>
          <p className="mb-6 text-sm text-ink-muted">{section.context}</p>
          <div className="space-y-10 pb-10">
            {section.groups.map((g) => (
              <QuestionGroup key={g.id} group={g} answers={attempt.answers} onAnswer={a.setAnswer} onFocus={a.setCurrent} disabled={a.phase === "submitting"} />
            ))}
          </div>
        </div>
      </div>

      <QuestionNav
        sections={test.sections}
        index={a.index}
        answers={attempt.answers}
        flags={attempt.flags}
        current={attempt.current}
        activeSectionId={section.id}
        onJump={jump}
        onToggleFlag={a.toggleFlag}
      />
    </div>
  );
}
