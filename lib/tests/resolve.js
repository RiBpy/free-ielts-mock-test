import "server-only";
import { getTest } from "./test-data";
import { openTest } from "./sealed";

export const isGeneratedId = (testId) => typeof testId === "string" && testId.startsWith("gen-");

/**
 * Find a test for an API request: a built-in test by id, or an AI-generated
 * test from the sealed token the browser sends back.
 */
export function resolveTest(module, testId, token) {
  if (isGeneratedId(testId)) return openTest(token, { module, testId });
  return getTest(module, testId);
}
