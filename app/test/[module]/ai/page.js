import { notFound } from "next/navigation";
import { MODULES } from "@/lib/tests/test-data";
import { GeneratedTest } from "@/components/test/GeneratedTest";

export async function generateMetadata({ params }) {
  const { module } = await params;
  return { title: MODULES[module] ? `New ${MODULES[module].name} test` : "Test not found", robots: { index: false } };
}

export default async function GeneratedTestPage({ params }) {
  const { module } = await params;
  const m = MODULES[module];
  if (!m) notFound();
  return <GeneratedTest module={m.id} moduleName={m.name} />;
}
