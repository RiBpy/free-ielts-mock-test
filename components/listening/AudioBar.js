"use client";

import { Pause, Play, RotateCcw, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/Progress";
import { formatClock } from "@/lib/hooks/useNow";

/**
 * Visual controls for the listening audio. In exam mode only volume is
 * adjustable; in practice mode the candidate can pause, rewind and seek.
 */
export function AudioBar({ mode, partTitle, time, duration, playing, volume, onVolume, onToggle, onSeek, onRewind, needsGesture, onStartGesture, ended }) {
  const practice = mode === "practice";
  return (
    <div className="no-print border-b border-line bg-surface px-3 py-2 sm:px-5">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-4 gap-y-2">
        {needsGesture ? (
          <Button size="sm" onClick={onStartGesture}>
            <Play className="size-4" aria-hidden /> {time > 0 ? "Resume audio" : "Play audio"}
          </Button>
        ) : practice ? (
          <div className="flex items-center gap-1">
            <Button size="sm" variant="secondary" onClick={onToggle} aria-label={playing ? "Pause" : "Play"}>
              {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
            </Button>
            <Button size="sm" variant="ghost" onClick={onRewind} aria-label="Back 10 seconds">
              <RotateCcw className="size-4" aria-hidden /> 10s
            </Button>
          </div>
        ) : (
          <span className="inline-flex items-center gap-2 text-sm font-medium">
            <span aria-hidden className={`size-2 rounded-full ${playing ? "bg-danger-700" : "bg-line-strong"}`} />
            {ended ? "Recording finished" : playing ? "Playing" : "Paused"}
          </span>
        )}

        <div className="flex min-w-48 flex-1 items-center gap-3">
          <span className="shrink-0 text-sm font-medium">{partTitle}</span>
          {practice ? (
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.floor(duration))}
              step={1}
              value={Math.floor(time)}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label={`Position in ${partTitle}`}
              aria-valuetext={`${formatClock(time)} of ${formatClock(duration)}`}
              className="h-1.5 flex-1 accent-accent-600"
            />
          ) : (
            <ProgressBar value={time} max={duration || 1} label={`Audio progress, ${partTitle}`} className="flex-1" />
          )}
          <span className="shrink-0 text-xs tabular-nums text-ink-muted">
            {formatClock(time)} / {formatClock(duration)}
          </span>
        </div>

        <label className="flex items-center gap-2 text-xs text-ink-muted">
          <Volume2 className="size-4" aria-hidden />
          <span className="sr-only">Volume</span>
          <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => onVolume(Number(e.target.value))} className="w-24 accent-accent-600" />
        </label>
      </div>
    </div>
  );
}
