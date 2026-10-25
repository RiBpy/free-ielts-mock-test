import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { EvaluationError } from "../errors";
import { exceedsLimit, normalizeAnswer } from "@/lib/scoring/answer-check";

export const LETTERS = "ABCDEFGHIJ".split("");
export const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];

/**
 * Options for every generation request: a high temperature so that two tests
 * never come out the same, and low reasoning effort, because writing a test
 * needs far less deliberation than strict assessment and free models are slow.
 */
export const GENERATION_OPTIONS = { temperature: 0.9, effort: "low" };

export const pick = (list) => list[randomInt(list.length)];

export function pickMany(list, n) {
  return shuffle(list).slice(0, n);
}

export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function newGeneratedId(module) {
  return `gen-${module}-${Date.now().toString(36)}${randomBytes(3).toString("hex")}`;
}

export function generatedTitle(moduleName) {
  const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return `AI ${moduleName} Test · ${date}`;
}

export class GenerationProblem extends Error {}

export function failGeneration(cause) {
  return new EvaluationError("malformed", "The AI could not write a valid test this time. Please try again, or take one of the ready-made tests.", cause);
}

/** Run `attempt` up to `tries` times, retrying only when the AI's output failed our checks. */
export async function withRetries(tries, attempt) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      return await attempt(i);
    } catch (err) {
      const retryable = err instanceof GenerationProblem || err?.code === "malformed" || err?.code === "truncated";
      if (!retryable) throw err;
      last = err;
    }
  }
  throw failGeneration(last);
}

/** Rules shared by every generation prompt. */
export const AUTHOR_RULES = `You are an experienced writer of IELTS practice materials. Everything you write is original: never copy or closely paraphrase real IELTS papers, published practice books or real people. Content must be suitable for an international audience of adult learners: no politics, religion, violence, romance or other sensitive topics. Use British English spelling. Any data, organisations, people and places you mention are invented unless they are well-known general facts, and you must not present invented facts as real history or science.`;

/** Accepted answers that respect the word limit, de-duplicated. */
export function cleanAnswers(answers, wordLimit) {
  const seen = new Set();
  const out = [];
  for (const a of answers ?? []) {
    const value = String(a ?? "").trim();
    const norm = normalizeAnswer(value);
    if (!norm || seen.has(norm) || (wordLimit && exceedsLimit(value, wordLimit))) continue;
    seen.add(norm);
    out.push(value);
  }
  return out;
}

/** Normalise quotes, dashes and spacing. Generated passages are stored squashed so quotes match exactly. */
export const squash = (s) =>
  String(s)
    .normalize("NFKC")
    .replace(/[‘’‛]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Locate a quote in a text, tolerating differences in quotes, dashes, spacing
 * and case. Returns the exact substring of `text`, or null.
 */
export function findQuote(text, quote) {
  if (!quote) return null;
  if (text.includes(quote)) return quote;
  const t = squash(text);
  const q = squash(quote).replace(/^[\s"'.,;:]+|[\s"'.,;:]+$/g, "");
  if (q.length < 3) return null;
  const idx = t.toLowerCase().indexOf(q.toLowerCase());
  return idx >= 0 ? t.slice(idx, idx + q.length) : null;
}

/** The sentence of `text` that contains `phrase` (case-insensitive), or null. */
export function sentenceContaining(text, phrase) {
  const p = phrase.toLowerCase();
  return squash(text)
    .split(/(?<=[.!?])\s+/)
    .find((s) => s.toLowerCase().includes(p)) ?? null;
}

export const containsAnswer = (text, answers) => answers.some((a) => text.toLowerCase().includes(String(a).toLowerCase()));

export const isNumeric = (answer) => /\d/.test(answer);

/**
 * Option texts without letters the model sometimes adds ("A) ...", "B. ...").
 * Only removed when every option starts with its own letter, so that an option
 * such as "A protective apron" is left alone.
 */
export function stripOptionLetters(texts, keys = LETTERS) {
  const pattern = (key) => new RegExp(`^\\(?${key}[).:\\-]?\\s+`, "i");
  const prefixed = texts.length > 1 && texts.every((t, i) => pattern(keys[i]).test(String(t)));
  return texts.map((t, i) => squash(prefixed ? String(t).replace(pattern(keys[i]), "") : t));
}

/** Check that a group of letter answers uses only the option letters available. */
export function letterFor(index, count) {
  if (!Number.isInteger(index) || index < 0 || index >= count) throw new GenerationProblem(`option index ${index} out of range`);
  return LETTERS[index];
}

/** Round up to a "nice" axis maximum for a chart. */
export function niceMax(value) {
  if (!(value > 0)) return 10;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    if (m * magnitude >= value * 1.08) return m * magnitude;
  }
  return 10 * magnitude;
}
