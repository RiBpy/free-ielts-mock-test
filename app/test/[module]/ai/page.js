import { notFound } from "next/navigation";
import { MODULES } from "@/lib/tests/test-data";
import { GENERATORS } from "@/lib/ai/generate";
import { GeneratedTest } from "@/components/test/GeneratedTest";

export async function generateMetadata({ params }) {
  const { module } = await params;
  return { title: MODULES[module] ? `New ${MODULES[module].name} test` : "Test not found", robots: { index: false } };
}

export default async function GeneratedTestPage({ params }) {
  const { module } = await params;
  const m = MODULES[module];
  // Only Writing is written on demand; Listening has two new tests every day instead.
  if (!m || !GENERATORS[module]) notFound();
  return <GeneratedTest module={m.id} moduleName={m.name} />;
}
