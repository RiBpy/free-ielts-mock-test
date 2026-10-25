/**
 * Strip answer keys, explanations, evidence and transcripts so that the test
 * sent to the browser cannot reveal answers before submission.
 */

const HIDDEN_QUESTION_FIELDS = ["answer", "explanation", "evidence", "ref", "refs", "spokenDifferently"];

function stripQuestion(q) {
  const copy = { ...q };
  for (const f of HIDDEN_QUESTION_FIELDS) delete copy[f];
  return copy;
}

/**
 * Listening tests without recorded audio (AI-generated) are read aloud by the
 * browser, so the browser needs the words. Speaker, voice gender, text and
 * pauses are sent; line ids, answers and explanations are not.
 */
function speechFor(script) {
  return { parts: script.parts.map((p) => ({ id: p.id, lines: p.lines.map(({ id, voice, ...line }) => line) })) };
}

export function toPublicTest(test) {
  if (test.module !== "listening" && test.module !== "reading") return test;
  const { script, ...rest } = test;
  const tts = test.sections.some((s) => s.audio?.tts);
  return {
    ...rest,
    ...(tts && { speech: speechFor(script) }),
    sections: test.sections.map((section) => ({
      ...section,
      audio: section.audio ? (section.audio.tts ? { tts: true, duration: section.audio.duration } : { src: section.audio.src, duration: section.audio.duration }) : undefined,
      groups: section.groups.map((g) => {
        const group = stripQuestion(g);
        group.questions = g.questions.map(stripQuestion);
        return group;
      }),
    })),
  };
}
