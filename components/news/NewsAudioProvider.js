"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pause, Play, X } from "lucide-react";
import { formatClock } from "@/lib/hooks/useNow";

/**
 * One audio element for News Today that lives in the site layout, so a
 * bulletin keeps playing while the listener moves between pages, locks the
 * screen or switches apps. Lock-screen and headset controls come from the
 * Media Session API. Exam pages sit outside this layout, so the news stops
 * when a test starts.
 */

const NewsAudioContext = createContext(null);
export const useNewsAudio = () => useContext(NewsAudioContext);

export const SPEEDS = [0.8, 0.9, 1, 1.1, 1.25];
export const SLEEP_MINUTES = [5, 10, 15, 20, 30];
export const BACK_SECONDS = 15;
export const FORWARD_SECONDS = 30;

const POSITION_KEY = (date) => `bandscope:news-position:${date}`;
const SPEED_KEY = "bandscope:news-speed";

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {}
}

/** Index of the story playing at `time`, or -1 during the introduction. */
export function storyIndexAt(stories, time) {
  let index = -1;
  stories.forEach((s, i) => {
    if (typeof s.start === "number" && s.start <= time + 0.25) index = i;
  });
  return index;
}

export function NewsAudioProvider({ children }) {
  const audioRef = useRef(null);
  const pendingStart = useRef(null);
  const lastSaved = useRef(0);
  const sleepUntilRef = useRef(null);
  const [track, setTrack] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRateState] = useState(1);
  const [sleepUntil, setSleepUntilState] = useState(null);
  const [error, setError] = useState(null);
  // Whether the full player on /news is on screen; when it is not, the mini player shows there too.
  const [fullPlayerVisible, setFullPlayerVisible] = useState(true);

  useEffect(() => {
    const saved = Number(readStorage(SPEED_KEY));
    if (SPEEDS.includes(saved)) setRateState(saved);
  }, []);

  const setSleepUntil = useCallback((value) => {
    sleepUntilRef.current = value;
    setSleepUntilState(value);
  }, []);

  const savePosition = useCallback(
    (force = false) => {
      const a = audioRef.current;
      if (!a || !track) return;
      if (!force && Math.abs(a.currentTime - lastSaved.current) < 5) return;
      lastSaved.current = a.currentTime;
      const nearEnd = a.duration && a.currentTime > a.duration - 15;
      writeStorage(POSITION_KEY(track.date), nearEnd || a.currentTime < 5 ? null : String(Math.floor(a.currentTime)));
    },
    [track],
  );

  /** Start a bulletin, at `startAt` seconds or where the listener left off. */
  const play = useCallback(
    (next, startAt = null) => {
      const a = audioRef.current;
      if (!a || !next?.url) return;
      setError(null);
      if (track?.date === next.date && a.src) {
        if (startAt !== null) a.currentTime = startAt;
        a.play().catch(() => {});
        return;
      }
      const saved = Number(readStorage(POSITION_KEY(next.date)));
      pendingStart.current = startAt ?? (saved > 0 ? saved : 0);
      setTrack(next);
      setTime(pendingStart.current);
      setDuration(next.duration || 0);
      a.src = next.url;
      a.playbackRate = rate;
      a.play().catch(() => {});
    },
    [track, rate],
  );

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a || !track) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  }, [track]);

  const seek = useCallback((seconds) => {
    const a = audioRef.current;
    if (!a) return;
    const max = Number.isFinite(a.duration) ? a.duration : Infinity;
    a.currentTime = Math.max(0, Math.min(max, seconds));
    setTime(a.currentTime);
  }, []);

  const skip = useCallback((delta) => seek((audioRef.current?.currentTime ?? 0) + delta), [seek]);

  const jumpStory = useCallback(
    (direction) => {
      if (!track) return;
      const stories = track.stories.filter((s) => typeof s.start === "number");
      const current = audioRef.current?.currentTime ?? 0;
      const i = storyIndexAt(stories, current);
      // "Previous" restarts the current story unless it has only just begun.
      const target =
        direction > 0 ? stories[i + 1] : current - (stories[i]?.start ?? 0) > 3 ? (stories[i] ?? { start: 0 }) : (stories[i - 1] ?? { start: 0 });
      if (target) seek(target.start);
    },
    [track, seek],
  );

  const setRate = useCallback((value) => {
    setRateState(value);
    writeStorage(SPEED_KEY, String(value));
    if (audioRef.current) audioRef.current.playbackRate = value;
  }, []);

  const setSleep = useCallback((minutes) => setSleepUntil(minutes ? Date.now() + minutes * 60_000 : null), [setSleepUntil]);

  const stop = useCallback(() => {
    const a = audioRef.current;
    savePosition(true);
    if (a) {
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    setTrack(null);
    setPlaying(false);
    setSleepUntil(null);
  }, [savePosition, setSleepUntil]);

  // The sleep timer is checked on every audio time update (these keep firing
  // while the screen is locked) and once a second for the countdown.
  const checkSleep = useCallback(() => {
    if (sleepUntilRef.current && Date.now() >= sleepUntilRef.current) {
      audioRef.current?.pause();
      setSleepUntil(null);
    }
  }, [setSleepUntil]);

  useEffect(() => {
    if (!sleepUntil) return;
    const id = setInterval(checkSleep, 1000);
    return () => clearInterval(id);
  }, [sleepUntil, checkSleep]);

  // Lock-screen and headset controls.
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator) || !track) return;
    const session = navigator.mediaSession;
    try {
      session.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        album: "News Today",
        artwork: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
      });
    } catch {}
    const handlers = {
      play: () => audioRef.current?.play().catch(() => {}),
      pause: () => audioRef.current?.pause(),
      stop: () => audioRef.current?.pause(),
      seekbackward: (d) => skip(-(d.seekOffset || BACK_SECONDS)),
      seekforward: (d) => skip(d.seekOffset || FORWARD_SECONDS),
      seekto: (d) => seek(d.seekTime),
      previoustrack: () => jumpStory(-1),
      nexttrack: () => jumpStory(1),
    };
    for (const [action, handler] of Object.entries(handlers)) {
      try {
        session.setActionHandler(action, handler);
      } catch {}
    }
    return () => {
      for (const action of Object.keys(handlers)) {
        try {
          session.setActionHandler(action, null);
        } catch {}
      }
    };
  }, [track, skip, seek, jumpStory]);

  const updatePositionState = () => {
    const a = audioRef.current;
    if (!a || !("mediaSession" in navigator) || !Number.isFinite(a.duration)) return;
    try {
      navigator.mediaSession.setPositionState({ duration: a.duration, playbackRate: a.playbackRate, position: Math.min(a.currentTime, a.duration) });
    } catch {}
  };

  const audioEvents = {
    onLoadedMetadata: (e) => {
      const a = e.currentTarget;
      setDuration(a.duration);
      a.playbackRate = rate;
      if (pendingStart.current) {
        const start = pendingStart.current;
        a.currentTime = start < a.duration - 15 ? start : 0;
      }
      pendingStart.current = null;
      updatePositionState();
    },
    onTimeUpdate: (e) => {
      setTime(e.currentTarget.currentTime);
      savePosition();
      checkSleep();
    },
    onPlay: () => {
      setPlaying(true);
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing";
    },
    onPause: () => {
      setPlaying(false);
      savePosition(true);
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused";
    },
    onEnded: () => {
      setPlaying(false);
      setSleepUntil(null);
      if (track) writeStorage(POSITION_KEY(track.date), null);
    },
    onSeeked: () => {
      updatePositionState();
      savePosition(true);
    },
    onRateChange: updatePositionState,
    onError: () => {
      if (audioRef.current?.getAttribute("src")) setError("The recording could not be loaded. Check your connection and try again.");
      setPlaying(false);
    },
  };

  const value = useMemo(
    () => ({
      track,
      playing,
      time,
      duration,
      rate,
      sleepUntil,
      error,
      fullPlayerVisible,
      setFullPlayerVisible,
      play,
      toggle,
      seek,
      skip,
      jumpStory,
      setRate,
      setSleep,
      stop,
    }),
    [track, playing, time, duration, rate, sleepUntil, error, fullPlayerVisible, play, toggle, seek, skip, jumpStory, setRate, setSleep, stop],
  );

  return (
    <NewsAudioContext.Provider value={value}>
      {children}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- the full transcript is on the News Today page */}
      <audio ref={audioRef} preload="none" {...audioEvents} />
      <MiniPlayer />
    </NewsAudioContext.Provider>
  );
}

/**
 * Whether the mini player bar is showing (other fixed controls move up to clear
 * it): on every page while a bulletin is loaded, except on /news while the
 * full player is on screen.
 */
export function useMiniPlayerVisible() {
  const audio = useNewsAudio();
  const pathname = usePathname();
  return Boolean(audio?.track) && !(pathname === "/news" && audio.fullPlayerVisible);
}

/** A small bar at the foot of every other page while a bulletin is loaded. */
function MiniPlayer() {
  const audio = useNewsAudio();
  const visible = useMiniPlayerVisible();
  const { track } = audio;
  if (!visible) return null;
  const index = storyIndexAt(track.stories, audio.time);
  const label = index >= 0 ? track.stories[index].headline : "Introduction";
  const progress = audio.duration ? Math.min(100, (audio.time / audio.duration) * 100) : 0;
  return (
    <>
      <div aria-hidden className="h-16" />
      <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 shadow-[0_-2px_12px_rgb(0_0_0/0.08)] backdrop-blur">
        <div className="h-0.5 bg-line">
          <div className="h-full bg-accent-600" style={{ width: `${progress}%` }} />
        </div>
        <div className="mx-auto flex h-[3.875rem] max-w-6xl items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={audio.toggle}
            aria-label={audio.playing ? "Pause News Today" : "Play News Today"}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-600 text-white hover:bg-accent-hover"
          >
            {audio.playing ? <Pause className="size-4" aria-hidden /> : <Play className="ml-0.5 size-4" aria-hidden />}
          </button>
          <Link href="/news" className="min-w-0 flex-1 rounded hover:underline">
            <span className="block truncate text-xs text-ink-muted">
              {track.title} · {formatClock(audio.time)} / {formatClock(audio.duration)}
            </span>
            <span className="block truncate text-sm font-medium">{label}</span>
          </Link>
          <button type="button" onClick={audio.stop} aria-label="Stop and close the player" className="grid size-9 shrink-0 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ink">
            <X className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </>
  );
}
