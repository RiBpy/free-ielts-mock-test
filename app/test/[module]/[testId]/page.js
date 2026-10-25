import { notFound } from "next/navigation";
import { MODULES, getTest } from "@/lib/tests/test-data";
import { toPublicTest } from "@/lib/tests/public";
import { ListeningRunner } from "@/components/listening/ListeningRunner";
import { ReadingRunner } from "@/components/reading/ReadingRunner";
import { WritingRunner } from "@/components/writing/WritingRunner";
import { SpeakingRunner } from "@/components/speaking/SpeakingRunner";

const RUNNERS = {
  listening: ListeningRunner,
  reading: ReadingRunner,
  writing: WritingRunner,
  speaking: SpeakingRunner,
};

export function generateStaticParams() {
  return Object.values(MODULES).flatMap((m) => m.tests.map((t) => ({ module: m.id, testId: t.id })));
}

export async function generateMetadata({ params }) {
  const { module, testId } = await params;
  const test = getTest(module, testId);
  return { title: test ? test.title : "Test not found", robots: { index: false } };
}

export default async function TestPage({ params }) {
  const { module, testId } = await params;
  const test = getTest(module, testId);
  const Runner = RUNNERS[module];
  if (!test || !Runner) notFound();
  return <Runner test={toPublicTest(test)} />;
}
