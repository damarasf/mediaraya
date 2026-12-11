import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRateLimiter } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/security/client-ip";

describe("memory rate limiter", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("allows up to the limit then rejects with retryAfter", async () => {
    const limiter = createRateLimiter({ limit: 3, windowSec: 60 });
    for (let i = 0; i < 3; i++) expect((await limiter.check("1.1.1.1")).ok).toBe(true);
    const blocked = await limiter.check("1.1.1.1");
    expect(blocked.ok).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfter).toBeGreaterThanOrEqual(1);
    expect(blocked.retryAfter).toBeLessThanOrEqual(60);
  });

  it("allows again after the window passes", async () => {
    const limiter = createRateLimiter({ limit: 1, windowSec: 10 });
    expect((await limiter.check("a")).ok).toBe(true);
    expect((await limiter.check("a")).ok).toBe(false);
    vi.advanceTimersByTime(10_001);
    expect((await limiter.check("a")).ok).toBe(true);
  });

  it("tracks keys independently", async () => {
    const limiter = createRateLimiter({ limit: 1, windowSec: 60 });
    expect((await limiter.check("a")).ok).toBe(true);
    expect((await limiter.check("b")).ok).toBe(true);
  });
});

describe("getClientIp", () => {
  it("uses the first x-forwarded-for entry", () => {
    expect(getClientIp(new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" }))).toBe("203.0.113.5");
  });
  it("falls back to x-real-ip then unknown", () => {
    expect(getClientIp(new Headers({ "x-real-ip": "198.51.100.7" }))).toBe("198.51.100.7");
    expect(getClientIp(new Headers())).toBe("unknown");
  });
});
