import "server-only";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { isNewsDate } from "./dates";

/**
 * The saved bulletin: one JSON file in content/news/, committed by the daily
 * job. The audio lives in blob storage (or public/news-audio/ locally) and the
 * file holds its URL. Only the latest bulletin is kept: each run deletes the
 * previous one and its audio, so storage never grows.
 */

export const NEWS_DIR = path.join(process.cwd(), "content", "news");
export const KEEP_DAYS = 1;

/** Dates with a saved bulletin, newest first. */
export function bulletinDates(dir = NEWS_DIR) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .map((f) => f.replace(/\.json$/, ""))
    .filter(isNewsDate)
    .sort()
    .reverse();
}

export function getBulletin(date, dir = NEWS_DIR) {
  if (!isNewsDate(date)) return null;
  const file = path.join(dir, `${date}.json`);
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

export function latestBulletin(dir = NEWS_DIR) {
  const [date] = bulletinDates(dir);
  return date ? getBulletin(date, dir) : null;
}

/** Dates beyond the newest `keep`, which the daily job deletes along with their audio. */
export function datesToPrune(dates, keep = KEEP_DAYS) {
  return [...dates].sort().reverse().slice(keep);
}
