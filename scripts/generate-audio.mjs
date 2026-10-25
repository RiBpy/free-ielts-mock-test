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
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { KokoroTTS } from "kokoro-js";
import { env } from "@huggingface/transformers";
import { Mp3Encoder } from "@breezystack/lamejs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SR = 24000;
const SPEED = 0.95; // slightly slower than default, closer to exam delivery
const GAP_SAME_SPEAKER = 0.35;
const GAP_NEW_SPEAKER = 0.6;
const GAP_SENTENCE = 0.12;
const EXAMINER_VOICE = "bm_george";

env.cacheDir = process.env.TTS_MODELS_DIR || path.join(ROOT, "scripts", "tts-models");

let tts;
async function model() {
  tts ??= await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
  return tts;
}

const silence = (seconds) => new Float32Array(Math.round(seconds * SR));

/** Long lines are spoken sentence by sentence so they stay within the model's input limit. */
function sentences(text) {
  if (text.length < 220) return [text];
  return text.split(/(?<=[.!?])\s+(?=[A-Z"'‘“])/).filter(Boolean);
}

async function speak(text, voice) {
  const t = await model();
  const parts = [];
  for (const [i, s] of sentences(text).entries()) {
    if (i > 0) parts.push(silence(GAP_SENTENCE));
    const out = await t.generate(s, { voice, speed: SPEED });
    parts.push(out.audio);
  }
  return concat(parts);
}

function concat(chunks) {
  const out = new Float32Array(chunks.reduce((n, c) => n + c.length, 0));
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

function writeMp3(file, samples) {
  const pcm = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) pcm[i] = Math.max(-1, Math.min(1, samples[i])) * 32767;
  const encoder = new Mp3Encoder(1, SR, 64);
  const frames = [];
  for (let i = 0; i < pcm.length; i += 1152) frames.push(Buffer.from(encoder.encodeBuffer(pcm.subarray(i, i + 1152))));
  frames.push(Buffer.from(encoder.flush()));
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, Buffer.concat(frames));
}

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
