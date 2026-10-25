/**
 * Deterministic answer-key marking for Listening and Reading.
 * No AI is involved: an answer is correct only if it matches an accepted form.
 */

const NUMBER_TOKEN = /^\d+([.:,]\d+)*(st|nd|rd|th|am|pm)?$/;

export function normalizeAnswer(value) {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‘’‛]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/(\d),(?=\d{3}\b)/g, "$1") // 1,500 -> 1500
    .replace(/\s+/g, " ")
    .replace(/^[\s"'.,;:!?()]+|[\s"'.,;:!?()]+$/g, "")
    .trim();
}

/** Count words and numbers the way IELTS word limits do. Hyphenated words count once. */
export function countAnswerTokens(value) {
  const normalized = normalizeAnswer(value);
  if (!normalized) return { words: 0, numbers: 0 };
  const tokens = normalized.split(" ").filter(Boolean);
  let words = 0;
  let numbers = 0;
  for (const token of tokens) {
    if (NUMBER_TOKEN.test(token)) numbers += 1;
    else words += 1;
  }
  return { words, numbers };
}

/**
 * limit: { words: number, number: boolean }
 * e.g. "ONE WORD AND/OR A NUMBER" -> { words: 1, number: true }
 */
export function exceedsLimit(value, limit) {
  if (!limit) return false;
  const { words, numbers } = countAnswerTokens(value);
  const allowedNumbers = limit.number ? 1 : 0;
  if (numbers > allowedNumbers) {
    // A number that would otherwise count as a word is acceptable when words remain.
    return words + (numbers - allowedNumbers) > limit.words;
  }
  return words > limit.words;
}

export function isAcceptedText(value, accepted) {
  const answer = normalizeAnswer(value);
  if (!answer) return false;
  return accepted.some((form) => normalizeAnswer(form) === answer);
}

/**
 * Mark one group. Returns an array of per-question results:
 * { number, userAnswer, correctAnswers, isCorrect, note }
 */
export function markGroup(group, answers) {
  if (group.kind === "multi-select") {
    return markMultiSelect(group, answers);
  }
  return group.questions.map((q) => {
    const raw = answers[q.number];
    const userAnswer = typeof raw === "string" ? raw : "";
    const accepted = q.answer;
    let isCorrect = false;
    let note = null;

    if (!userAnswer.trim()) {
      note = "No answer given.";
    } else if (group.inputType === "text") {
      if (exceedsLimit(userAnswer, group.wordLimit)) {
        note = `Exceeds the word limit (${group.wordLimitLabel}). Answers over the limit are marked wrong.`;
      } else {
        isCorrect = isAcceptedText(userAnswer, accepted);
      }
    } else {
      isCorrect = accepted.map((a) => a.toUpperCase()).includes(userAnswer.toUpperCase());
    }
    return {
      number: q.number,
      userAnswer,
      correctAnswers: accepted,
      isCorrect,
      note,
    };
  });
}

/**
 * "Choose TWO letters" groups: each correct letter scores one mark, in any order.
 * The user's selection is stored under the group's first question number as an array.
 */
function markMultiSelect(group, answers) {
  const selected = Array.isArray(answers[group.numbers[0]]) ? answers[group.numbers[0]] : [];
  const correct = [...group.answer];
  const hits = selected.filter((letter) => correct.includes(letter));
  const misses = selected.filter((letter) => !correct.includes(letter));
  return group.numbers.map((number, i) => {
    const userLetter = hits[i] ?? misses[i - hits.length] ?? "";
    return {
      number,
      userAnswer: userLetter,
      correctAnswers: correct,
      isCorrect: i < hits.length,
      note: selected.length === 0 ? "No answer given." : null,
    };
  });
}

/** Mark a full Listening or Reading test. */
export function markTest(test, answers) {
  const results = [];
  for (const section of test.sections) {
    for (const group of section.groups) {
      for (const r of markGroup(group, answers)) {
        results.push({ ...r, sectionId: section.id, groupId: group.id });
      }
    }
  }
  results.sort((a, b) => a.number - b.number);
  const raw = results.filter((r) => r.isCorrect).length;
  return { raw, total: results.length, results };
}
