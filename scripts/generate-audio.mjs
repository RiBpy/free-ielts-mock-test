/**
 * Record a ready-made Listening or Speaking test with the Kokoro TTS model
 * (Apache-2.0 weights) in Node. No Python or ffmpeg needed: the model runs
 * through kokoro-js and MP3s are encoded with lamejs. The model (~90 MB) is
 * downloaded on first use into scripts/tts-models/.
 *
 * The TTS packages are large, so they are not project dependencies. Install them once:
 *   npm install --no-save kokoro-js@1.2.1 @breezystack/lamejs@1.2.7
 *
 * Usage:
 *   node --import ./tests/register.mjs scripts/generate-audio.mjs listening-2
 *   node --import ./tests/register.mjs scripts/generate-audio.mjs speaking-4
 *
 * Listening outputs:
 *   public/audio/<test-id>/<part-id>.mp3
 *   lib/tests/data/<test-id>.timings.json   (start time of every line, in seconds)
 * Speaking outputs (one file per line the examiner says):
 *   public/audio/<test-id>/<line-id>.mp3
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/paths.mjs";
import { recordListening } from "./lib/listening-audio.mjs";
import { speak, writeMp3 } from "./lib/tts.mjs";

async function listening(testId) {
  const script = JSON.parse(readFileSync(path.join(ROOT, "lib", "tests", "data", `${testId}.script.json`), "utf8"));
  const timings = { id: script.id, parts: {} };
  for (const part of await recordListening(script)) {
    const file = path.join(ROOT, "public", "audio", script.id, `${part.id}.mp3`);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, part.mp3);
    timings.parts[part.id] = { src: `/audio/${script.id}/${part.id}.mp3`, duration: part.duration, lines: part.lines };
  }
  const out = path.join(ROOT, "lib", "tests", "data", `${script.id}.timings.json`);
  writeFileSync(out, `${JSON.stringify(timings, null, 2)}\n`);
  console.log("wrote", out);
}

async function speaking(testId) {
  // Imported lazily: only Speaking needs the "@/" alias from tests/register.mjs.
  const { getTest } = await import("@/lib/tests/test-data");
  const { EXAMINER_VOICE, examinerLines } = await import("@/lib/tests/speaking");
  const test = getTest("speaking", testId);
  if (!test) throw new Error(`Unknown Speaking test ${testId}`);
  for (const line of examinerLines(test)) {
    writeMp3(path.join(ROOT, "public", "audio", test.id, `${line.id}.mp3`), await speak(line.text, EXAMINER_VOICE));
    console.log(line.id);
  }
}

const testId = process.argv[2];
if (!testId) throw new Error("Usage: generate-audio.mjs <listening-or-speaking-test-id>");
await (testId.startsWith("speaking-") ? speaking(testId) : listening(testId));
