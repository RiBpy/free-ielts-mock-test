import "server-only";
import { generateWritingTest } from "./writing";

/**
 * Tests written on demand by the "New AI test" button. Listening is not here:
 * daily Listening tests are written, checked and recorded ahead of time by
 * scripts/daily-tests.mjs, which calls ./listening directly.
 */
export const GENERATORS = {
  writing: generateWritingTest,
};
