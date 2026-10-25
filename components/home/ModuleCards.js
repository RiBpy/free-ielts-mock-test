import Link from "next/link";
import { Headphones, BookOpen, PenLine, Mic, ArrowRight } from "lucide-react";
import { MODULES, MODULE_ORDER } from "@/lib/tests/test-data";

export const MODULE_ICONS = { listening: Headphones, reading: BookOpen, writing: PenLine, speaking: Mic };

const MARKING = {
  listening: "Marked against an answer key",
  reading: "Marked against an answer key",
  writing: "AI examiner feedback on 4 criteria",
  speaking: "Transcribed, then assessed on 4 criteria",
};

const DURATION = {
  listening: "≈ 20 min",
  reading: "60 min",
  writing: "60 min",
  speaking: "11–14 min",
};

export function ModuleCards() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {MODULE_ORDER.map((id) => {
        const m = MODULES[id];
        const Icon = MODULE_ICONS[id];
        return (
          <li key={id}>
            <Link
              href={`/mock-test#${id}`}
              className="group flex h-full flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-accent-200"
            >
              <span className="grid size-9 place-items-center rounded-md bg-accent-50 text-accent-700">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-semibold">{m.name}</h3>
              <p className="mt-1 text-sm leading-6 text-ink-soft">{m.description}</p>
              <dl className="mt-4 space-y-1 border-t border-line pt-3 text-xs text-ink-muted">
                <div className="flex justify-between gap-2">
                  <dt>Format</dt>
                  <dd className="text-right text-ink-soft">{m.format}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Time</dt>
                  <dd className="text-ink-soft">{DURATION[id]}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Marking</dt>
                  <dd className="text-right text-ink-soft">{MARKING[id]}</dd>
                </div>
              </dl>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent-700">
                Choose a test <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
