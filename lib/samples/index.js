/** Writing and Speaking questions with sample answers, for reading. Nothing here is taken as a test. */
import { ESSAYS } from "./data/writing-essays";
import { LETTERS } from "./data/writing-letters";
import { TASK1 } from "./data/writing-task1";
import { SPEAKING_1 } from "./data/speaking-1";
import { SPEAKING_2 } from "./data/speaking-2";

export const WRITING_SECTIONS = [
  {
    id: "reports",
    name: "Task 1 Academic",
    label: "Academic Task 1",
    text: "Describe a chart, table, diagram or map.",
    minWords: 150,
    minutes: 20,
    closing: "Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    items: TASK1,
  },
  {
    id: "letters",
    name: "Task 1 General Training",
    label: "General Training Task 1",
    text: "Write a letter to a friend, a manager, a shop or the council.",
    minWords: 150,
    minutes: 20,
    closing: "You do NOT need to write any addresses.",
    items: LETTERS,
  },
  {
    id: "essays",
    name: "Task 2 essays",
    label: "Task 2 essay",
    text: "Give your opinion or discuss a problem. Academic and General Training use the same kinds of essay.",
    minWords: 250,
    minutes: 40,
    closing: "Give reasons for your answer and include any relevant examples from your own knowledge or experience.",
    items: ESSAYS,
  },
];

export const SPEAKING_SAMPLES = [...SPEAKING_1, ...SPEAKING_2];

/** The sample with its section and its neighbours in the list, or null. */
export function findWritingSample(id) {
  const all = WRITING_SECTIONS.flatMap((section) => section.items.map((item) => ({ section, item })));
  return withNeighbours(all, all.findIndex((s) => s.item.id === id), (s) => s.item);
}

export function findSpeakingSample(id) {
  const all = SPEAKING_SAMPLES.map((item) => ({ item }));
  return withNeighbours(all, all.findIndex((s) => s.item.id === id), (s) => s.item);
}

function withNeighbours(all, index, itemOf) {
  if (index < 0) return null;
  return { ...all[index], previous: all[index - 1] ? itemOf(all[index - 1]) : null, next: all[index + 1] ? itemOf(all[index + 1]) : null };
}

/** Every question and answer in a Speaking set, in the order they are asked. */
export function speakingAnswers(set) {
  return [
    ...set.part1.flatMap((t) => t.questions),
    { q: set.part2.text, a: set.part2.answer.join(" ") },
    set.part2.roundOff,
    ...set.part3,
  ];
}

export function countWords(text) {
  return text.split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
}

/** Split text into { text, phrase } pieces, so that the useful phrases can be marked where they are used. */
export function markPhrases(text, phrases) {
  if (!phrases.length) return [{ text, phrase: false }];
  const escaped = phrases.map(([words]) => words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).sort((a, b) => b.length - a.length);
  return text
    .split(new RegExp(`(${escaped.join("|")})`))
    .map((piece, i) => ({ text: piece, phrase: i % 2 === 1 }))
    .filter((piece) => piece.text);
}
