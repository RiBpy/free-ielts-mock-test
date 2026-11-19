/**
 * Generate test audio with the Kokoro TTS model (Apache-2.0 weights) in Node.
 * No Python or ffmpeg needed: the model runs through kokoro-js and MP3s are
 * encoded with lamejs. The model (~90 MB) is downloaded on first use into
 * scripts/tts-models/.
 *
 * The TTS packages are large, so they are not project dependencies. Install them once:
 *   npm install --no-save kokoro-js@1.2.1 @breezystack/lamejs@1.2.7
 *
 * Usage:
 *   node scripts/generate-audio.mjs listening listening-2
 *   node --import ./tests/register.mjs scripts/generate-audio.mjs speaking speaking-2
 *
 * Listening outputs:
 *   public/audio/<test-id>/<part-id>.mp3
 *   lib/tests/data/<test-id>.timings.json   (start time of every line, in seconds)
 * Speaking outputs:
 *   public/audio/<test-id>/<line-id>.mp3
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT, SR, concat, silence, speak, writeMp3 } from "./lib/tts.mjs";

// speak() reads at 0.95x speed, slightly slower than default and closer to exam delivery.
const GAP_SAME_SPEAKER = 0.35;
const GAP_NEW_SPEAKER = 0.6;
const EXAMINER_VOICE = "bm_george";

async function listening(testId) {
  const script = JSON.parse(readFileSync(path.join(ROOT, "lib", "tests", "data", `${testId}.script.json`), "utf8"));
  const timings = { id: script.id, parts: {} };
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
      if (lastSpeaker !== null) push(silence(line.speaker === lastSpeaker ? GAP_SAME_SPEAKER : GAP_NEW_SPEAKER));
      lines[line.id] = Math.round(cursor * 100) / 100;
      push(await speak(line.text, line.voice));
      lastSpeaker = line.speaker;
      console.log(`${part.id} ${line.id} @ ${lines[line.id].toFixed(1)}s`);
    }
    const audio = concat(chunks);
    writeMp3(path.join(ROOT, "public", "audio", script.id, `${part.id}.mp3`), audio);
    timings.parts[part.id] = {
      src: `/audio/${script.id}/${part.id}.mp3`,
      duration: Math.round((audio.length / SR) * 100) / 100,
      lines,
    };
  }
  const out = path.join(ROOT, "lib", "tests", "data", `${script.id}.timings.json`);
  writeFileSync(out, `${JSON.stringify(timings, null, 2)}\n`);
  console.log("wrote", out);
}

async function speaking(testId) {
  // Imported lazily: needs the "@/" alias from tests/register.mjs.
  const { getTest } = await import("@/lib/tests/test-data");
  const { examinerLines } = await import("@/lib/tests/speaking");
  const test = getTest("speaking", testId);
  if (!test) throw new Error(`Unknown speaking test ${testId}`);
  for (const line of examinerLines(test)) {
    writeMp3(path.join(ROOT, "public", "audio", test.id, `${line.id}.mp3`), await speak(line.text, EXAMINER_VOICE));
    console.log(line.id);
  }
}

const [kind, testId] = process.argv.slice(2);
if (kind === "listening") await listening(testId);
else if (kind === "speaking") await speaking(testId);
else throw new Error("Usage: generate-audio.mjs <listening|speaking> <test-id>");
