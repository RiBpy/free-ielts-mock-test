import "server-only";

/**
 * Best-effort, in-memory fixed-window limiter keyed by client IP.
 * On serverless platforms each instance has its own memory, so this only
 * slows down abuse. Use a shared store (e.g. Redis) for a hard limit.
 */
const buckets = new Map();

export function clientKey(request) {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0].trim() : request.headers.get("x-real-ip")) || "unknown";
}

export function checkRateLimit(scope, key, limitPerHour) {
  const now = Date.now();
  const id = `${scope}:${key}`;
  const bucket = buckets.get(id);
  if (!bucket || now - bucket.start > 3600_000) {
    buckets.set(id, { start: now, count: 1 });
    return { ok: true };
  }
  if (bucket.count >= limitPerHour) {
    return { ok: false, retryAfterSeconds: Math.ceil((bucket.start + 3600_000 - now) / 1000) };
  }
  bucket.count += 1;
  if (buckets.size > 10000) {
    for (const [k, b] of buckets) if (now - b.start > 3600_000) buckets.delete(k);
  }
  return { ok: true };
}
