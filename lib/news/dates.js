/** Dates for News Today. Bulletins are dated by the calendar day in Bangladesh. */

export const NEWS_TIME_ZONE = "Asia/Dhaka";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const isNewsDate = (value) => typeof value === "string" && DATE_RE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));

/** Today's date in Bangladesh as YYYY-MM-DD. */
export function dhakaDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: NEWS_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

const noon = (date) => new Date(`${date}T12:00:00Z`);

/** "Thursday 19 November 2026" */
export function longDate(date) {
  return noon(date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** "Thu 19 Nov" */
export function shortDate(date) {
  return noon(date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

function ordinal(n) {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  const suffix = teen ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th";
  return `${n}${suffix}`;
}

/** "Thursday, the 19th of November", the way a newsreader says it. */
export function spokenDate(date) {
  const d = noon(date);
  const weekday = d.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
  const month = d.toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
  return `${weekday}, the ${ordinal(d.getUTCDate())} of ${month}`;
}

/** "11 min" from seconds. */
export function minutesLabel(seconds) {
  return `${Math.max(1, Math.round(seconds / 60))} min`;
}
