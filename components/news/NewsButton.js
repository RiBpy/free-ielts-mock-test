"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Headphones } from "lucide-react";
import { cn } from "@/lib/cn";
import { useNewsAudio } from "./NewsAudioProvider";

/**
 * News Today's entry point: a floating button pinned to the top-right corner,
 * just below the sticky header, apart from the mock-test menu (like a chat
 * button). Round on phones, a pill with a label from sm up. Hidden on the
 * News page itself. While a bulletin plays it shows small moving bars.
 */
export function NewsButton() {
  const pathname = usePathname();
  const audio = useNewsAudio();
  if (pathname === "/news") return null;
  const playing = Boolean(audio?.playing);

  return (
    <Link
      href="/news"
      aria-label={playing ? "News Today, playing now" : "News Today: Bangladesh news, read aloud"}
      title="News Today: Bangladesh news, read aloud"
      className={cn(
        "no-print fixed right-4 top-[calc(var(--site-header-height)+0.75rem)] z-40 sm:right-6",
        "inline-flex items-center justify-center gap-2 rounded-full bg-accent-600 text-sm font-semibold text-white",
        "shadow-lg shadow-black/25 ring-1 ring-white/10 transition-colors hover:bg-accent-hover active:bg-accent-active",
        "size-12 sm:h-11 sm:w-auto sm:px-4",
      )}
    >
      {playing ? <PlayingBars /> : <Headphones className="size-5" aria-hidden />}
      <span className="hidden sm:inline">News today</span>
    </Link>
  );
}

/** Three bars that rise and fall while audio plays (still bars if the user prefers less motion). */
function PlayingBars() {
  return (
    <span aria-hidden className="flex h-4 w-5 items-end justify-center gap-[3px]">
      {[0, 0.2, 0.4].map((delay) => (
        <span
          key={delay}
          className="h-full w-[3px] origin-bottom animate-[news-bar_0.9s_ease-in-out_infinite] rounded-full bg-current motion-reduce:animate-none"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </span>
  );
}
