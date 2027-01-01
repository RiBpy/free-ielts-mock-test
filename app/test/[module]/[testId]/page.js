import { notFound } from "next/navigation";
import { MODULES, getTest } from "@/lib/tests/test-data";
import { toPublicTest } from "@/lib/tests/public";
import { ListeningRunner } from "@/components/listening/ListeningRunner";

export function generateStaticParams() {
  return Object.values(MODULES).flatMap((m) => [...m.tests, ...m.unlisted].map((t) => ({ module: m.id, testId: t.id })));
}

export async function generateMetadata({ params }) {
  const { module, testId } = await params;
  const test = getTest(module, testId);
  return { title: test ? test.title : "Test not found", robots: { index: false } };
}

export default async function TestPage({ params }) {
  const { module, testId } = await params;
  const test = getTest(module, testId);
  if (!test) notFound();
  return <ListeningRunner test={toPublicTest(test)} />;
}
