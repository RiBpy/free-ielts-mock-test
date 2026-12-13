/**
 * Daily Listening tests. Two are published every day by scripts/daily-tests.mjs
 * (run by .github/workflows/daily-tests.yml), one per "slot". Each is written
 * by AI, checked automatically and by a second AI reviewer, and recorded with
 * Kokoro; it is published only if every check passes.
 *
 * They are kept in lib/tests/data/daily-listening.json. Only the newest
 * KEPT_TESTS are kept (today's and yesterday's); a new test pushes out the
 * oldest, whose audio is then deleted. Like the ready-made tests, they are
 * stored on the server and their answers are stripped by toPublicTest before
 * reaching the browser.
 */

export const DAILY_SLOTS = 2;
/** Today's two tests and yesterday's two. */
export const KEPT_DAYS = 2;
export const KEPT_TESTS = DAILY_SLOTS * KEPT_DAYS;

/** Each day's first test is in British English, the second in North American English. */
export const accentForSlot = (slot) => (slot % 2 === 1 ? "british" : "american");
const ACCENT_LABEL = { british: "British English", american: "North American English" };

export const dailyTestId = (date, slot) => `daily-listening-${date}-${slot}`;

/** "1 December 2026" */
export function dailyDateLabel(date) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Days since 1 January 1970, used to take topics in turn. */
export const dayNumber = (date) => Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);

/** The first slot that has no test for `date` yet, or null when the day is complete. */
export function missingSlot(list, date) {
  for (let slot = 1; slot <= DAILY_SLOTS; slot++) {
    if (!list.some((t) => t.id === dailyTestId(date, slot))) return slot;
  }
  return null;
}

/**
 * Turn a generated test into a daily test with recorded audio.
 * script: the generated script with a voice on every line.
 * recordings: [{ id, url, duration, lines }] per part, in order.
 */
export function asDailyTest(test, { date, slot, script, recordings }) {
  const id = dailyTestId(date, slot);
  const { generated, ...rest } = test;
  const byPart = new Map(recordings.map((r) => [r.id, r]));
  const minutes = Math.round(recordings.reduce((t, r) => t + r.duration, 0) / 60);
  return {
    ...rest,
    id,
    daily: date,
    slot,
    title: `Daily Listening Test ${slot} · ${dailyDateLabel(date)}`,
    difficulty: `${ACCENT_LABEL[rest.accent] ?? "British English"} · written and checked by AI (not calibrated)`,
    durationMinutes: minutes + 2,
    durationLabel: `About ${minutes} minutes of audio, plus 2 minutes to review`,
    script: { ...script, id },
    sections: rest.sections.map((s) => {
      const rec = byPart.get(s.id);
      if (!rec) throw new Error(`No recording for ${s.id}`);
      return { ...s, audio: { src: rec.url, duration: rec.duration, lines: rec.lines } };
    }),
  };
}

/** Every audio URL a daily test uses, so they can be deleted with it. */
export const audioUrls = (test) => test.sections.map((s) => s.audio?.src).filter(Boolean);

/**
 * Add a daily test (replacing one with the same id) and keep only the newest
 * KEPT_TESTS. Returns the new list (newest day first, then by slot) and the
 * tests that were removed.
 */
export function addDailyTest(list, test) {
  const valid = (t) => t.id !== test.id && typeof t.daily === "string" && Number.isInteger(t.slot);
  // The oldest (earliest day, then lower slot) go first; the rest are listed newest day first, then by slot.
  const newest = [test, ...list.filter(valid)].sort((a, b) => b.daily.localeCompare(a.daily) || b.slot - a.slot).slice(0, KEPT_TESTS);
  const tests = newest.sort((a, b) => b.daily.localeCompare(a.daily) || a.slot - b.slot);
  return { tests, removed: list.filter((t) => !tests.includes(t)) };
}

/** The date of the newest daily test, or null. */
export const newestDay = (list) => list.reduce((d, t) => (t.daily && (!d || t.daily > d) ? t.daily : d), null);
