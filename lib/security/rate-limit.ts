import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export type RateLimitResult = { ok: boolean; remaining: number; retryAfter: number };
export type RateLimiter = { check(key: string): Promise<RateLimitResult> };

type Options = {
  limit: number;
  windowSec: number;
  redis?: { url: string; token: string };
  prefix?: string;
};

/**
 * Upstash (sliding window) bila kredensial tersedia; selain itu in-memory
 * per instance (cukup untuk dev, tidak akurat di serverless dengan banyak instance).
 */
export function createRateLimiter({ limit, windowSec, redis, prefix = "mr:rl" }: Options): RateLimiter {
  if (redis?.url && redis.token) {
    const ratelimit = new Ratelimit({
      redis: new Redis({ url: redis.url, token: redis.token }),
      limiter: Ratelimit.slidingWindow(limit, `${windowSec} s`),
      prefix,
      analytics: false,
    });
    return {
      async check(key) {
        const res = await ratelimit.limit(key);
        return {
          ok: res.success,
          remaining: Math.max(0, res.remaining),
          retryAfter: res.success ? 0 : Math.max(1, Math.ceil((res.reset - Date.now()) / 1000)),
        };
      },
    };
  }

  const hits = new Map<string, number[]>();
  const windowMs = windowSec * 1000;
  return {
    async check(key) {
      const now = Date.now();
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        const retryAfter = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
        return { ok: false, remaining: 0, retryAfter };
      }
      recent.push(now);
      hits.set(key, recent);
      if (hits.size > 10_000) {
        for (const [k, times] of hits) if (times.every((t) => now - t >= windowMs)) hits.delete(k);
      }
      return { ok: true, remaining: limit - recent.length, retryAfter: 0 };
    },
  };
}
