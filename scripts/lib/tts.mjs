/**
 * Shared Kokoro TTS helpers (Apache-2.0 weights) for the audio scripts. The
 * model runs in Node through kokoro-js and MP3s are encoded with lamejs, so no
 * Python or ffmpeg is needed. The model (~90 MB) downloads on first use into
 * scripts/tts-models/.
 *
 * The packages are large, so they are not project dependencies. Install them once:
 *   npm install --no-save kokoro-js@1.2.1 @breezystack/lamejs@1.2.7
 * On Linux, set ONNXRUNTIME_NODE_INSTALL_CUDA=skip first, or the install tries
 * (and fails) to download a GPU build the model does not need.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { KokoroTTS } from "kokoro-js";
import { env } from "@huggingface/transformers";
import { Mp3Encoder } from "@breezystack/lamejs";
import { ROOT } from "./paths.mjs";
import { speechPieces } from "./speech-text.mjs";

export { ROOT };
export const SR = 24000;

env.cacheDir = process.env.TTS_MODELS_DIR || path.join(ROOT, "scripts", "tts-models");

let tts;
async function model() {
  tts ??= await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
  return tts;
}

export const silence = (seconds) => new Float32Array(Math.round(seconds * SR));

export function concat(chunks) {
  const out = new Float32Array(chunks.reduce((n, c) => n + c.length, 0));
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

/** Speak a line, sentence by sentence, with a short pause between sentences. */
export async function speak(text, voice, { speed = 0.95, sentenceGap = 0.12 } = {}) {
  const t = await model();
  const parts = [];
  for (const [i, piece] of speechPieces(text).entries()) {
    if (i > 0) parts.push(silence(sentenceGap));
    const out = await t.generate(piece, { voice, speed });
    parts.push(out.audio);
  }
  return concat(parts);
}

/** Mono MP3 at the model's sample rate. */
export function encodeMp3(samples, kbps = 64) {
  const pcm = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) pcm[i] = Math.max(-1, Math.min(1, samples[i])) * 32767;
  const encoder = new Mp3Encoder(1, SR, kbps);
  const frames = [];
  for (let i = 0; i < pcm.length; i += 1152) frames.push(Buffer.from(encoder.encodeBuffer(pcm.subarray(i, i + 1152))));
  frames.push(Buffer.from(encoder.flush()));
  return Buffer.concat(frames);
}

export function writeMp3(file, samples, kbps = 64) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, encodeMp3(samples, kbps));
}
