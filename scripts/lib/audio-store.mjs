/**
 * Where daily test audio is kept.
 *
 * - "blob": Vercel Blob (needs BLOB_READ_WRITE_TOKEN). Used by the daily job,
 *   because the MP3s are too big to commit every day. Each file gets a random
 *   suffix, so its URL cannot be guessed.
 * - "local": public/daily-audio/ (git-ignored), for trying it out on your computer.
 *
 * AUDIO_STORE picks one; by default, blob when a token is set, else local.
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./paths.mjs";

const LOCAL_DIR = path.join(ROOT, "public", "daily-audio");

export function audioStore() {
  const store = (process.env.AUDIO_STORE || (process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "local")).toLowerCase();
  if (store !== "blob" && store !== "local") throw new Error(`AUDIO_STORE must be "blob" or "local", not "${store}".`);
  if (store === "blob" && !process.env.BLOB_READ_WRITE_TOKEN) throw new Error("AUDIO_STORE is blob but BLOB_READ_WRITE_TOKEN is not set.");
  if (store === "local" && process.env.CI) throw new Error("On CI the audio must go to blob storage: set BLOB_READ_WRITE_TOKEN.");
  return store;
}

/**
 * Make sure the store works before any AI quota is spent: with Blob, the token
 * must belong to an existing store (a deleted store leaves a dead token).
 */
export async function checkAudioStore() {
  if (audioStore() !== "blob") return;
  const { list } = await import("@vercel/blob");
  try {
    await list({ limit: 1 });
  } catch (err) {
    throw new Error(`BLOB_READ_WRITE_TOKEN does not work (${err.message}). Create a Blob store with public access in Vercel and update the secret.`);
  }
}

/** Save one MP3 under `name` (e.g. "listening/daily-listening-2026-12-01-1/part1.mp3"). Returns its URL. */
export async function saveAudio(name, mp3) {
  const store = audioStore();
  if (store === "blob") {
    const { put } = await import("@vercel/blob");
    const blob = await put(name, mp3, {
      access: "public",
      addRandomSuffix: true,
      contentType: "audio/mpeg",
      cacheControlMaxAge: 365 * 24 * 3600, // never changes: a new upload gets a new URL
    });
    return blob.url;
  }
  const file = path.join(LOCAL_DIR, name);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, mp3);
  return `/daily-audio/${name}?v=${Date.now().toString(36)}`;
}

/** Delete saved audio by URL. Failures are reported, not thrown: a leftover file is harmless. */
export async function deleteAudio(url) {
  if (!url) return;
  try {
    if (/^https?:/.test(url)) {
      if (!process.env.BLOB_READ_WRITE_TOKEN) return console.warn(`Not deleting ${url}: BLOB_READ_WRITE_TOKEN is not set.`);
      const { del } = await import("@vercel/blob");
      await del(url);
    } else if (url.startsWith("/daily-audio/")) {
      const file = path.join(LOCAL_DIR, url.split("?")[0].slice("/daily-audio/".length));
      if (existsSync(file)) rmSync(file);
    }
  } catch (err) {
    console.warn(`Could not delete old audio ${url}: ${err.message}`);
  }
}
