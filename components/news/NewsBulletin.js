"use client";

import { useEffect, useRef } from "react";
import { ExternalLink, Moon, Pause, Play, RotateCcw, RotateCw, SkipBack, SkipForward } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { formatClock, useNow } from "@/lib/hooks/useNow";
import { SITE } from "@/lib/site";
import { BACK_SECONDS, FORWARD_SECONDS, SLEEP_MINUTES, SPEEDS, storyIndexAt, useNewsAudio } from "./NewsAudioProvider";

const SHOWN_SOURCES = 3;

/** The day's bulletin: player, transcript with links to every source, and vocabulary. */
export function NewsBulletin({ bulletin }) {
  const audio = useNewsAudio();
  const isThis = audio.track?.date === bulletin.date;
  const time = isThis ? audio.time : 0;
  const duration = isThis && audio.duration ? audio.duration : (bulletin.audio?.duration ?? 0);
  const active = isThis ? storyIndexAt(bulletin.stories, time) : -2;
  const now = useNow(Boolean(isThis && audio.sleepUntil), 1000);
  const sleepLeft = isThis && audio.sleepUntil ? Math.max(0, (audio.sleepUntil - now) / 1000) : null;
  const cardRef = useRef(null);
  const { setFullPlayerVisible } = audio;

  // Tell the layout when this player is off screen (or hidden under the sticky header).
  useEffect(() => {
    const card = cardRef.current;
    if (!card || typeof IntersectionObserver === "undefined") return;
    const headerHeight = document.querySelector("[data-site-header]")?.offsetHeight ?? 0;
    const observer = new IntersectionObserver(([entry]) => setFullPlayerVisible(entry.isIntersecting), {
      rootMargin: `-${headerHeight}px 0px 0px 0px`,
    });
    observer.observe(card);
    return () => {
      observer.disconnect();
      setFullPlayerVisible(true);
    };
  }, [setFullPlayerVisible]);

  const track = bulletin.audio && {
    date: bulletin.date,
    url: bulletin.audio.url,
    duration: bulletin.audio.duration,
    title: `News Today · ${bulletin.shortDate}`,
    artist: SITE.name,
    stories: bulletin.stories.map(({ id, headline, start }) => ({ id, headline, start })),
  };

  const start = (at = null) => audio.play(track, at);
  const toggle = () => (isThis ? audio.toggle() : start());
  const seekTo = (seconds) => (isThis ? audio.seek(seconds) : start(seconds));

  return (
    <div className="mt-8 space-y-8">
      {track ? (
        // Pinned under the header from md up. On phones it scrolls away (header + player
        // would cover too much of the screen) and the mini player takes over.
        <Card ref={cardRef} className="z-10 shadow-sm md:sticky md:top-[calc(var(--site-header-height)+0.5rem)]">
          <CardBody className="space-y-4">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={toggle}
                aria-label={isThis && audio.playing ? "Pause" : "Play the bulletin"}
                className="grid size-14 shrink-0 place-items-center rounded-full bg-accent-600 text-white transition-colors hover:bg-accent-hover active:bg-accent-active"
              >
                {isThis && audio.playing ? <Pause className="size-6" aria-hidden /> : <Play className="ml-1 size-6" aria-hidden />}
              </button>
              <div className="min-w-0">
                <p className="font-semibold">{bulletin.longDate}</p>
                <p className="truncate text-sm text-ink-muted" aria-live="polite">
                  {active >= 0 ? `Now: ${bulletin.stories[active].headline}` : `${bulletin.stories.length} stories · ${bulletin.minutes}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="w-12 shrink-0 text-xs tabular-nums text-ink-muted">{formatClock(time)}</span>
              <input
                type="range"
                min={0}
                max={Math.max(1, Math.floor(duration))}
                step={1}
                value={Math.floor(time)}
                onChange={(e) => seekTo(Number(e.target.value))}
                aria-label="Position in the bulletin"
                aria-valuetext={`${formatClock(time)} of ${formatClock(duration)}`}
                className="h-1.5 flex-1 accent-accent-600"
              />
              <span className="w-12 shrink-0 text-right text-xs tabular-nums text-ink-muted">{formatClock(duration)}</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <IconButton label="Previous story" onClick={() => (isThis ? audio.jumpStory(-1) : start(0))}>
                  <SkipBack className="size-4" aria-hidden />
                </IconButton>
                <IconButton label={`Back ${BACK_SECONDS} seconds`} onClick={() => (isThis ? audio.skip(-BACK_SECONDS) : start(0))}>
                  <RotateCcw className="size-4" aria-hidden />
                  <span className="text-xs">{BACK_SECONDS}</span>
                </IconButton>
                <IconButton label={`Forward ${FORWARD_SECONDS} seconds`} onClick={() => (isThis ? audio.skip(FORWARD_SECONDS) : start(FORWARD_SECONDS))}>
                  <span className="text-xs">{FORWARD_SECONDS}</span>
                  <RotateCw className="size-4" aria-hidden />
                </IconButton>
                <IconButton label="Next story" onClick={() => (isThis ? audio.jumpStory(1) : start(bulletin.stories[1]?.start ?? 0))}>
                  <SkipForward className="size-4" aria-hidden />
                </IconButton>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-xs text-ink-muted">
                  <span>Speed</span>
                  <select
                    value={audio.rate}
                    onChange={(e) => audio.setRate(Number(e.target.value))}
                    className="h-8 rounded-md border border-line-strong bg-surface px-2 text-sm text-ink"
                  >
                    {SPEEDS.map((s) => (
                      <option key={s} value={s}>
                        {s}×
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center gap-1.5 text-xs text-ink-muted">
                  <Moon className="size-4" aria-hidden />
                  <span className="sr-only">Sleep timer</span>
                  <select
                    value=""
                    onChange={(e) => audio.setSleep(Number(e.target.value) || null)}
                    disabled={!isThis}
                    className="h-8 rounded-md border border-line-strong bg-surface px-2 text-sm text-ink disabled:text-ink-muted"
                  >
                    <option value="" disabled>
                      {sleepLeft !== null ? `Stops in ${formatClock(sleepLeft)}` : "Sleep timer"}
                    </option>
                    {SLEEP_MINUTES.map((m) => (
                      <option key={m} value={m}>
                        Stop after {m} min
                      </option>
                    ))}
                    {sleepLeft !== null && <option value="0">Turn timer off</option>}
                  </select>
                </label>
              </div>
            </div>
            {isThis && audio.error && <Alert tone="danger">{audio.error}</Alert>}
          </CardBody>
        </Card>
      ) : (
        <Alert tone="warning" title="No recording for this bulletin">
          The audio was not made this time, but you can still read the stories below.
        </Alert>
      )}

      <section aria-labelledby="stories-heading">
        <h2 id="stories-heading" className="text-xl font-semibold">
          Today&apos;s stories
        </h2>
        <ol className="mt-4 space-y-3">
          {bulletin.stories.map((story, i) => (
            <li key={story.id}>
              <article
                aria-current={i === active ? "true" : undefined}
                className={cn("rounded-lg border bg-surface p-4 transition-colors sm:p-5", i === active ? "border-accent-200 bg-accent-50" : "border-line")}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Badge tone={i === active ? "accent" : "neutral"}>{story.section}</Badge>
                    <h3 className="mt-2 font-semibold leading-snug">{story.headline}</h3>
                  </div>
                  {track && typeof story.start === "number" && (
                    <button
                      type="button"
                      onClick={() => seekTo(story.start)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-accent-700 hover:bg-accent-50"
                      aria-label={`Play from this story, at ${formatClock(story.start)}`}
                    >
                      <Play className="size-3" aria-hidden /> {formatClock(story.start)}
                    </button>
                  )}
                </div>
                <p className="mt-2 leading-7 text-ink-soft">{story.text}</p>
                <Sources sources={story.sources} />
              </article>
            </li>
          ))}
        </ol>
      </section>

      {bulletin.vocabulary.length > 0 && (
        <section aria-labelledby="vocabulary-heading">
          <h2 id="vocabulary-heading" className="text-xl font-semibold">
            Words from today&apos;s news
          </h2>
          <p className="mt-1 text-sm text-ink-muted">Useful vocabulary for IELTS, with the sentence where it was used.</p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            {bulletin.vocabulary.map((v) => (
              <div key={v.word} className="rounded-lg border border-line bg-surface p-4">
                <dt className="font-semibold">{v.word}</dt>
                <dd className="mt-1 text-sm text-ink-soft">{v.meaning}</dd>
                <dd className="mt-2 border-l-2 border-line-strong pl-3 text-sm italic text-ink-muted">{highlight(v.example, v.word)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}

function IconButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex h-9 min-w-9 items-center justify-center gap-0.5 rounded-md px-2 text-ink-soft hover:bg-canvas hover:text-ink"
    >
      {children}
    </button>
  );
}

function Sources({ sources }) {
  const shown = sources.slice(0, SHOWN_SOURCES);
  const rest = sources.slice(SHOWN_SOURCES);
  const link = (s, i) => (
    <li key={`${s.url}-${i}`} className="min-w-0">
      <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1 hover:text-ink hover:underline" title={s.title}>
        <span className="truncate">{s.name}</span>
        <ExternalLink className="size-3 shrink-0" aria-hidden />
        <span className="sr-only">: {s.title} (opens in a new tab)</span>
      </a>
    </li>
  );
  return (
    <div className="mt-3 text-xs text-ink-muted">
      <span className="font-medium">Sources:</span>
      <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">{shown.map(link)}</ul>
      {rest.length > 0 && (
        <details className="mt-1">
          <summary className="cursor-pointer hover:text-ink">
            {rest.length} more {rest.length === 1 ? "source" : "sources"}
          </summary>
          <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">{rest.map(link)}</ul>
        </details>
      )}
    </div>
  );
}

function highlight(sentence, word) {
  const i = sentence.toLowerCase().indexOf(word.toLowerCase());
  if (i < 0) return sentence;
  return (
    <>
      {sentence.slice(0, i)}
      <mark className="rounded-sm bg-accent-100 px-0.5 text-ink not-italic">{sentence.slice(i, i + word.length)}</mark>
      {sentence.slice(i + word.length)}
    </>
  );
}
