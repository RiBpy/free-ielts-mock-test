/**
 * IELTS band calculations.
 *
 * Raw-score conversion tables differ slightly between test versions, and the
 * test owners do not publish one fixed table. The tables below follow the
 * indicative conversions that are widely published for 40-question tests and
 * are used here ONLY to produce an estimate. Edit them in one place if you
 * calibrate against your own material.
 *
 * Rows are { min, band }: a raw score >= min (and below the previous row's
 * min) maps to that band. Scores below the lowest row return null, because no
 * indicative figure is published for them and we do not invent one.
 */

export const CONVERSION_TABLES = {
  listening: {
    id: "listening",
    label: "Listening (Academic and General Training)",
    maxRaw: 40,
    rows: [
      { min: 39, band: 9 },
      { min: 37, band: 8.5 },
      { min: 35, band: 8 },
      { min: 32, band: 7.5 },
      { min: 30, band: 7 },
      { min: 26, band: 6.5 },
      { min: 23, band: 6 },
      { min: 18, band: 5.5 },
      { min: 16, band: 5 },
      { min: 13, band: 4.5 },
      { min: 10, band: 4 },
    ],
  },
  "reading-academic": {
    id: "reading-academic",
    label: "Academic Reading",
    maxRaw: 40,
    rows: [
      { min: 39, band: 9 },
      { min: 37, band: 8.5 },
      { min: 35, band: 8 },
      { min: 33, band: 7.5 },
      { min: 30, band: 7 },
      { min: 27, band: 6.5 },
      { min: 23, band: 6 },
      { min: 19, band: 5.5 },
      { min: 15, band: 5 },
      { min: 13, band: 4.5 },
      { min: 10, band: 4 },
    ],
  },
  "reading-general": {
    id: "reading-general",
    label: "General Training Reading",
    maxRaw: 40,
    rows: [
      { min: 40, band: 9 },
      { min: 39, band: 8.5 },
      { min: 37, band: 8 },
      { min: 36, band: 7.5 },
      { min: 34, band: 7 },
      { min: 32, band: 6.5 },
      { min: 30, band: 6 },
      { min: 27, band: 5.5 },
      { min: 23, band: 5 },
      { min: 19, band: 4.5 },
      { min: 15, band: 4 },
    ],
  },
};

/** Convert a raw score to an estimated band using a named table. */
export function rawToBand(raw, tableId) {
  const table = CONVERSION_TABLES[tableId];
  if (!table) throw new Error(`Unknown conversion table: ${tableId}`);
  if (!Number.isFinite(raw) || raw < 0 || raw > table.maxRaw) {
    throw new Error(`Raw score ${raw} is outside 0-${table.maxRaw}`);
  }
  const row = table.rows.find((r) => raw >= r.min);
  return row ? row.band : null;
}

/**
 * Round an average to the IELTS half-band convention:
 * a fraction below .25 rounds down to the whole band, .25 to below .75
 * rounds to the half band, and .75 or above rounds up to the next band.
 */
export function roundToHalfBand(value) {
  if (!Number.isFinite(value)) return null;
  const whole = Math.floor(value);
  const fraction = value - whole;
  // Small epsilon guards against floating point error (e.g. 6.2499999).
  if (fraction < 0.25 - 1e-9) return whole;
  if (fraction < 0.75 - 1e-9) return whole + 0.5;
  return whole + 1;
}

export function mean(values) {
  if (!values.length) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/** A task band is the mean of its four whole-band criterion scores. */
export function taskBand(criterionBands) {
  if (criterionBands.length !== 4 || criterionBands.some((b) => !Number.isInteger(b))) {
    return null;
  }
  return roundToHalfBand(mean(criterionBands));
}

/**
 * Overall Writing band: Task 2 carries twice the weight of Task 1.
 * Uses the unrounded task means so rounding happens only once.
 */
export function writingOverall(task1Criteria, task2Criteria) {
  if (task1Criteria?.length !== 4 || task2Criteria?.length !== 4) return null;
  const t1 = mean(task1Criteria);
  const t2 = mean(task2Criteria);
  return roundToHalfBand((t1 + 2 * t2) / 3);
}

/** Overall Speaking band: the mean of the four criteria. */
export function speakingOverall(criteria) {
  if (criteria.length !== 4 || criteria.some((b) => !Number.isInteger(b))) return null;
  return roundToHalfBand(mean(criteria));
}

/** Overall test band across the four modules. */
export function overallBand(moduleBands) {
  if (moduleBands.length !== 4 || moduleBands.some((b) => !Number.isFinite(b))) return null;
  return roundToHalfBand(mean(moduleBands));
}

export function formatBand(band) {
  if (band === null || band === undefined) return "—";
  return Number(band).toFixed(1);
}

/** Short descriptors of the band scale, paraphrased for the home page. */
export const BAND_SCALE = [
  { band: 9, label: "Expert user", text: "Full operational command of the language: appropriate, accurate and fluent, with complete understanding." },
  { band: 8, label: "Very good user", text: "Fully operational command with only occasional unsystematic inaccuracies. Handles complex, detailed argument well." },
  { band: 7, label: "Good user", text: "Operational command, with occasional inaccuracies and misunderstandings in some situations. Handles complex language generally well." },
  { band: 6, label: "Competent user", text: "Generally effective command despite some inaccuracies and misunderstandings. Can use fairly complex language in familiar situations." },
  { band: 5, label: "Modest user", text: "Partial command. Copes with overall meaning in most situations, though likely to make many mistakes." },
  { band: 4, label: "Limited user", text: "Basic competence limited to familiar situations. Frequent problems in understanding and expression." },
  { band: 3, label: "Extremely limited user", text: "Conveys and understands only general meaning in very familiar situations. Frequent breakdowns in communication." },
  { band: 2, label: "Intermittent user", text: "Great difficulty understanding spoken and written English." },
  { band: 1, label: "Non-user", text: "No ability to use the language beyond possibly a few isolated words." },
];
