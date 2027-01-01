/** Helpers for the Speaking test flow. */

export const EXAMINER_VOICE = "bm_george";

/** Every line the examiner speaks, with a stable id used for its audio file. */
export function examinerLines(test) {
  const lines = [];
  for (const part of test.parts) {
    lines.push({ id: `${part.id}-intro`, text: part.intro });
    if (part.id === "part2") {
      const c = part.cueCard;
      lines.push({ id: c.id, text: `${c.text} You should say: ${c.bullets.join("; ")}; ${c.closing}` });
      lines.push({ id: "part2-begin", text: "Your one minute is up. Please begin speaking now. You can speak for up to two minutes." });
      if (part.roundOff) lines.push({ id: part.roundOff.id, text: part.roundOff.text });
    } else {
      for (const q of part.questions) {
        lines.push({ id: q.id, text: q.text });
        if (q.followUp) lines.push({ id: q.followUp.id, text: q.followUp.text });
      }
    }
  }
  lines.push({ id: "end", text: "Thank you. That is the end of the speaking test." });
  return lines;
}

export function examinerAudioSrc(testId, lineId) {
  return `/audio/${testId}/${lineId}.mp3`;
}

/**
 * Ordered steps of the test. Part 3 follow-ups are inserted at run time
 * only when an answer is shorter than the part's shortAnswerSeconds.
 */
export function speakingSteps(test) {
  const steps = [];
  for (const part of test.parts) {
    steps.push({ kind: "intro", id: `${part.id}-intro`, partId: part.id, text: part.intro });
    if (part.id === "part2") {
      steps.push({ kind: "cue-card", id: part.cueCard.id, partId: part.id, cueCard: part.cueCard, prepSeconds: part.prepSeconds, maxAnswerSeconds: part.maxAnswerSeconds });
      if (part.roundOff) steps.push({ kind: "question", id: part.roundOff.id, partId: part.id, text: part.roundOff.text, maxAnswerSeconds: part.roundOff.maxAnswerSeconds ?? 30 });
    } else {
      for (const q of part.questions) {
        steps.push({ kind: "question", id: q.id, partId: part.id, text: q.text, maxAnswerSeconds: part.maxAnswerSeconds, followUp: q.followUp ?? null, shortAnswerSeconds: part.shortAnswerSeconds ?? null });
      }
    }
  }
  return steps;
}

/** Look up any question (including follow-ups) by id. */
export function findSpeakingQuestion(test, id) {
  for (const part of test.parts) {
    if (part.cueCard?.id === id) {
      const c = part.cueCard;
      return { id, partId: part.id, text: `${c.text} You should say: ${c.bullets.join("; ")}; ${c.closing}` };
    }
    if (part.roundOff?.id === id) return { id, partId: part.id, text: part.roundOff.text };
    for (const q of part.questions ?? []) {
      if (q.id === id) return { id, partId: part.id, text: q.text };
      if (q.followUp?.id === id) return { id, partId: part.id, text: q.followUp.text, followUpOf: q.id };
    }
  }
  return null;
}
