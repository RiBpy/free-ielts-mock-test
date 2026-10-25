/**
 * Timeline for Listening tests that are read aloud by the browser's speech
 * synthesis instead of a recorded file (AI-generated tests). The server uses
 * it to give each part an estimated duration, and the browser player uses the
 * same estimates for its progress bar and exam timer.
 */

export const NARRATOR = "Narrator";
const SECONDS_PER_WORD = 0.4; // about 150 words a minute
const MIN_LINE_SECONDS = 1.2;
export const GAP_SAME_SPEAKER = 0.35;
export const GAP_NEW_SPEAKER = 0.6;

export function estimateSeconds(text) {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(MIN_LINE_SECONDS, words * SECONDS_PER_WORD + 0.3);
}

const MAX_CHUNK = 200; // about 12 seconds of speech

/**
 * Long lines are spoken sentence by sentence, and very long sentences are
 * split at commas: some browsers cut off utterances after about 15 seconds.
 */
export function splitForSpeech(text) {
  if (text.length < 160) return [text];
  return text
    .split(/(?<=[.!?])\s+(?=[A-Z"'‘“])/)
    .filter(Boolean)
    .flatMap((sentence) => {
      if (sentence.length <= MAX_CHUNK) return [sentence];
      const chunks = [];
      for (const clause of sentence.split(/(?<=[,;:])\s+/)) {
        const last = chunks.at(-1);
        if (last && last.length + clause.length + 1 <= MAX_CHUNK) chunks[chunks.length - 1] = `${last} ${clause}`;
        else chunks.push(clause);
      }
      return chunks;
    });
}

/**
 * part: { lines: [{ id?, speaker, gender, text } | { pause }] }
 * Returns items with start times: { kind: "speech" | "pause", start, duration, text?, speaker?, gender?, lineId? }
 */
export function buildTimeline(part) {
  const items = [];
  let t = 0;
  let lastSpeaker = null;
  for (const line of part.lines) {
    if ("pause" in line) {
      items.push({ kind: "pause", start: t, duration: line.pause });
      t += line.pause;
      lastSpeaker = null;
      continue;
    }
    if (lastSpeaker !== null) {
      const gap = line.speaker === lastSpeaker ? GAP_SAME_SPEAKER : GAP_NEW_SPEAKER;
      items.push({ kind: "pause", start: t, duration: gap });
      t += gap;
    }
    splitForSpeech(line.text).forEach((sentence, i) => {
      const duration = estimateSeconds(sentence);
      items.push({ kind: "speech", start: t, duration, text: sentence, speaker: line.speaker, gender: line.gender, lineId: i === 0 ? line.id : undefined });
      t += duration;
    });
    lastSpeaker = line.speaker;
  }
  return { items, duration: Math.round(t * 100) / 100 };
}
