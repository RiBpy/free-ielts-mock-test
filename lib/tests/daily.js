/**
 * Daily tests: one AI-written Listening test is added every day by
 * scripts/daily-tests.mjs (run by .github/workflows/daily-tests.yml) and
 * committed to lib/tests/data/daily-listening.json, newest first. Only the
 * newest DAILY_KEEP are kept, so the list stays short and fresh.
 *
 * Unlike a test from the "New AI test" button, a daily test is stored on the
 * server like the ready-made ones: it has a normal id, no sealed token, and
 * its answers are stripped by toPublicTest before reaching the browser.
 */

export const DAILY_KEEP = 3;

export const dailyTestId = (module, date) => `daily-${module}-${date}`;

/** "1 December 2026" */
export function dailyDateLabel(date) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Turn a freshly generated test into the day's test. */
export function asDailyTest(test, date) {
  const id = dailyTestId(test.module, date);
  const { generated, ...rest } = test;
  const name = test.module.charAt(0).toUpperCase() + test.module.slice(1);
  return {
    ...rest,
    id,
    daily: date,
    title: `Daily ${name} Test · ${dailyDateLabel(date)}`,
    difficulty: "AI-written daily test (not calibrated)",
    ...(rest.script && { script: { ...rest.script, id } }),
  };
}

/**
 * Add a daily test to the saved list (replacing one for the same day), newest
 * first, and keep only the newest `keep`. Returns the new list and the ids removed.
 */
export function addDailyTest(list, test, keep = DAILY_KEEP) {
  const all = [test, ...list.filter((t) => t.id !== test.id)].sort((a, b) => String(b.daily).localeCompare(String(a.daily)));
  const tests = all.slice(0, keep);
  return { tests, removed: all.slice(keep).map((t) => t.id) };
}
