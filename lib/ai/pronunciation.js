import "server-only";
import { getAIConfig } from "./config";

/**
 * Integration boundary for audio-based pronunciation assessment.
 *
 * A transcript cannot show word stress, rhythm, intonation or individual
 * sounds, so the Speaking evaluator only scores Pronunciation when an
 * assessor registered here has analysed the recordings themselves.
 *
 * An assessor implements:
 *   assess({ file, filename, words }) -> Promise<{
 *     summary: string,                       // plain-language description of what was measured
 *     scores?: { [name: string]: number },   // e.g. accuracy / fluency / prosody from the service
 *     observations: [{ timestamp: number|null, word?: string, observation: string }]
 *   }>
 * and is registered in ASSESSORS under the name used for PRONUNCIATION_PROVIDER.
 * Its output is passed to the evaluator as evidence for each response.
 *
 * No assessor ships with this version. Candidates in services that could be
 * wired in include a speech pronunciation-assessment API that scores audio
 * against the recognised text.
 */
const ASSESSORS = {};

export function getPronunciationAssessor() {
  const { pronunciation } = getAIConfig();
  const factory = ASSESSORS[pronunciation.provider];
  return factory ? factory(pronunciation) : null;
}
