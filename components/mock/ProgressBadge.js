"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { progressKey, readJSON } from "@/lib/storage/local";

/** Shows "In progress" when a saved, unsubmitted attempt exists in this browser. */
export function ProgressBadge({ module, testId }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const p = readJSON(progressKey(module, testId));
    setSaved(Boolean(p && !p.submitted));
  }, [module, testId]);
  if (!saved) return null;
  return <Badge tone="warning">In progress</Badge>;
}
