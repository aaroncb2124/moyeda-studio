import { describe, expect, it } from "vitest";
import {
  RateLimiter,
  extractClientIp,
  hashIpForLog,
} from "@/lib/security/rate-limit";

describe("Sliding-window RateLimiter", () => {
  it("allows requests up to maxRequests and blocks subsequent ones within window", () => {
    const limiter = new RateLimiter({
      maxRequests: 3,
      windowMs: 60_000,
      maxKeys: 100,
    });

    const t0 = 1_000_000;
    expect(limiter.check("192.0.2.1", t0)).toEqual({
      allowed: true,
      remaining: 2,
      retryAfterSeconds: 0,
    });
    expect(limiter.check("192.0.2.1", t0 + 1000)).toEqual({
      allowed: true,
      remaining: 1,
      retryAfterSeconds: 0,
    });
    expect(limiter.check("192.0.2.1", t0 + 2000)).toEqual({
      allowed: true,
      remaining: 0,
      retryAfterSeconds: 0,
    });

    const blocked = limiter.check("192.0.2.1", t0 + 3000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBe(57);
  });

  it("resets capacity as timestamps slide past windowMs", () => {
    const limiter = new RateLimiter({
      maxRequests: 2,
      windowMs: 10_000,
      maxKeys: 100,
    });

    const t0 = 2_000_000;
    expect(limiter.check("192.0.2.2", t0).allowed).toBe(true);
    expect(limiter.check("192.0.2.2", t0 + 4_000).allowed).toBe(true);
    expect(limiter.check("192.0.2.2", t0 + 5_000).allowed).toBe(false);

    // At t0 + 10_001 the first request has expired, freeing 1 slot
    const afterSlide = limiter.check("192.0.2.2", t0 + 10_001);
    expect(afterSlide.allowed).toBe(true);
    expect(afterSlide.remaining).toBe(0);
  });

  it("enforces bounded maxKeys cap via oldest-entry eviction to prevent memory DoS", () => {
    const limiter = new RateLimiter({
      maxRequests: 5,
      windowMs: 60_000,
      maxKeys: 3,
    });

    const now = 3_000_000;
    limiter.check("ip-1", now);
    limiter.check("ip-2", now + 1);
    limiter.check("ip-3", now + 2);
    expect(limiter.size).toBe(3);

    limiter.check("ip-4", now + 3);
    limiter.check("ip-5", now + 4);
    expect(limiter.size).toBe(3);
  });

  it("extracts client IPs safely and hashes them deterministically", () => {
    const xffHeaders = new Headers({
      "x-forwarded-for": "203.0.113.45, 10.0.0.1",
    });
    expect(extractClientIp(xffHeaders)).toBe("203.0.113.45");

    const realIpHeaders = new Headers({
      "x-real-ip": "198.51.100.7",
    });
    expect(extractClientIp(realIpHeaders)).toBe("198.51.100.7");

    expect(extractClientIp(new Headers())).toBe("unknown");

    const hashA = hashIpForLog("203.0.113.45");
    const hashB = hashIpForLog("203.0.113.45");
    const hashC = hashIpForLog("203.0.113.46");

    expect(hashA).toMatch(/^[a-f0-9]{12}$/);
    expect(hashA).toBe(hashB);
    expect(hashA).not.toBe(hashC);
  });
});
