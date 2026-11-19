/**
 * Splits text into pieces short enough for the Kokoro model, which only reads
 * a limited amount of text per call. Lines are split into sentences, and any
 * sentence that is still too long is split at commas or semicolons.
 */

const SHORT_LINE = 220;
const MAX_PIECE = 350;

function splitLong(sentence) {
  if (sentence.length <= MAX_PIECE) return [sentence];
  const pieces = [];
  let current = "";
  for (const clause of sentence.split(/(?<=[,;:])\s+/)) {
    if (current && current.length + clause.length + 1 > MAX_PIECE) {
      pieces.push(current);
      current = clause;
    } else {
      current = current ? `${current} ${clause}` : clause;
    }
  }
  if (current) pieces.push(current);
  return pieces;
}

export function speechPieces(text) {
  if (text.length < SHORT_LINE) return [text];
  return text
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'‘“])/)
    .filter(Boolean)
    .flatMap(splitLong);
}
