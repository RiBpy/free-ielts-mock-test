import Link from "next/link";
import { Headphones, PenLine, Mic, ArrowRight } from "lucide-react";
import { SPEAKING_SAMPLES, WRITING_SECTIONS, speakingAnswers } from "@/lib/samples";
import { MODULES } from "@/lib/tests/test-data";

const writingCount = WRITING_SECTIONS.reduce((n, s) => n + s.items.length, 0);
const speakingCount = SPEAKING_SAMPLES.reduce((n, s) => n + speakingAnswers(s).length, 0);

const CARDS = [
  {
    href: "/mock-test",
    Icon: Headphones,
    name: "Listening",
    text: MODULES.listening.description,
    facts: [["You", "Take a test"], ["Format", MODULES.listening.format], ["Marking", "Instant, with an answer key"]],
    action: "Choose a test",
  },
  {
    href: "/writing",
    Icon: PenLine,
    name: "Writing",
    text: "Charts, tables, maps, letters and essays. See what a full answer looks like and how it is organised.",
    facts: [["You", "Read sample answers"], ["Questions", writingCount], ["Includes", "Ideas and useful phrases"]],
    action: "Read Writing samples",
  },
  {
    href: "/speaking",
    Icon: Mic,
    name: "Speaking",
    text: "Interview questions, cue cards and discussion questions, answered the way people really speak.",
    facts: [["You", "Read sample answers"], ["Questions", speakingCount], ["Includes", "Notes and useful phrases"]],
    action: "Read Speaking samples",
  },
];

export function ModuleCards() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {CARDS.map(({ href, Icon, name, text, facts, action }) => (
        <li key={href}>
          <Link
            href={href}
            className="group flex h-full flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-accent-200"
          >
            <span className="grid size-9 place-items-center rounded-md bg-accent-50 text-accent-700">
              <Icon className="size-5" aria-hidden />
            </span>
            <h3 className="mt-4 font-semibold">{name}</h3>
            <p className="mt-1 text-sm leading-6 text-ink-soft">{text}</p>
            <dl className="mt-auto space-y-1 pt-4 text-xs text-ink-muted">
              {facts.map(([term, value]) => (
                <div key={term} className="flex justify-between gap-2">
                  <dt>{term}</dt>
                  <dd className="text-right text-ink-soft">{value}</dd>
                </div>
              ))}
            </dl>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent-700">
              {action} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
