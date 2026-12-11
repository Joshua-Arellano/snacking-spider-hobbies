type Bucket = { count: number; resetAt: number };

const MAX_KEYS = 10_000;
// shortcut: per-process memory; swap for Redis/KV when the app runs more than
// one instance.
const buckets: Map<string, Bucket> = ((
  globalThis as { __ssRateLimit?: Map<string, Bucket> }
).__ssRateLimit ??= new Map());

function sweep(now: number) {
  if (buckets.size <= MAX_KEYS) return;

  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now || buckets.size > MAX_KEYS) {
      buckets.delete(key);
    }
    if (buckets.size <= MAX_KEYS) break;
  }
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { ok: boolean; remaining: number; retryAfter: number } {
  const now = Date.now();
  sweep(now);

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfter: 0 };
  }

  existing.count += 1;
  const remaining = Math.max(0, limit - existing.count);
  return {
    ok: existing.count <= limit,
    remaining,
    retryAfter: Math.ceil((existing.resetAt - now) / 1000),
  };
}

export function getClientIp(request: Request): string {
  // Prefer headers set by the hosting proxy; x-forwarded-for is only a
  // fallback because a client can prepend its own entry.
  return (
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
