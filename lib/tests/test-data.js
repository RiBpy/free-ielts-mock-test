import { listening1 } from "./data/listening-1";
import { listening2 } from "./data/listening-2";
import { listening3 } from "./data/listening-3";
import { writing1, writing2 } from "./data/writing-1";
import { writing3, writing4 } from "./data/writing-3";
import { writing5, writing6 } from "./data/writing-5";
import { writing7, writing8 } from "./data/writing-7";
import { speaking1 } from "./data/speaking-1";
import { speaking2, speaking3 } from "./data/speaking-2";
import { speaking4, speaking5, speaking6 } from "./data/speaking-4";
// Two AI-written, reviewed and recorded Listening tests a day, by scripts/daily-tests.mjs (see lib/tests/daily.js).
import dailyListening from "./data/daily-listening.json";
import { KEPT_TESTS } from "./daily";

// The list shows the daily tests (today's and yesterday's). Ready-made tests fill
// any gap, e.g. before the first daily tests or after failed runs; the rest stay
// reachable by their address (old reports, bookmarks) but are not listed.
const builtInListening = [listening1, listening2, listening3];
const listedListening = [...dailyListening, ...builtInListening].slice(0, Math.max(KEPT_TESTS, dailyListening.length));

export const MODULES = {
  listening: {
    id: "listening",
    name: "Listening",
    description: "Four recorded parts: a conversation and a monologue in everyday contexts, then an academic discussion and a lecture.",
    format: "4 parts · 40 questions",
    tests: listedListening,
    unlisted: builtInListening.filter((t) => !listedListening.includes(t)),
  },
  writing: {
    id: "writing",
    name: "Writing",
    description: "Task 1 (chart, table, map, process or letter) and Task 2 (essay), assessed against the four writing criteria.",
    format: "2 tasks · 150 + 250 words",
    tests: [writing1, writing2, writing3, writing4, writing5, writing6, writing7, writing8],
  },
  speaking: {
    id: "speaking",
    name: "Speaking",
    description: "A recorded interview, a two-minute long turn from a cue card, and a discussion of abstract questions.",
    format: "3 parts · recorded answers",
    tests: [speaking1, speaking2, speaking3, speaking4, speaking5, speaking6],
  },
};

export const MODULE_ORDER = ["listening", "writing", "speaking"];

export function getTest(moduleId, testId) {
  const m = MODULES[moduleId];
  return m?.tests.find((t) => t.id === testId) ?? m?.unlisted?.find((t) => t.id === testId) ?? null;
}

/** Question numbers belonging to a group, in order. */
export function groupNumbers(group) {
  return group.kind === "multi-select" ? group.numbers : group.questions.map((q) => q.number);
}

/** Every question number in a Listening test, in order. */
export function allNumbers(test) {
  return test.sections.flatMap((s) => s.groups.flatMap(groupNumbers));
}

/** Find the section that contains a question number. */
export function sectionForNumber(test, number) {
  return test.sections.find((s) => s.groups.some((g) => groupNumbers(g).includes(number))) ?? null;
}

/** Map of line id -> line for a listening script. */
export function scriptLineIndex(script) {
  const index = {};
  for (const part of script.parts) {
    for (const line of part.lines) {
      if (line.id) index[line.id] = { ...line, partId: part.id };
    }
  }
  return index;
}
