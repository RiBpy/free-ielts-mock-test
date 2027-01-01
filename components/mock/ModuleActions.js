"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Shuffle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { completedTestIds } from "@/lib/storage/local";

/** "Random test", preferring tests not yet taken in this browser. */
export function ModuleActions({ module, testIds }) {
  const router = useRouter();
  const [untaken, setUntaken] = useState(testIds);

  useEffect(() => {
    const done = completedTestIds(module);
    setUntaken(testIds.filter((id) => !done.has(id)));
  }, [module, testIds]);

  function randomTest() {
    const pool = untaken.length ? untaken : testIds;
    router.push(`/test/${module}/${pool[Math.floor(Math.random() * pool.length)]}`);
  }

  return (
    <Button variant="secondary" size="sm" onClick={randomTest} title={untaken.length ? "Picks a test you have not taken in this browser" : "You have taken every test listed here"}>
      <Shuffle className="size-4" aria-hidden /> {untaken.length && untaken.length < testIds.length ? "Random new test" : "Random test"}
    </Button>
  );
}
