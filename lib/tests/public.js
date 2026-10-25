/**
 * Strip answer keys, explanations, evidence and transcripts so that the test
 * sent to the browser cannot reveal answers before submission.
 */

const HIDDEN_QUESTION_FIELDS = ["answer", "explanation", "evidence", "ref", "refs"];

function stripQuestion(q) {
  const copy = { ...q };
  for (const f of HIDDEN_QUESTION_FIELDS) delete copy[f];
  return copy;
}

export function toPublicTest(test) {
  if (test.module !== "listening" && test.module !== "reading") return test;
  const { script, ...rest } = test;
  return {
    ...rest,
    sections: test.sections.map((section) => ({
      ...section,
      audio: section.audio ? { src: section.audio.src, duration: section.audio.duration } : undefined,
      groups: section.groups.map((g) => {
        const group = stripQuestion(g);
        group.questions = g.questions.map(stripQuestion);
        return group;
      }),
    })),
  };
}
