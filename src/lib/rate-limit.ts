import type { NextRequest } from "next/server";

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

/**
 * Fixed-window in-memory rate limiter. Suitable for a single Node process
 * (the supported deployment).
 *
 * Client IP trust: the app must sit behind a reverse proxy (Caddy/nginx) bound
 * to the public interface, with the app port reachable only from the proxy.
 * The proxy appends the real client address to X-Forwarded-For, so the RIGHTMOST
 * entry is the trustworthy one. The leftmost entry is client-supplied and must
 * never be used, otherwise a client can rotate it to bypass rate limits.
 */
export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded.split(",").map((p) => p.trim()).filter(Boolean);
    const last = parts[parts.length - 1];
    if (last) return last;
  }
  // X-Real-IP is only trustworthy when the proxy sets it; it is a fallback only.
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Returns null when the request is allowed, or the number of seconds to wait.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): number | null {
  const now = Date.now();

  if (buckets.size > 10_000) {
    for (const [k, b] of buckets) {
      if (b.resetAt <= now) buckets.delete(k);
    }
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (bucket.count >= limit) {
    return Math.ceil((bucket.resetAt - now) / 1000);
  }

  bucket.count += 1;
  return null;
}

export function clearRateLimit(key: string): void {
  buckets.delete(key);
}
