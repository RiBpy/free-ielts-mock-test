"use client";

import { useMemo, useRef, useState } from "react";
import { CircleCheck, CircleX, Play, Volume2 } from "lucide-react";
import { speakText } from "@/lib/listening/browser-voices";
import { BandCard } from "./BandCard";
import { Tabs } from "@/components/ui/Tabs";
import { Alert } from "@/components/ui/Alert";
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
    if (!el.src.endsWith(part)) el.src = part;
    el.currentTime = Math.max(0, time - 1);
    el.play().catch(() => {});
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
        {isListening && <audio ref={audioRef} className="hidden" preload="none" />}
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

      {report.transcript && <Transcript transcript={report.transcript} timings={report.timings} />}
      {report.passages && <Passages passages={report.passages} />}
    </>
  );
}

function Transcript({ transcript, timings }) {
  return (
    <section aria-labelledby="transcript-heading" className="print-break">
      <h2 id="transcript-heading" className="text-xl font-semibold">
        Transcript
      </h2>
      <Alert tone="info" className="mt-3">
        The transcript is shown only after submission. Narrator instructions are included; pauses are omitted.
      </Alert>
      <div className="mt-4 space-y-3">
        {transcript.parts.map((p, i) => (
          <details key={p.id} className="rounded-lg border border-line bg-surface px-5 py-3" open={i === 0}>
            <summary className="cursor-pointer font-medium">Part {i + 1}</summary>
            <div className="mt-3 space-y-2 text-sm leading-6">
              {p.lines
                .filter((l) => l.id)
                .map((l) => (
                  <p key={l.id} className={l.speaker === "Narrator" ? "italic text-ink-muted" : ""}>
                    {typeof timings?.[p.id]?.[l.id] === "number" && (
                      <span className="mr-2 font-mono text-xs text-ink-muted">{formatClock(timings[p.id][l.id])}</span>
                    )}
                    <span className="font-medium">{l.speaker}:</span> {l.text}
                  </p>
                ))}
            </div>
          </details>
        ))}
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
