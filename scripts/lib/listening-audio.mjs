/**
 * Records a Listening script with Kokoro: one MP3 per part, plus the start
 * time of every line (used to jump to an answer from the report).
 * Used for the ready-made tests (scripts/generate-audio.mjs) and the daily
 * tests (scripts/daily-tests.mjs). Needs the TTS packages; see scripts/lib/tts.mjs.
 */
import { randomInt } from "node:crypto";
import { SR, concat, encodeMp3, silence, speak } from "./tts.mjs";

// speak() reads at 0.95x speed, slightly slower than default and closer to exam delivery.
const GAP_SAME_SPEAKER = 0.35;
const GAP_NEW_SPEAKER = 0.6;

export const NARRATOR_VOICE = "bf_alice";

// Kokoro voices, as used by the ready-made tests: mostly British, with some North American.
const VOICES = {
  british: { female: ["bf_emma", "bf_isabella", "bf_lily"], male: ["bm_george", "bm_lewis", "bm_daniel", "bm_fable"] },
  american: { female: ["af_heart", "af_bella", "af_sarah"], male: ["am_michael", "am_liam"] },
};

const shuffled = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/**
 * Give every line of a generated script a voice: the narrator always sounds
 * the same, each speaker keeps one voice within a part, and two speakers in a
 * part never share a voice. Like the ready-made tests, Part 3 has one
 * North American student; everyone else is British.
 */
export function assignVoices(script) {
  return {
    ...script,
    parts: script.parts.map((part, partIndex) => {
      const pools = {
        female: { british: shuffled(VOICES.british.female), american: shuffled(VOICES.american.female) },
        male: { british: shuffled(VOICES.british.male), american: shuffled(VOICES.american.male) },
      };
      const chosen = new Map();
      let americanUsed = partIndex !== 2;
      const voiceFor = (line) => {
        if (chosen.has(line.speaker)) return chosen.get(line.speaker);
        const gender = line.gender === "male" ? "male" : "female";
        const accent = americanUsed ? "british" : "american";
        americanUsed = true;
        const voice = pools[gender][accent].shift() ?? pools[gender].british.shift() ?? VOICES.british[gender][0];
        chosen.set(line.speaker, voice);
        return voice;
      };
      return {
        ...part,
        lines: part.lines.map((line) => {
          if ("pause" in line || line.voice) return line;
          return { ...line, voice: line.speaker === "Narrator" ? NARRATOR_VOICE : voiceFor(line) };
        }),
      };
    }),
  };
}

/**
 * Record every part. Returns [{ id, mp3, duration, lines: { lineId: startSeconds } }].
 * Every spoken line must already have a voice.
 */
export async function recordListening(script, { log = console.log, kbps = 64 } = {}) {
  const parts = [];
  for (const part of script.parts) {
    const chunks = [];
    const lines = {};
    let cursor = 0;
    let lastSpeaker = null;
    const push = (samples) => {
      chunks.push(samples);
      cursor += samples.length / SR;
    };
    for (const line of part.lines) {
      if ("pause" in line) {
        push(silence(line.pause));
        lastSpeaker = null;
        continue;
      }
      if (!line.voice) throw new Error(`${part.id} ${line.id ?? ""}: no voice`);
      if (lastSpeaker !== null) push(silence(line.speaker === lastSpeaker ? GAP_SAME_SPEAKER : GAP_NEW_SPEAKER));
      if (line.id) lines[line.id] = Math.round(cursor * 100) / 100;
      push(await speak(line.text, line.voice));
      lastSpeaker = line.speaker;
    }
    const audio = concat(chunks);
    const duration = Math.round((audio.length / SR) * 100) / 100;
    parts.push({ id: part.id, mp3: encodeMp3(audio, kbps), duration, lines });
    log(`  recorded ${part.id}: ${Math.round(duration)}s`);
  }
  return parts;
}
