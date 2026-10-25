"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { completedTestIds, progressKey, readJSON } from "@/lib/storage/local";

/** "In progress" when a saved, unsubmitted attempt exists in this browser; "Completed" when a report exists. */
export function ProgressBadge({ module, testId }) {
  const [state, setState] = useState(null);
  useEffect(() => {
    const p = readJSON(progressKey(module, testId));
    if (p && !p.submitted) setState("progress");
    else if (completedTestIds(module).has(testId)) setState("done");
    else setState(null);
  }, [module, testId]);
  if (state === "progress") return <Badge tone="warning">In progress</Badge>;
  if (state === "done") return <Badge tone="success">Completed</Badge>;
  return null;
}
