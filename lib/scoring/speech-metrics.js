/**
 * Fluency measurements computed directly from word timestamps.
 * These are measurements, not judgements: they are given to the evaluator
 * and shown to the candidate as evidence.
 */

const FILLERS = new Set(["um", "umm", "uh", "uhh", "er", "erm", "ah", "hmm", "mm"]);
export const PAUSE_SECONDS = 1.0;
export const LONG_PAUSE_SECONDS = 2.0;

function clean(word) {
  return String(word).toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");
}

export function speechMetrics(words, recordingSeconds) {
  const valid = (words ?? []).filter((w) => Number.isFinite(w.start) && Number.isFinite(w.end) && clean(w.word));
  if (valid.length === 0) {
    return { wordCount: 0, recordingSeconds: round(recordingSeconds), speakingSeconds: 0, wordsPerMinute: null, initialSilence: null, pauses: [], longPauseCount: 0, fillerCount: 0, immediateRepetitions: 0 };
  }
  const pauses = [];
  let fillerCount = 0;
  let immediateRepetitions = 0;
  for (let i = 0; i < valid.length; i++) {
    const w = clean(valid[i].word);
    if (FILLERS.has(w)) fillerCount += 1;
    if (i > 0) {
      const gap = valid[i].start - valid[i - 1].end;
      if (gap >= PAUSE_SECONDS) pauses.push({ at: round(valid[i - 1].end), seconds: round(gap) });
      if (w && w === clean(valid[i - 1].word) && !FILLERS.has(w)) immediateRepetitions += 1;
    }
  }
  const speakingSeconds = valid.at(-1).end - valid[0].start;
  const lexicalWords = valid.filter((w) => !FILLERS.has(clean(w.word))).length;
  return {
    wordCount: lexicalWords,
    recordingSeconds: round(recordingSeconds),
    speakingSeconds: round(speakingSeconds),
    wordsPerMinute: speakingSeconds > 5 ? Math.round((lexicalWords / speakingSeconds) * 60) : null,
    initialSilence: round(valid[0].start),
    pauses,
    longPauseCount: pauses.filter((p) => p.seconds >= LONG_PAUSE_SECONDS).length,
    fillerCount,
    immediateRepetitions,
  };
}

function round(n) {
  return Number.isFinite(n) ? Math.round(n * 10) / 10 : null;
}

export function aggregateMetrics(list) {
  const speaking = list.reduce((t, m) => t + (m.speakingSeconds ?? 0), 0);
  const words = list.reduce((t, m) => t + m.wordCount, 0);
  return {
    responses: list.length,
    totalWords: words,
    totalSpeakingSeconds: Math.round(speaking),
    wordsPerMinute: speaking > 10 ? Math.round((words / speaking) * 60) : null,
    pauseCount: list.reduce((t, m) => t + m.pauses.length, 0),
    longPauseCount: list.reduce((t, m) => t + m.longPauseCount, 0),
    fillerCount: list.reduce((t, m) => t + m.fillerCount, 0),
  };
}
