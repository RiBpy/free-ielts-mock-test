/**
 * Reads the day's news from the RSS feeds of Bangladeshi English-language
 * newspapers. Only headlines, short summaries and links are used: the
 * bulletin is written from these, and listeners follow the links to read the
 * full stories on the newspapers' own sites.
 *
 * Checked in November 2026. bdnews24, New Age, The Financial Express, UNB and
 * BSS publish no working feed; Google News fills in some of their stories.
 */

export const FEEDS = [
  { id: "daily-star-bangladesh", name: "The Daily Star", url: "https://www.thedailystar.net/news/bangladesh/rss.xml" },
  { id: "daily-star-news", name: "The Daily Star", url: "https://www.thedailystar.net/news/rss.xml" },
  { id: "tbs-top", name: "The Business Standard", url: "https://www.tbsnews.net/top-news/rss.xml" },
  { id: "tbs-latest", name: "The Business Standard", url: "https://www.tbsnews.net/rss.xml" },
  { id: "dhaka-tribune", name: "Dhaka Tribune", url: "https://www.dhakatribune.com/feed/" },
  { id: "prothom-alo", name: "Prothom Alo English", url: "https://en.prothomalo.com/feed/" },
  // Headlines from many outlets (New Age, BSS, Daily Sun, international press), no summaries.
  { id: "google-news", name: "Google News", url: "https://news.google.com/rss/search?q=Bangladesh+when:1d&hl=en-BD&gl=BD&ceid=BD:en", aggregator: true },
];

const USER_AGENT = "Mozilla/5.0 (compatible; BandscopeNewsToday/1.0; RSS reader)";
const FETCH_TIMEOUT_MS = 20000;
/** Stories older than this (at the time the bulletin is made) are left out. */
export const MAX_AGE_HOURS = 26;
const MAX_PER_FEED = 40;
const MAX_ITEMS = 160;
const MAX_SUMMARY_CHARS = 400;

const NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  ndash: "–",
  mdash: "—",
  hellip: "…",
};

export function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : match;
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? match;
  });
}

/** Plain text from an RSS field: CDATA unwrapped, entities decoded, markup removed. */
export function cleanText(raw) {
  if (!raw) return "";
  let s = String(raw).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  s = decodeEntities(s);
  s = s
    .replace(/<a\b[^>]*class="[^"]*more[^"]*"[^>]*>[\s\S]*?<\/a>/gi, " ") // "read more" links
    .replace(/<[^>]+>/g, " ");
  // Text that was escaped twice is now plain markup or entities: one more pass.
  if (/&(?:#\d+|#x[0-9a-f]+|[a-z]+);/i.test(s)) s = decodeEntities(s).replace(/<[^>]+>/g, " ");
  return s.replace(/\s+/g, " ").trim();
}

function field(block, name) {
  const m = block.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1] : "";
}

/** Items of an RSS 2.0 document: { title, link, summary, published (ms or null), outlet }. */
export function parseRss(xml) {
  const items = [];
  for (const m of String(xml).matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
    const block = m[1];
    const published = Date.parse(cleanText(field(block, "pubDate")));
    items.push({
      title: cleanText(field(block, "title")),
      link: cleanText(field(block, "link")),
      summary: cleanText(field(block, "description")),
      published: Number.isFinite(published) ? published : null,
      outlet: cleanText(field(block, "source")),
    });
  }
  return items;
}

/** Normalise one feed's items: name the outlet, drop summaries that only repeat the headline, shorten long ones. */
export function normaliseItems(feed, items) {
  return items
    .map((item) => {
      let { title, summary } = item;
      let source = feed.name;
      if (feed.aggregator) {
        // Google News titles end with " - Outlet"; the <source> element names it too.
        const outlet = item.outlet || title.match(/\s[-–—]\s([^-–—]+)$/)?.[1]?.trim() || "";
        if (outlet && title.endsWith(outlet)) title = title.slice(0, -outlet.length).replace(/\s[-–—]\s*$/, "").trim();
        source = outlet || feed.name;
        summary = "";
      }
      if (summary && simplify(summary).startsWith(simplify(title))) summary = summary.slice(title.length).replace(/^[\s.,:;|–—-]+/, "");
      summary = summary.replace(/\s*(?:read more|more)\s*[.…]*$/i, "").trim();
      if (summary.length > MAX_SUMMARY_CHARS) summary = `${summary.slice(0, MAX_SUMMARY_CHARS).replace(/\s+\S*$/, "")}…`;
      return { source, title, summary, link: item.link, published: item.published, feed: feed.id };
    })
    .filter((item) => item.title && /^https?:\/\//.test(item.link));
}

const simplify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

/** Items published within `maxAgeHours` before `now` (and not in the future). Items without a date are kept. */
export function recentItems(items, now = Date.now(), maxAgeHours = MAX_AGE_HOURS) {
  const oldest = now - maxAgeHours * 3600_000;
  return items.filter((item) => item.published === null || (item.published >= oldest && item.published <= now + 3600_000));
}

/** Remove repeats: the same link, or the same headline from the same outlet. Newspapers' own feeds win over aggregators. */
export function dedupeItems(items) {
  const seen = new Set();
  const out = [];
  const ordered = [...items].sort((a, b) => Number(a.feed === "google-news") - Number(b.feed === "google-news"));
  for (const item of ordered) {
    const keys = [item.link.replace(/[?#].*$/, "").replace(/\/$/, ""), `${simplify(item.source)}|${simplify(item.title)}`, simplify(item.title)];
    if (keys.some((k) => seen.has(k))) continue;
    keys.forEach((k) => seen.add(k));
    out.push(item);
  }
  return out;
}

async function fetchFeed(feed, fetchImpl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetchImpl(feed.url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.5" },
      signal: controller.signal,
      redirect: "follow",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parseRss(await res.text());
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetch every feed and return the day's items, newest first, with a report of
 * how each feed did. A feed that fails is skipped, not fatal.
 */
export async function fetchNewsItems({ now = Date.now(), feeds = FEEDS, fetchImpl = fetch } = {}) {
  const results = await Promise.allSettled(feeds.map((feed) => fetchFeed(feed, fetchImpl)));
  const report = [];
  let all = [];
  results.forEach((result, i) => {
    const feed = feeds[i];
    if (result.status === "rejected") {
      report.push({ feed: feed.id, name: feed.name, ok: false, error: String(result.reason?.message ?? result.reason) });
      return;
    }
    const recent = recentItems(normaliseItems(feed, result.value), now)
      .sort((a, b) => (b.published ?? 0) - (a.published ?? 0))
      .slice(0, MAX_PER_FEED);
    report.push({ feed: feed.id, name: feed.name, ok: true, total: result.value.length, recent: recent.length });
    all = all.concat(recent);
  });
  const items = dedupeItems(all)
    .sort((a, b) => (b.published ?? 0) - (a.published ?? 0))
    .slice(0, MAX_ITEMS);
  return { items, report };
}
