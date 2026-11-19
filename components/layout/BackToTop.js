"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/cn";
import { useMiniPlayerVisible } from "@/components/news/NewsAudioProvider";

const SHOW_AFTER_PX = 600;

/**
 * A round "back to top" button that appears once the page has been scrolled
 * down. It sits above the News Today mini player when that is showing.
 */
export function BackToTop() {
  const [shown, setShown] = useState(false);
  const raised = useMiniPlayerVisible();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setShown(window.scrollY > SHOW_AFTER_PX);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    // Keyboard users carry on from the top of the page, not from a button that is about to hide.
    const main = document.getElementById("main");
    if (main) {
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      main.focus({ preventScroll: true });
    }
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      title="Back to top"
      className={cn(
        "no-print fixed right-4 z-40 grid size-11 place-items-center rounded-full border border-line-strong bg-surface text-ink-soft shadow-md transition-all duration-200 hover:bg-canvas hover:text-ink sm:right-6",
        raised ? "bottom-20" : "bottom-4 sm:bottom-6",
        shown ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0",
      )}
    >
      <ArrowUp className="size-5" aria-hidden />
    </button>
  );
}
