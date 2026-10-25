// Writes the examiner lines of a speaking test to JSON for generate-speaking-audio.py.
// Usage: node --import ./tests/register.mjs scripts/export-speaking-lines.mjs speaking-1 > /tmp/lines.json
import { getTest } from "@/lib/tests/test-data";
import { examinerLines } from "@/lib/tests/speaking";

const test = getTest("speaking", process.argv[2]);
if (!test) throw new Error(`Unknown speaking test ${process.argv[2]}`);
process.stdout.write(JSON.stringify({ id: test.id, lines: examinerLines(test) }, null, 2));
