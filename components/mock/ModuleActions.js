"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Shuffle, Sparkles } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useServiceStatus } from "@/lib/hooks/useServiceStatus";
import { completedTestIds } from "@/lib/storage/local";

/** "Random test" (preferring tests not yet taken in this browser) and, where offered, "New AI test" for one module. */
export function ModuleActions({ module, testIds, aiTests = false }) {
  const router = useRouter();
  const status = useServiceStatus();
  const [untaken, setUntaken] = useState(testIds);

  useEffect(() => {
    const done = completedTestIds(module);
    setUntaken(testIds.filter((id) => !done.has(id)));
  }, [module, testIds]);

  function randomTest() {
    const pool = untaken.length ? untaken : testIds;
    router.push(`/test/${module}/${pool[Math.floor(Math.random() * pool.length)]}`);
  }

  const aiUnavailable = status && !status.evaluation?.available;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" size="sm" onClick={randomTest} title={untaken.length ? "Picks a test you have not taken in this browser" : "You have taken every ready-made test"}>
        <Shuffle className="size-4" aria-hidden /> {untaken.length && untaken.length < testIds.length ? "Random new test" : "Random test"}
      </Button>
      {!aiTests ? null : aiUnavailable ? (
        <Button size="sm" disabled title="AI is not configured on this site">
          <Sparkles className="size-4" aria-hidden /> New AI test
        </Button>
      ) : (
        <ButtonLink size="sm" href={`/test/${module}/ai`}>
          <Sparkles className="size-4" aria-hidden /> New AI test
        </ButtonLink>
      )}
    </div>
  );
}
