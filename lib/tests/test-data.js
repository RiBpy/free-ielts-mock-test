import { listening1 } from "./data/listening-1";
import { listening2 } from "./data/listening-2";
import { listening3 } from "./data/listening-3";
import { reading1 } from "./data/reading-1";
import { reading2 } from "./data/reading-2";
import { reading3 } from "./data/reading-3";
import { writing1, writing2 } from "./data/writing-1";
import { writing3, writing4 } from "./data/writing-3";
import { speaking1 } from "./data/speaking-1";
import { speaking2, speaking3 } from "./data/speaking-2";
// AI-written Listening tests added every day by scripts/daily-tests.mjs, newest first (see lib/tests/daily.js).
import dailyListening from "./data/daily-listening.json";

export const MODULES = {
  listening: {
    id: "listening",
    name: "Listening",
    description: "Four recorded parts: a conversation and a monologue in everyday contexts, then an academic discussion and a lecture.",
    format: "4 parts · 40 questions",
    tests: [...dailyListening, listening1, listening2, listening3],
  },
  reading: {
    id: "reading",
    name: "Reading",
    description: "Three long passages with matching, True/False/Not Given, completion and multiple-choice questions.",
    format: "3 passages · 40 questions",
    tests: [reading1, reading2, reading3],
  },
  writing: {
    id: "writing",
    name: "Writing",
    description: "Task 1 (chart, table or letter) and Task 2 (essay), assessed against the four writing criteria.",
    format: "2 tasks · 150 + 250 words",
    tests: [writing1, writing2, writing3, writing4],
  },
  speaking: {
    id: "speaking",
    name: "Speaking",
    description: "A recorded interview, a two-minute long turn from a cue card, and a discussion of abstract questions.",
    format: "3 parts · recorded answers",
    tests: [speaking1, speaking2, speaking3],
  },
};

export const MODULE_ORDER = ["listening", "reading", "writing", "speaking"];

export function getTest(moduleId, testId) {
  return MODULES[moduleId]?.tests.find((t) => t.id === testId) ?? null;
}

/** Question numbers belonging to a group, in order. */
export function groupNumbers(group) {
  return group.kind === "multi-select" ? group.numbers : group.questions.map((q) => q.number);
}

/** Every question number in a Listening or Reading test, in order. */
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
