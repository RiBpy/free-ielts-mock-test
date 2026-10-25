import "server-only";
import { SpeakingSchema } from "./schemas";
import { buildSpeakingPrompt } from "./prompts/speaking";
import { keepVerified } from "./verify";
import { speechMetrics, aggregateMetrics } from "@/lib/scoring/speech-metrics";
import { speakingOverall, roundToHalfBand, mean } from "@/lib/scoring/ielts-bands";
import { findSpeakingQuestion } from "@/lib/tests/speaking";

export const MIN_TOTAL_WORDS = 60;
export const MIN_ANSWERED = 4;

const PART_LABELS = { part1: "Part 1 (interview)", part2: "Part 2 (long turn)", part3: "Part 3 (discussion)" };

/**
 * responses: [{ id, durationSec, transcript, words, pronunciation? }]
 * Question text is looked up on the server, never taken from the client.
 */
export function prepareSpeakingResponses(test, responses) {
  return responses.map((r) => {
    const q = findSpeakingQuestion(test, r.id);
    const transcript = typeof r.transcript === "string" ? r.transcript.trim() : "";
    return {
      id: r.id,
      partId: q.partId,
      partLabel: PART_LABELS[q.partId],
      question: q.text,
      followUp: Boolean(q.followUpOf),
      transcript: transcript || null,
      metrics: speechMetrics(r.words, r.durationSec),
      hasTimestamps: Array.isArray(r.words) && r.words.length > 0,
      pronunciation: r.pronunciation ?? null,
    };
  });
}

export async function evaluateSpeaking({ provider, prepared, pronunciationAvailable }) {
  const answered = prepared.filter((r) => r.transcript && r.metrics.wordCount >= 3);
  const aggregate = aggregateMetrics(answered.map((r) => r.metrics));
  const timestampsAvailable = answered.length > 0 && answered.every((r) => r.hasTimestamps);

  if (answered.length < MIN_ANSWERED || aggregate.totalWords < MIN_TOTAL_WORDS) {
    return {
      status: "insufficient",
      message: `Only ${answered.length} answers containing ${aggregate.totalWords} words were captured. That is not enough speech to estimate Speaking bands reliably, so no bands are given. Check your microphone and try the test again.`,
      aggregate,
      overall: { band: null },
    };
  }

  const { system, prompt } = buildSpeakingPrompt({ responses: prepared, aggregate, pronunciationAvailable, timestampsAvailable });
  const raw = await provider.generateStructured({ system, prompt, schema: SpeakingSchema, maxTokens: 24000 });

  const transcriptOf = (item) => prepared.find((r) => r.id === item.responseId)?.transcript;
  const lexical = keepVerified(raw.lexical.issues, transcriptOf, "excerpt");
  const grammar = keepVerified(raw.grammar.errors, transcriptOf, "excerpt");
  const evidence = keepVerified(raw.evidence, transcriptOf, "excerpt");

  // Pronunciation counts only when audio evidence was actually supplied.
  const pron = raw.criteria.pronunciation;
  const pronunciationAssessed = pronunciationAvailable && pron.assessed && Number.isInteger(pron.band);
  const criteria = {
    ...raw.criteria,
    pronunciation: pronunciationAssessed
      ? pron
      : {
          assessed: false,
          band: null,
          justification: pronunciationAvailable
            ? pron.justification
            : "Not assessed. No audio-based pronunciation analysis is configured, and a transcript cannot show stress, rhythm, intonation or individual sounds.",
        },
  };

  const three = [criteria.fluencyCoherence.band, criteria.lexicalResource.band, criteria.grammar.band];
  const overall = pronunciationAssessed
    ? { band: speakingOverall([...three, criteria.pronunciation.band]), note: "Average of the four criteria, rounded to the nearest half band." }
    : {
        band: null,
        provisionalThreeCriteria: roundToHalfBand(mean(three)),
        note: "No overall Speaking band is given because Pronunciation, one of the four equally weighted criteria, was not assessed. The figure shown is only the average of the three assessed criteria.",
      };

  return {
    status: "assessed",
    aggregate,
    timestampsAvailable,
    overall,
    removedQuotes: lexical.removed + grammar.removed + evidence.removed,
    report: {
      ...raw,
      criteria,
      lexical: { ...raw.lexical, issues: lexical.kept },
      grammar: { ...raw.grammar, errors: grammar.kept },
      evidence: evidence.kept,
      pronunciation: pronunciationAssessed ? raw.pronunciation : { summary: criteria.pronunciation.justification, observations: [] },
    },
  };
}
