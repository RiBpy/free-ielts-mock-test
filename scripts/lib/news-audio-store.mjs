/**
 * Where News Today audio is kept.
 *
 * - "blob": Vercel Blob (needs BLOB_READ_WRITE_TOKEN). Used by the daily job,
 *   because the MP3s are too big to commit every day. Each file gets a random
 *   suffix, so its URL cannot be guessed.
 * - "local": public/news-audio/ (git-ignored), for trying it out on your computer.
 *
 * NEWS_AUDIO_STORE picks one; by default, blob when a token is set, else local.
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./paths.mjs";

const LOCAL_DIR = path.join(ROOT, "public", "news-audio");

export function audioStore() {
  const store = (process.env.NEWS_AUDIO_STORE || (process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "local")).toLowerCase();
  if (store !== "blob" && store !== "local") throw new Error(`NEWS_AUDIO_STORE must be "blob" or "local", not "${store}".`);
  if (store === "blob" && !process.env.BLOB_READ_WRITE_TOKEN) throw new Error("NEWS_AUDIO_STORE is blob but BLOB_READ_WRITE_TOKEN is not set.");
  if (store === "local" && process.env.CI) throw new Error("On CI the audio must go to blob storage: set BLOB_READ_WRITE_TOKEN.");
  return store;
}

export async function saveAudio(date, mp3) {
  const store = audioStore();
  if (store === "blob") {
    const { put } = await import("@vercel/blob");
    const blob = await put(`news/${date}.mp3`, mp3, {
      access: "public",
      addRandomSuffix: true,
      contentType: "audio/mpeg",
      cacheControlMaxAge: 365 * 24 * 3600, // never changes: a new upload gets a new URL
    });
    return { store, url: blob.url };
  }
  mkdirSync(LOCAL_DIR, { recursive: true });
  writeFileSync(path.join(LOCAL_DIR, `${date}.mp3`), mp3);
  return { store, url: `/news-audio/${date}.mp3?v=${Date.now().toString(36)}` };
}

/** Delete a bulletin's audio. Failures are reported, not thrown: a leftover file is harmless. */
export async function deleteAudio(audio) {
  if (!audio?.url) return;
  try {
    if (audio.store === "blob") {
      if (!process.env.BLOB_READ_WRITE_TOKEN) return;
      const { del } = await import("@vercel/blob");
      await del(audio.url);
    } else if (audio.store === "local") {
      const file = path.join(LOCAL_DIR, path.basename(audio.url.split("?")[0]));
      if (existsSync(file)) rmSync(file);
    }
  } catch (err) {
    console.warn(`Could not delete old audio ${audio.url}: ${err.message}`);
  }
}
