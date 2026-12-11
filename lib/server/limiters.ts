import { createRateLimiter, type RateLimiter } from "@/lib/security/rate-limit";
import type { ServerEnv } from "@/lib/env";

const cache = new Map<string, RateLimiter>();

/** Satu limiter per nama per instance, agar hitungan in-memory bertahan antar permintaan. */
export function getLimiter(name: string, env: ServerEnv, limit = env.rateLimitMax): RateLimiter {
  const key = `${name}:${limit}:${env.rateLimitWindow}:${env.upstash ? "redis" : "mem"}`;
  let limiter = cache.get(key);
  if (!limiter) {
    limiter = createRateLimiter({ limit, windowSec: env.rateLimitWindow, redis: env.upstash, prefix: `mr:${name}` });
    cache.set(key, limiter);
  }
  return limiter;
}
