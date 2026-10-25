import { quoteAppearsIn } from "./text";

/**
 * Drop any item whose quoted excerpt cannot be found in the candidate's
 * response. Returns the kept items and how many were removed.
 */
export function keepVerified(items, source, field) {
  const kept = [];
  let removed = 0;
  for (const item of items ?? []) {
    const text = typeof source === "function" ? source(item) : source;
    if (text && quoteAppearsIn(text, item[field])) kept.push(item);
    else removed += 1;
  }
  return { kept, removed };
}
