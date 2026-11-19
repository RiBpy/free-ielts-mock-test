import { Alert } from "@/components/ui/Alert";
import { NewsBulletin } from "@/components/news/NewsBulletin";
import { latestBulletin } from "@/lib/news/content";
import { longDate, minutesLabel, shortDate } from "@/lib/news/dates";

export const metadata = {
  title: "News Today",
  description: "Today's news from Bangladesh in English, read aloud as a calm ten-minute bulletin.",
  // Built from newspapers' reporting for listening practice; not for search engines.
  robots: { index: false, follow: false },
};

// Rebuilt with each deploy; the daily job commits a new bulletin, which triggers one.
export const dynamic = "force-static";

export default function NewsPage() {
  const bulletin = latestBulletin();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <p className="text-sm font-medium text-accent-700">News Today</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Bangladesh news, read aloud</h1>
      <p className="mt-3 leading-7 text-ink-soft">
        The day&apos;s main stories from Bangladesh&apos;s English-language newspapers, written as a calm bulletin and recorded every evening at about
        9 pm. It keeps playing when your screen locks, and the controls work from your lock screen and headphones.
      </p>

      {bulletin ? (
        <NewsBulletin
          bulletin={{
            date: bulletin.date,
            longDate: longDate(bulletin.date),
            shortDate: shortDate(bulletin.date),
            minutes: bulletin.audio ? minutesLabel(bulletin.audio.duration) : "",
            audio: bulletin.audio,
            stories: bulletin.stories,
            vocabulary: bulletin.vocabulary,
          }}
        />
      ) : (
        <Alert className="mt-8" title="No bulletin yet">
          Today&apos;s bulletin will appear here after this evening&apos;s update.
        </Alert>
      )}

      <section className="mt-12 rounded-lg border border-line bg-surface p-5 text-sm leading-6 text-ink-muted">
        <h2 className="font-semibold text-ink">How News Today is made</h2>
        <p className="mt-2">
          Each evening, the headlines and short summaries that The Daily Star, The Business Standard, Dhaka Tribune and Prothom Alo English publish in
          their news feeds are collected, along with headlines from other outlets through Google News. An AI chooses the main stories and rewrites them
          for listening, using only the facts in those reports, and every story links to its sources. AI can still make mistakes, so follow the links
          for the full reports.
        </p>
        <p className="mt-2">
          The voice is Kokoro, an open-source speech model, so some Bangla names may be mispronounced. Only the latest bulletin is kept.
        </p>
      </section>
    </div>
  );
}
