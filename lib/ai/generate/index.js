import "server-only";
import { generateListeningTest } from "./listening";
import { generateReadingTest } from "./reading";
import { generateWritingTest } from "./writing";
import { generateSpeakingTest } from "./speaking";

export const GENERATORS = {
  listening: generateListeningTest,
  reading: generateReadingTest,
  writing: generateWritingTest,
  speaking: generateSpeakingTest,
};
