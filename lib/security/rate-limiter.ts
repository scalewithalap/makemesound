import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";

const isConfigured = 
  process.env.UPSTASH_REDIS_REST_URL && 
  process.env.UPSTASH_REDIS_REST_URL !== "https://your-instance.upstash.io" &&
  process.env.UPSTASH_REDIS_REST_TOKEN &&
  process.env.UPSTASH_REDIS_REST_TOKEN !== "AXxx...";

let redis: Redis | null = null;
let abuseLimiter: Ratelimit | null = null;
let tierLimiters: Record<TierName, Ratelimit> | null = null;

if (isConfigured) {
  try {
    redis = Redis.fromEnv();
    
    tierLimiters = {
      free: new Ratelimit({
        redis,
        analytics: true,
        prefix: "ratelimit:free",
        limiter: Ratelimit.slidingWindow(
          TIER_LIMITS.free.requestsPerMinute,
          "1 m"
        ),
      }),
      silver: new Ratelimit({
        redis,
        analytics: true,
        prefix: "ratelimit:silver",
        limiter: Ratelimit.slidingWindow(
          TIER_LIMITS.silver.requestsPerMinute,
          "1 m"
        ),
      }),
      gold: new Ratelimit({
        redis,
        analytics: true,
        prefix: "ratelimit:gold",
        limiter: Ratelimit.slidingWindow(
          TIER_LIMITS.gold.requestsPerMinute,
          "1 m"
        ),
      }),
    };

    abuseLimiter = new Ratelimit({
      redis,
      analytics: true,
      prefix: "ratelimit:abuse",
      limiter: Ratelimit.slidingWindow(50, "5 m"),
    });
  } catch (error) {
    console.error("Failed to initialize Upstash Redis rate limiters:", error);
  }
} else {
  console.warn("Upstash Redis is not configured. Rate limiting is disabled.");
}

export async function checkRateLimit(userId: string, tier: TierName) {
  if (!isConfigured || !redis || !abuseLimiter || !tierLimiters) {
    return {
      allowed: true,
      reason: null,
      remaining: 999,
      limit: 999,
      resetMs: Date.now() + 60000,
    };
  }

  try {
    // Check abuse first (hard block)
    const abuseResult = await abuseLimiter.limit(userId);
    if (!abuseResult.success) {
      return {
        allowed: false,
        reason: "abuse_detected" as const,
        remaining: 0,
        limit: 50,
        resetMs: abuseResult.reset,
      };
    }

    // Check per-tier per-minute limit
    const limiter = tierLimiters[tier];
    const result = await limiter.limit(userId);
    if (!result.success) {
      return {
        allowed: false,
        reason: "rate_limit" as const,
        remaining: result.remaining,
        limit: result.limit,
        resetMs: result.reset,
      };
    }

    return {
      allowed: true,
      reason: null,
      remaining: result.remaining,
      limit: result.limit,
      resetMs: result.reset,
    };
  } catch (error) {
    console.error("Upstash rate limit check failed, bypassing to avoid blocking user:", error);
    return {
      allowed: true,
      reason: null,
      remaining: 1,
      limit: 1,
      resetMs: Date.now() + 60000,
    };
  }
}
