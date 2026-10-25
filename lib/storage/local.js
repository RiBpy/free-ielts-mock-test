/**
 * Thin wrapper around localStorage. Everything this site stores lives in the
 * user's own browser under one prefix, so it can be listed and cleared.
 */
const PREFIX = "bandscope:";

function storage() {
  try {
    if (typeof window === "undefined") return null;
    const s = window.localStorage;
    const probe = `${PREFIX}__probe`;
    s.setItem(probe, "1");
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

export function isStorageAvailable() {
  return storage() !== null;
}

export function readJSON(key, fallback = null) {
  const s = storage();
  if (!s) return fallback;
  try {
    const raw = s.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** Returns false if the value could not be saved (storage disabled or full). */
export function writeJSON(key, value) {
  const s = storage();
  if (!s) return false;
  try {
    s.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key) {
  storage()?.removeItem(PREFIX + key);
}

export function clearAllLocalData() {
  const s = storage();
  if (!s) return 0;
  const keys = [];
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k?.startsWith(PREFIX)) keys.push(k);
  }
  keys.forEach((k) => s.removeItem(k));
  return keys.length;
}

/* ---------- Test progress ---------- */

export const progressKey = (module, testId) => `progress:${module}:${testId}`;

/* ---------- AI-generated tests ---------- */

// The latest generated test for each module (public test plus sealed token), so it survives a reload.
const generatedKey = (module) => `generated:${module}`;

export const saveGenerated = (test) => writeJSON(generatedKey(test.module), { test, createdAt: Date.now() });
export const loadGenerated = (module) => readJSON(generatedKey(module), null);

/** Forget a generated test once it has been submitted (or discarded). */
export function clearGenerated(module, testId) {
  const saved = loadGenerated(module);
  if (saved && (!testId || saved.test?.id === testId)) removeKey(generatedKey(module));
}

/** Ids of every test with a saved report, for choosing a test not yet taken. */
export function completedTestIds(module) {
  return new Set(listReports().filter((r) => r.module === module).map((r) => r.testId));
}

/* ---------- Reports ---------- */

const INDEX_KEY = "reports:index";

export function newReportId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `r-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function saveReport(report) {
  const ok = writeJSON(`report:${report.id}`, report);
  if (!ok) return false;
  const index = readJSON(INDEX_KEY, []).filter((r) => r.id !== report.id);
  index.unshift({
    id: report.id,
    module: report.module,
    testId: report.testId,
    title: report.title,
    createdAt: report.createdAt,
    band: report.band ?? null,
  });
  writeJSON(INDEX_KEY, index.slice(0, 50));
  return true;
}

export function loadReport(id) {
  return readJSON(`report:${id}`, null);
}

export function listReports() {
  return readJSON(INDEX_KEY, []);
}

export function deleteReport(id) {
  removeKey(`report:${id}`);
  writeJSON(
    INDEX_KEY,
    readJSON(INDEX_KEY, []).filter((r) => r.id !== id),
  );
}
