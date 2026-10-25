import { groupNumbers } from "./test-data";

/** Map each question number to where it lives. Works on public (answer-free) tests. */
export function buildNumberIndex(test) {
  const index = {};
  for (const section of test.sections) {
    for (const group of section.groups) {
      const numbers = groupNumbers(group);
      numbers.forEach((n, i) => {
        index[n] = { sectionId: section.id, groupId: group.id, multi: group.kind === "multi-select", first: numbers[0], position: i };
      });
    }
  }
  return index;
}

export function isAnswered(answers, index, n) {
  const info = index[n];
  if (!info) return false;
  if (info.multi) {
    const arr = answers[info.first];
    return Array.isArray(arr) && arr.length > info.position;
  }
  const v = answers[n];
  return typeof v === "string" && v.trim().length > 0;
}

export function countAnswered(answers, index) {
  return Object.keys(index).filter((n) => isAnswered(answers, index, Number(n))).length;
}
