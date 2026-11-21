"use client";

import { useMemo, useRef, useState } from "react";
import { CircleCheck, CircleX, FileText, Play, Volume2, X } from "lucide-react";
import { speakText } from "@/lib/listening/browser-voices";
import { BandCard } from "./BandCard";
import { Tabs } from "@/components/ui/Tabs";
import { buttonClasses } from "@/components/ui/Button";
import { useNewsAudio } from "@/components/news/NewsAudioProvider";
import { CONVERSION_TABLES } from "@/lib/scoring/ielts-bands";
import { formatClock } from "@/lib/hooks/useNow";
import { cn } from "@/lib/cn";

function answerLabel(key, text) {
  if (!key) return null;
  return text ? `${key} – ${text}` : key;
}

export function ObjectiveReport({ report }) {
  const [filter, setFilter] = useState("all");
  const audioRef = useRef(null);
  // Shown once a line of the recording has been played, so it can be paused.
  const [playerShown, setPlayerShown] = useState(false);
  const news = useNewsAudio();
  const table = CONVERSION_TABLES[report.conversionTable];
  const isListening = report.module === "listening";

  const sections = useMemo(() => {
    const map = new Map();
    for (const r of report.results) {
      if (!map.has(r.sectionId)) map.set(r.sectionId, { id: r.sectionId, title: r.sectionTitle, items: [] });
      map.get(r.sectionId).items.push(r);
    }
    return [...map.values()];
  }, [report.results]);

  const wrong = report.results.filter((r) => !r.isCorrect).length;
  const visible = (r) => filter === "all" || (filter === "incorrect" ? !r.isCorrect : r.isCorrect);

  function playFrom(partId, time) {
    const part = report.audio?.[partId];
    const el = audioRef.current;
    if (!el || !part) return;
    if (news?.playing) news.toggle(); // never two recordings at once
    if (!el.src.endsWith(part)) el.src = part;
    el.currentTime = Math.max(0, time - 1);
    el.play().catch(() => {});
    setPlayerShown(true);
  }

  function closePlayer() {
    audioRef.current?.pause();
    setPlayerShown(false);
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
        <BandCard
          large
          label={`Estimated ${isListening ? "Listening" : report.variant === "general" ? "General Training Reading" : "Academic Reading"} band`}
          band={report.band}
          sub={report.band === null ? "Your raw score is below the range covered by the published indicative conversion, so no band is estimated." : null}
        />
        <div className="rounded-lg border border-line bg-surface p-5">
          <p className="text-sm text-ink-muted">Raw score</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">
            {report.raw}
            <span className="text-lg text-ink-muted"> / {report.total}</span>
          </p>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            {sections.map((s) => (
              <li key={s.id} className="flex justify-between rounded border border-line px-3 py-1.5">
                <span>{s.title}</span>
                <span className="tabular-nums font-medium">
                  {s.items.filter((i) => i.isCorrect).length} / {s.items.length}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-5 text-ink-muted">
            Raw score converted with the {table?.label} indicative table. Real tests adjust the conversion for each version, so the same raw score can give
            a slightly different band. See How scoring works for the full table.
            {report.autoSubmitted && " This attempt was submitted automatically when time ran out."}
          </p>
          {isListening && report.transcript && (
            <a href="#listening-script" className={buttonClasses({ variant: "secondary", size: "sm", className: "no-print mt-4" })}>
              <FileText className="size-4" aria-hidden /> Read the listening script
            </a>
          )}
        </div>
      </div>

      <section aria-labelledby="answers-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="answers-heading" className="text-xl font-semibold">
            Answer review
          </h2>
          <Tabs
            className="no-print"
            label="Filter answers"
            idPrefix="filter"
            value={filter}
            onChange={setFilter}
            items={[
              { id: "all", label: `All (${report.total})` },
              { id: "incorrect", label: `Incorrect (${wrong})` },
              { id: "correct", label: `Correct (${report.total - wrong})` },
            ]}
          />
        </div>
        {isListening && (
          <div
            className={cn(
              "no-print fixed bottom-4 left-4 right-20 z-40 items-center gap-1 rounded-full border border-line bg-surface p-1 shadow-lg sm:right-auto sm:w-[26rem]",
              playerShown ? "flex" : "hidden",
            )}
          >
            {/* eslint-disable-next-line jsx-a11y/media-has-caption -- the listening script below is the transcript */}
            <audio ref={audioRef} controls preload="none" className="h-10 min-w-0 flex-1" aria-label="Test recording" />
            <button type="button" onClick={closePlayer} aria-label="Stop and close the recording" className="grid size-9 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-canvas hover:text-ink">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )}
        <div className="mt-4 space-y-8">
          {sections.map((s) => {
            const items = s.items.filter(visible);
            if (!items.length) return null;
            return (
              <div key={s.id}>
                <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-muted">{s.title}</h3>
                <ol className="divide-y divide-line rounded-lg border border-line bg-surface">
                  {items.map((r) => (
                    <li key={r.number} className="px-4 py-4 sm:px-5 print-avoid-break">
                      <div className="flex items-start gap-3">
                        <span className="num-badge mt-0.5 shrink-0">{r.number}</span>
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <p className="text-sm leading-6">{r.prompt || r.groupTitle}</p>
                            <span className={cn("inline-flex shrink-0 items-center gap-1 text-sm font-medium", r.isCorrect ? "text-success-700" : "text-danger-700")}>
                              {r.isCorrect ? <CircleCheck className="size-4" aria-hidden /> : <CircleX className="size-4" aria-hidden />}
                              {r.isCorrect ? "Correct" : "Incorrect"}
                            </span>
                          </div>
                          <dl className="grid gap-1 text-sm sm:grid-cols-2">
                            <div>
                              <dt className="text-xs text-ink-muted">Your answer</dt>
                              <dd className={cn("font-medium", !r.userAnswer && "text-ink-muted")}>
                                {r.userAnswer ? answerLabel(r.userAnswer, r.userAnswerText) : "No answer"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-ink-muted">{r.correctAnswers.length > 1 && r.kind !== "multi-select" ? "Accepted answers" : "Correct answer"}</dt>
                              <dd className="font-medium">
                                {r.kind === "multi-select"
                                  ? r.correctAnswers.map((k, i) => answerLabel(k, r.correctAnswerTexts?.[i])).join("; ")
                                  : r.correctAnswerTexts
                                    ? answerLabel(r.correctAnswers[0], r.correctAnswerTexts[0])
                                    : r.correctAnswers.join(" / ")}
                              </dd>
                            </div>
                          </dl>
                          {r.note && <p className="text-xs text-warning-700">{r.note}</p>}
                          <p className="text-sm leading-6 text-ink-soft">{r.explanation}</p>
                          {r.evidence?.length > 0 && (
                            <div className="space-y-1.5">
                              {r.evidence.map((e, i) => (
                                <blockquote key={i} className="border-l-2 border-accent-200 pl-3 text-sm leading-6 text-ink-soft">
                                  {e.speaker && <span className="font-medium text-ink">{e.speaker}: </span>}“{e.text}”
                                  {report.tts && typeof e.time !== "number" && (
                                    <button
                                      type="button"
                                      onClick={() => speakText(e.text, { gender: e.speaker === "Narrator" ? "female" : e.gender })}
                                      className="no-print ml-2 inline-flex items-center gap-1 rounded border border-line px-1.5 text-xs text-accent-700 hover:bg-accent-50"
                                      aria-label="Listen to this line"
                                    >
                                      <Volume2 className="size-3" aria-hidden /> Listen
                                    </button>
                                  )}
                                  {typeof e.time === "number" && (
                                    <button
                                      type="button"
                                      onClick={() => playFrom(e.partId, e.time)}
                                      className="no-print ml-2 inline-flex items-center gap-1 rounded border border-line px-1.5 text-xs text-accent-700 hover:bg-accent-50"
                                      aria-label={`Play recording from ${formatClock(e.time)}`}
                                    >
                                      <Play className="size-3" aria-hidden /> {formatClock(e.time)}
                                    </button>
                                  )}
                                </blockquote>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </section>

      {report.transcript && <ListeningScript report={report} onPlay={playFrom} />}
      {report.passages && <Passages passages={report.passages} />}
    </>
  );
}

/**
 * The script of the test the candidate has just finished (the report only ever
 * holds that one; scripts are never sent before submission). Lines that hold an
 * answer are marked with the question number, green if it was answered
 * correctly and red if not.
 */
function ListeningScript({ report, onPlay }) {
  const { transcript, timings } = report;
  const [open, setOpen] = useState(() => transcript.parts.map((_, i) => i === 0));
  const allOpen = open.every(Boolean);

  // Answer lines, matched by part and exact line text (works for older saved reports too).
  const answers = useMemo(() => {
    const map = new Map();
    for (const r of report.results) {
      for (const e of r.evidence ?? []) {
        if (!e.partId || !e.text) continue;
        const key = `${e.partId}|${e.text}`;
        if (!map.has(key)) map.set(key, []);
        if (!map.get(key).some((m) => m.number === r.number)) map.get(key).push({ number: r.number, isCorrect: r.isCorrect });
      }
    }
    return map;
  }, [report.results]);

  const recorded = Boolean(report.audio) && Object.keys(timings ?? {}).length > 0;
  const toggle = (i, isOpen) => setOpen((prev) => (prev[i] === isOpen ? prev : prev.map((v, j) => (j === i ? isOpen : v))));

  return (
    <section aria-labelledby="listening-script" className="print-break">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="listening-script" className="text-xl font-semibold">
          Listening script
        </h2>
        <button type="button" onClick={() => setOpen(transcript.parts.map(() => !allOpen))} className={buttonClasses({ variant: "secondary", size: "sm", className: "no-print" })}>
          {allOpen ? "Hide all parts" : "Show all parts"}
        </button>
      </div>
      <p className="mt-1 text-sm leading-6 text-ink-muted">
        Everything you heard in {report.title}. Lines that contain an answer are marked with the question number:{" "}
        <span className="font-medium text-success-700">green</span> if you got it right, <span className="font-medium text-danger-700">red</span> if not.{" "}
        {recorded ? "Tap a time to play the recording from that line. " : report.tts ? "Press Listen to hear a line again. " : ""}
        Narrator instructions are included; pauses are left out.
      </p>
      <div className="mt-4 space-y-3">
        {transcript.parts.map((p, i) => {
          const lines = p.lines.filter((l) => l.id);
          // Distinct questions: some answers draw on more than one line.
          const marked = new Set(lines.flatMap((l) => (answers.get(`${p.id}|${l.text}`) ?? []).map((m) => m.number))).size;
          return (
            <details key={p.id} open={open[i]} onToggle={(e) => toggle(i, e.currentTarget.open)} className="rounded-lg border border-line bg-surface px-4 py-3 sm:px-5">
              <summary className="cursor-pointer font-medium">
                Part {i + 1}
                {marked > 0 && <span className="ml-2 text-sm font-normal text-ink-muted">· answers to {marked} questions</span>}
              </summary>
              <div className="mt-3 space-y-1.5 text-sm leading-6">
                {lines.map((l) => {
                  const time = timings?.[p.id]?.[l.id];
                  const marks = answers.get(`${p.id}|${l.text}`) ?? [];
                  return (
                    <div key={l.id} className={cn("flex gap-3 rounded-md px-2 py-1", marks.length > 0 && "bg-canvas", l.speaker === "Narrator" && "italic text-ink-muted")}>
                      <div className="w-14 shrink-0 pt-px not-italic">
                        {recorded && typeof time === "number" ? (
                          <button
                            type="button"
                            onClick={() => onPlay(p.id, time)}
                            aria-label={`Play the recording from ${formatClock(time)}`}
                            className="no-print inline-flex items-center gap-1 rounded font-mono text-xs text-accent-700 hover:underline"
                          >
                            <Play className="size-3" aria-hidden /> {formatClock(time)}
                          </button>
                        ) : report.tts ? (
                          <button
                            type="button"
                            onClick={() => speakText(l.text, { gender: l.speaker === "Narrator" ? "female" : l.gender })}
                            aria-label="Listen to this line"
                            className="no-print inline-flex items-center gap-1 rounded text-xs text-accent-700 hover:underline"
                          >
                            <Volume2 className="size-3" aria-hidden /> Listen
                          </button>
                        ) : null}
                      </div>
                      <p className="min-w-0 flex-1">
                        {marks.map((m) => (
                          <span
                            key={m.number}
                            title={`Answer to question ${m.number} (${m.isCorrect ? "correct" : "incorrect"})`}
                            className={cn(
                              "mr-1.5 inline-flex h-5 items-center rounded border px-1.5 align-[1px] text-xs font-semibold not-italic tabular-nums",
                              m.isCorrect ? "border-success-200 bg-success-50 text-success-700" : "border-danger-200 bg-danger-50 text-danger-700",
                            )}
                          >
                            Q{m.number}
                          </span>
                        ))}
                        <span className="font-medium not-italic">{l.speaker}:</span> {l.text}
                      </p>
                    </div>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}

function Passages({ passages }) {
  return (
    <section aria-labelledby="passages-heading" className="print-break">
      <h2 id="passages-heading" className="text-xl font-semibold">
        Passages
      </h2>
      <div className="mt-4 space-y-3">
        {passages.map((s) => (
          <details key={s.id} className="rounded-lg border border-line bg-surface px-5 py-3">
            <summary className="cursor-pointer font-medium">
              {s.title}: {s.passage.title}
            </summary>
            <div className="mt-3 space-y-3 font-serif leading-7">
              {s.passage.paragraphs.map((p, i) => (
                <p key={i}>
                  {p.letter && <strong className="mr-2 font-sans">{p.letter}</strong>}
                  {p.text}
                </p>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
