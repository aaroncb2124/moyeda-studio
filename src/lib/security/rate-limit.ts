import { createHash } from "crypto";

export interface RateLimiterOptions {
  maxRequests: number;
  windowMs: number;
  maxKeys?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export class RateLimiter {
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly maxKeys: number;
  private readonly store = new Map<string, number[]>();

  constructor(options: RateLimiterOptions) {
    if (!Number.isInteger(options.maxRequests) || options.maxRequests <= 0) {
      throw new Error("maxRequests must be a positive integer");
    }
    if (!Number.isFinite(options.windowMs) || options.windowMs <= 0) {
      throw new Error("windowMs must be positive");
    }
    const maxKeys = options.maxKeys ?? 1000;
    if (!Number.isInteger(maxKeys) || maxKeys <= 0) {
      throw new Error("maxKeys must be a positive integer");
    }

    this.maxRequests = options.maxRequests;
    this.windowMs = options.windowMs;
    this.maxKeys = maxKeys;
  }

  public get size(): number {
    return this.store.size;
  }

  public reset(key?: string): void {
    if (key === undefined) {
      this.store.clear();
      return;
    }
    this.store.delete(key);
  }

  private pruneExpiredKeys(now: number): void {
    const cutoff = now - this.windowMs;
    for (const [k, timestamps] of this.store.entries()) {
      const active = timestamps.filter((t) => t > cutoff);
      if (active.length === 0) {
        this.store.delete(k);
      } else if (active.length !== timestamps.length) {
        this.store.set(k, active);
      }
    }
  }

  private evictOldestIfFull(now: number): void {
    if (this.store.size < this.maxKeys) {
      return;
    }

    this.pruneExpiredKeys(now);

    while (this.store.size >= this.maxKeys) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey === undefined) {
        break;
      }
      this.store.delete(oldestKey);
    }
  }

  public check(key: string, now: number = Date.now()): RateLimitResult {
    const normalizedKey = key || "unknown";
    const cutoff = now - this.windowMs;

    const existing = this.store.get(normalizedKey);
    const active = existing ? existing.filter((t) => t > cutoff) : [];

    if (active.length >= this.maxRequests) {
      const oldestTimestamp = active[0] ?? now;
      const retryAfterMs = Math.max(1000, oldestTimestamp + this.windowMs - now);
      const retryAfterSeconds = Math.max(1, Math.ceil(retryAfterMs / 1000));

      // Refresh key position in Map
      this.store.delete(normalizedKey);
      this.store.set(normalizedKey, active);

      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
      };
    }

    if (!this.store.has(normalizedKey)) {
      this.evictOldestIfFull(now);
    } else {
      // Refresh key order on update
      this.store.delete(normalizedKey);
    }

    active.push(now);
    this.store.set(normalizedKey, active);

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - active.length),
      retryAfterSeconds: 0,
    };
  }
}

export const contactRateLimiter = new RateLimiter({
  maxRequests: 5,
  windowMs: 15 * 60 * 1000,
  maxKeys: 2000,
});

export function extractClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstHop = forwardedFor.split(",")[0]?.trim();
    if (firstHop && /^[a-zA-Z0-9.:%-]{1,64}$/.test(firstHop)) {
      return firstHop;
    }
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp && /^[a-zA-Z0-9.:%-]{1,64}$/.test(realIp)) {
    return realIp;
  }

  return "unknown";
}

export function hashIpForLog(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 12);
}
