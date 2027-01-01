import { SampleCard } from "@/components/samples/SampleParts";
import { SPEAKING_SAMPLES, speakingAnswers } from "@/lib/samples";

const total = SPEAKING_SAMPLES.reduce((n, s) => n + speakingAnswers(s).length, 0);

export const metadata = {
  title: "Speaking sample answers",
  description: `${total} IELTS-style Speaking questions with sample answers for Parts 1, 2 and 3, including cue cards, notes and useful phrases.`,
};

const PARTS = [
  ["Part 1", "Short questions about you. Answer in two or three sentences and add a reason or a detail."],
  ["Part 2", "A talk from a cue card. You get one minute to make notes, then speak for one to two minutes."],
  ["Part 3", "Wider questions on the same theme. Give your opinion, explain it and add an example."],
];

export default function SpeakingSamplesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Speaking sample answers</h1>
      <p className="mt-2 max-w-2xl leading-7 text-ink-soft">
        {SPEAKING_SAMPLES.length} topics with {total} questions, each with a sample answer written the way people really speak. There is nothing to
        record: read them to get ideas for what to say and how much to say.
      </p>
      <dl className="mt-8 grid gap-4 md:grid-cols-3">
        {PARTS.map(([name, text]) => (
          <div key={name} className="border-l-2 border-accent-200 pl-4">
            <dt className="font-medium">{name}</dt>
            <dd className="mt-1 text-sm leading-6 text-ink-soft">{text}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-12 text-xl font-semibold">Choose a topic</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SPEAKING_SAMPLES.map((s) => (
          <SampleCard
            key={s.id}
            href={`/speaking/${s.id}`}
            title={s.title}
            label={`${speakingAnswers(s).length} questions`}
            text={`Part 1 is about ${s.part1.map((t) => t.topic.toLowerCase()).join(" and ")}. Parts 2 and 3 are on this topic.`}
          />
        ))}
      </ul>
    </div>
  );
}
