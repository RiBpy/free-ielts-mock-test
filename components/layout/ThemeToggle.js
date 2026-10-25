"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { readJSON, writeJSON } from "@/lib/storage/local";
import { THEME_KEY, THEMES as ORDER } from "@/lib/theme";
import { cn } from "@/lib/cn";

const OPTIONS = {
  system: { Icon: Monitor, label: "System theme" },
  light: { Icon: Sun, label: "Light theme" },
  dark: { Icon: Moon, label: "Dark theme" },
};

function apply(theme) {
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

/** Cycles System → Light → Dark. The choice is remembered in this browser. */
export function ThemeToggle({ className }) {
  const [theme, setTheme] = useState(null);

  useEffect(() => {
    const saved = readJSON(THEME_KEY, "system");
    setTheme(ORDER.includes(saved) ? saved : "system");
  }, []);

  useEffect(() => {
    if (!theme) return;
    apply(theme);
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => apply("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  const current = OPTIONS[theme ?? "system"];
  const nextTheme = ORDER[(ORDER.indexOf(theme ?? "system") + 1) % ORDER.length];

  return (
    <button
      type="button"
      onClick={() => {
        setTheme(nextTheme);
        writeJSON(THEME_KEY, nextTheme);
      }}
      className={cn("inline-flex size-8 items-center justify-center rounded-md text-ink-soft hover:bg-line/60 hover:text-ink", className)}
      aria-label={`${current.label}. Switch to ${OPTIONS[nextTheme].label.toLowerCase()}`}
      title={current.label}
    >
      <current.Icon className="size-4" aria-hidden />
    </button>
  );
}
