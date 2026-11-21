import { test } from "node:test";
import assert from "node:assert/strict";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { FEEDS, cleanText, dedupeItems, fetchNewsItems, normaliseItems, parseRss, recentItems } from "@/lib/news/feeds";
import { BulletinSchema, MAX_WORDS, WORDS_PER_MINUTE, assembleBulletin, bulletinPrompt, cleanHeadline, writeBulletin } from "@/lib/news/bulletin";
import { datesToPrune } from "@/lib/news/content";
import { dhakaDate, isNewsDate, longDate, spokenDate } from "@/lib/news/dates";
import { speechPieces } from "../scripts/lib/speech-text.mjs";

const feed = (id) => FEEDS.find((f) => f.id === id);

/* ---------- Feeds ---------- */

const DAILY_STAR = `<rss><channel>
<item>   <title><a href="/news/x" hreflang="en">Beyond the streets: Helping children</a></title>
  <link>https://www.thedailystar.net/news/bangladesh/x-1</link>
  <description>Tk 420cr govt project aims to reunite 6,600 children</description>
  <pubDate>Thu, 19 Nov 26 20:21:15 +0600 </pubDate>
  <source url="https://www.thedailystar.net/rss.xml">The Daily Star - Journalism without fear or favour</source>
</item></channel></rss>`;

const DHAKA_TRIBUNE = `<rss><channel><item>
  <title><![CDATA[74 vehicles torched, crude bomb blasts reported]]></title>
  <link>https://www.dhakatribune.com/bangladesh/425192/74-vehicles</link>
  <pubDate>Thu, 19 Nov 2026 20:42:20 +0600</pubDate>
  <description><![CDATA[ <p><img src="x.png" /> Police filed 38 cases &amp; arrested 63 people <a class="more_link" href="https://x">Read more</a></p> ]]></description>
  <media:description type="html">ignored</media:description>
</item></channel></rss>`;

// Dhaka Tribune headlines through Google News (the fallback when its own feed refuses GitHub).
const GOOGLE_NEWS_DT = `<rss><channel><item>
  <title>Myanmar says international court&#8217;s genocide ruling &#8216;not fair&#8217; - Dhaka Tribune</title>
  <link>https://news.google.com/rss/articles/abc?oc=5</link>
  <pubDate>Thu, 19 Nov 2026 13:59:00 GMT</pubDate>
  <description>&lt;a href="https://news.google.com/rss/articles/abc"&gt;Myanmar says&lt;/a&gt;&amp;nbsp;&lt;font color="#6f6f6f"&gt;Dhaka Tribune&lt;/font&gt;</description>
  <source url="https://www.dhakatribune.com">Dhaka Tribune</source>
</item></channel></rss>`;

test("only the four newspapers are read", () => {
  assert.deepEqual([...new Set(FEEDS.map((f) => f.name))], ["The Daily Star", "The Business Standard", "Dhaka Tribune", "Prothom Alo English"]);
});

test("RSS items are parsed from each newspaper's format", () => {
  const [ds] = normaliseItems(feed("daily-star-bangladesh"), parseRss(DAILY_STAR));
  assert.equal(ds.title, "Beyond the streets: Helping children");
  assert.equal(ds.summary, "Tk 420cr govt project aims to reunite 6,600 children");
  assert.equal(ds.source, "The Daily Star");
  // Two-digit year with a +0600 offset.
  assert.equal(new Date(ds.published).toISOString(), "2026-11-19T14:21:15.000Z");

  const [dt] = normaliseItems(feed("dhaka-tribune"), parseRss(DHAKA_TRIBUNE));
  assert.equal(dt.title, "74 vehicles torched, crude bomb blasts reported");
  assert.equal(dt.summary, "Police filed 38 cases & arrested 63 people");

  const [gn] = normaliseItems(feed("dhaka-tribune"), parseRss(GOOGLE_NEWS_DT), { viaGoogle: true });
  assert.equal(gn.title, "Myanmar says international court’s genocide ruling ‘not fair’");
  assert.equal(gn.source, "Dhaka Tribune");
  assert.equal(gn.summary, "");
});

test("cleanText decodes entities and strips markup", () => {
  assert.equal(cleanText("<![CDATA[ <b>Rain</b> &amp; wind&#8230; ]]>"), "Rain & wind…");
  assert.equal(cleanText("&lt;p&gt;Escaped &amp;amp; twice&lt;/p&gt;"), "Escaped & twice");
  assert.equal(cleanText(""), "");
});

test("summaries that repeat the headline are trimmed", () => {
  const [item] = normaliseItems(feed("tbs-top"), [
    { title: "PM opens bridge", link: "https://www.tbsnews.net/a", summary: "PM opens bridge. The new bridge links two districts.", published: null, outlet: "" },
  ]);
  assert.equal(item.summary, "The new bridge links two districts.");
});

test("only recent items are kept, and of repeated stories the copy with a summary is kept", () => {
  const now = Date.parse("2026-11-19T15:00:00Z");
  const items = [
    { title: "Old", link: "https://a/1", published: Date.parse("2026-11-17T10:00:00Z"), source: "A", feed: "x" },
    { title: "Fresh", link: "https://a/2", published: Date.parse("2026-11-19T10:00:00Z"), source: "A", feed: "x" },
    { title: "Undated", link: "https://a/3", published: null, source: "A", feed: "x" },
  ];
  assert.deepEqual(
    recentItems(items, now).map((i) => i.title),
    ["Fresh", "Undated"],
  );

  const deduped = dedupeItems([
    { title: "Train services suspended", link: "https://news.google.com/1", source: "Dhaka Tribune", summary: "", feed: "dhaka-tribune" },
    { title: "Train services suspended", link: "https://www.tbsnews.net/t?utm=1", source: "The Business Standard", summary: "Four services stop.", feed: "tbs-top" },
    { title: "Train services suspended!", link: "https://www.tbsnews.net/t", source: "The Business Standard", summary: "", feed: "tbs-top" },
  ]);
  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].summary, "Four services stop.");
});

test("Dhaka Tribune falls back to Google News when its own feed refuses us", async () => {
  const fetchImpl = async (url) =>
    url.includes("dhakatribune.com/feed") ? new Response("blocked", { status: 403 }) : new Response(GOOGLE_NEWS_DT, { status: 200 });
  const { items, report } = await fetchNewsItems({ now: Date.parse("2026-11-19T15:00:00Z"), feeds: [feed("dhaka-tribune")], fetchImpl });
  assert.equal(items.length, 1);
  assert.equal(items[0].source, "Dhaka Tribune");
  assert.ok(report[0].ok);
  assert.match(report[0].via, /Google News.*403/);
});

test("a failing feed is reported but does not stop the others", async () => {
  const fetchImpl = async (url) => {
    if (url.includes("dailystar")) return new Response("nope", { status: 403 });
    return new Response(DHAKA_TRIBUNE, { status: 200 });
  };
  const { items, report } = await fetchNewsItems({
    now: Date.parse("2026-11-19T15:00:00Z"),
    feeds: [feed("daily-star-bangladesh"), feed("dhaka-tribune")],
    fetchImpl,
  });
  assert.equal(items.length, 1);
  assert.deepEqual(
    report.map((r) => r.ok),
    [false, true],
  );
  assert.match(report[0].error, /403/);
});

/* ---------- Bulletin ---------- */

const ITEMS = Array.from({ length: 10 }, (_, i) => ({
  source: i % 2 ? "Dhaka Tribune" : "The Daily Star",
  title: `Headline ${i + 1}`,
  summary: i === 3 ? "" : `Summary ${i + 1}`,
  link: `https://example.com/${i + 1}`,
  published: null,
  feed: "x",
}));

const storyText = (n) => `Story number ${n} says that ${"the river rose again and officials urged calm ".repeat(12)}across the district.`;

function rawBulletin(overrides = {}) {
  return {
    stories: Array.from({ length: 8 }, (_, i) => ({ section: "National", headline: `Story ${i + 1}.`, text: storyText(i + 1), sources: [i + 1] })),
    vocabulary: [
      { word: "urged", meaning: "strongly asked", example: "Story number 1 says that the river rose again and officials urged calm" },
      { word: "rose", meaning: "went up", example: "A sentence that is not in the stories at all." },
      { word: "spaceship", meaning: "not in the text", example: "None" },
    ],
    ...overrides,
  };
}

test("the bulletin schema converts to a JSON Schema for providers", () => {
  const format = zodOutputFormat(BulletinSchema);
  assert.equal(format.schema.type, "object");
  assert.ok(format.schema.properties.stories);
});

test("assembleBulletin links stories to their items and checks vocabulary", () => {
  const b = assembleBulletin(rawBulletin(), ITEMS);
  assert.equal(b.stories.length, 8);
  assert.equal(b.stories[0].id, "s1");
  assert.equal(b.stories[0].headline, "Story 1");
  assert.deepEqual(b.stories[0].sources, [{ name: "The Daily Star", title: "Headline 1", url: "https://example.com/1" }]);
  assert.deepEqual(
    b.vocabulary.map((v) => v.word),
    ["urged", "rose"],
  );
  // "rose" had a made-up example, so a real sentence from the stories replaces it.
  assert.ok(b.stories.map((s) => s.text).join(" ").includes(b.vocabulary[1].example));
});

test("stories without a valid source are dropped, and too few stories is an error", () => {
  const raw = rawBulletin();
  raw.stories[0].sources = [99];
  raw.stories[1].sources = [];
  raw.stories[2].sources = [2, 2, 0];
  const b = assembleBulletin(raw, ITEMS);
  assert.equal(b.stories.length, 6);
  assert.deepEqual(
    b.stories[0].sources.map((s) => s.url),
    ["https://example.com/2"],
  );

  raw.stories = raw.stories.slice(0, 5);
  assert.throws(() => assembleBulletin(raw, ITEMS), /usable stories/);
});

test("a bulletin that would run over 20 minutes loses its last, least important stories", () => {
  assert.ok((MAX_WORDS + 60) / WORDS_PER_MINUTE <= 20);
  // Each sample story is 104 words: six fit within 700, a seventh would not.
  const b = assembleBulletin(rawBulletin(), ITEMS, { maxWords: 700 });
  assert.equal(b.stories.length, 6);
  assert.equal(b.stories.at(-1).headline, "Story 6");
  assert.ok(b.words <= 700);
});

test("headlines lose spoken lead-ins", () => {
  assert.equal(cleanHeadline("Turning to the economy, World Bank highlights growth"), "World Bank highlights growth");
  assert.equal(cleanHeadline("In sport, South Africa defeat Bangladesh."), "South Africa defeat Bangladesh");
  assert.equal(cleanHeadline("In Dhaka, rain floods streets"), "Rain floods streets");
  assert.equal(cleanHeadline("Inflation eases to 8 per cent"), "Inflation eases to 8 per cent");
  assert.equal(cleanHeadline("India, China envoys meet minister"), "India, China envoys meet minister");
});

test("URLs and markup are removed from spoken text", () => {
  const raw = rawBulletin();
  raw.stories[0].text = `${storyText(1)} See https://example.com/x for **more**.`;
  const b = assembleBulletin(raw, ITEMS);
  assert.ok(!b.stories[0].text.includes("http"));
  assert.ok(!b.stories[0].text.includes("*"));
});

test("writeBulletin adds the greeting and sign-off and retries bad output once", async () => {
  let calls = 0;
  const provider = {
    async generateStructured({ prompt }) {
      calls++;
      assert.match(prompt, /\[4\] Dhaka Tribune — Headline 4\n/);
      assert.match(prompt, /\[1\] The Daily Star — Headline 1 \| Summary 1/);
      return calls === 1 ? rawBulletin({ stories: [] }) : rawBulletin();
    },
  };
  const b = await writeBulletin(provider, ITEMS, { date: "2026-11-19" });
  assert.equal(calls, 2);
  assert.match(b.intro, /Thursday, the 19th of November/);
  assert.match(b.outro, /good night/);
});

test("the prompt names every item with its id", () => {
  const prompt = bulletinPrompt(ITEMS, "2026-11-19");
  assert.match(prompt, /\[10\] Dhaka Tribune — Headline 10 \| Summary 10/);
  assert.match(prompt, /Use only facts stated in the items/);
});

/* ---------- Dates, storage and speech ---------- */

test("bulletins are dated in Bangladesh time", () => {
  assert.equal(dhakaDate(new Date("2026-11-19T17:59:00Z")), "2026-11-19");
  assert.equal(dhakaDate(new Date("2026-11-19T18:01:00Z")), "2026-11-20");
  assert.equal(spokenDate("2026-11-01"), "Sunday, the 1st of November");
  assert.equal(spokenDate("2026-11-12"), "Thursday, the 12th of November");
  assert.equal(spokenDate("2026-11-22"), "Sunday, the 22nd of November");
  assert.match(longDate("2026-11-19"), /Thursday,? 19 November 2026/);
  assert.ok(isNewsDate("2026-11-19"));
  assert.ok(!isNewsDate("../secrets"));
});

test("only the latest bulletin is kept", () => {
  assert.deepEqual(datesToPrune(["2026-11-18", "2026-11-19", "2026-11-17"]), ["2026-11-18", "2026-11-17"]);
  assert.deepEqual(datesToPrune(["2026-11-19"]), []);
});

test("long text is split into pieces the voice model can read", () => {
  assert.deepEqual(speechPieces("Short line."), ["Short line."]);
  const long = `${"First sentence is here. ".repeat(10)}74 vehicles were torched.`;
  const pieces = speechPieces(long);
  assert.equal(pieces.length, 11);
  assert.equal(pieces.at(-1), "74 vehicles were torched.");
  const run = `${"a clause that goes on, ".repeat(40)}end.`;
  assert.ok(speechPieces(run).every((p) => p.length <= 350));
});
