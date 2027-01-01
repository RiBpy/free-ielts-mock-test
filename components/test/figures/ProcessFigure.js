import { ArrowDown, Cog, Funnel, Layers, Magnet, PaintBucket, Search, Shredder, Timer, Truck } from "lucide-react";
import { cn } from "@/lib/cn";

const ICONS = { truck: Truck, search: Search, shredder: Shredder, magnet: Magnet, cog: Cog, sieve: Funnel, mixer: PaintBucket, layers: Layers, timer: Timer };

// Where each step sits in the three-column layout. Rows run left to right, then
// right to left, so the arrow into the next row always points straight down.
// A diagram can have up to nine steps (checked in tests/test-data.test.mjs).
const SPOTS = [
  "@sm:col-start-1 @sm:row-start-1",
  "@sm:col-start-2 @sm:row-start-1",
  "@sm:col-start-3 @sm:row-start-1",
  "@sm:col-start-3 @sm:row-start-2",
  "@sm:col-start-2 @sm:row-start-2",
  "@sm:col-start-1 @sm:row-start-2",
  "@sm:col-start-1 @sm:row-start-3",
  "@sm:col-start-2 @sm:row-start-3",
  "@sm:col-start-3 @sm:row-start-3",
];

const ARROW_DOWN = "-bottom-6 left-1/2 -translate-x-1/2";
const ARROW_RIGHT = "@sm:bottom-auto @sm:left-auto @sm:-right-6 @sm:top-1/2 @sm:translate-x-0 @sm:-translate-y-1/2 @sm:-rotate-90";
const ARROW_LEFT = "@sm:bottom-auto @sm:-left-6 @sm:top-1/2 @sm:translate-x-0 @sm:-translate-y-1/2 @sm:rotate-90";

function arrowClass(i) {
  if (i % 3 === 2) return ARROW_DOWN;
  return cn(ARROW_DOWN, Math.floor(i / 3) % 2 === 0 ? ARROW_RIGHT : ARROW_LEFT);
}

/** A process diagram: numbered steps joined by arrows, in one column on narrow screens. */
export function ProcessFigure({ figure }) {
  return (
    <div className="@container">
      <ol className="grid gap-6 @sm:grid-cols-3">
        {figure.steps.map((s, i) => {
          const Icon = ICONS[s.icon];
          return (
            <li key={s.label} className={cn("relative flex flex-col items-center rounded-md border border-line-strong bg-canvas px-2 py-3 text-center", SPOTS[i])}>
              <span className="absolute left-1.5 top-1 text-xs font-semibold tabular-nums text-ink-muted">{i + 1}</span>
              {Icon && <Icon className="size-8 text-ink-soft" strokeWidth={1.5} aria-hidden />}
              <span className="mt-1.5 text-sm font-semibold leading-5">{s.label}</span>
              {s.detail && <span className="mt-0.5 text-xs leading-4 text-ink-soft">{s.detail}</span>}
              {s.side && <span className="mt-2 rounded border border-dashed border-line-strong bg-surface px-1.5 py-1 text-xs leading-4 text-ink-soft">{s.side}</span>}
              {i < figure.steps.length - 1 && <ArrowDown className={cn("absolute size-6 p-0.5 text-ink", arrowClass(i))} aria-hidden />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
