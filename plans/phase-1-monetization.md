# Phase 1: Monetization Guardrails & Usage Awareness

Implement the foundational revenue protection and conversion optimization layer. This phase adds character limits per tier, a real-time usage dashboard, a beautiful upgrade modal when users hit limits, and Upstash Redis-backed per-minute rate limiting with abuse protection.

> [!IMPORTANT]
> **This is Phase 1 of 4.** See also:
> - [Phase 2: Engagement & Stickiness](file:///C:/Users/alapp/.gemini/antigravity-ide/brain/09e124c0-a46d-46ac-b777-a596530533e3/plans/phase-2-engagement.md)
> - [Phase 3: Growth & Virality](file:///C:/Users/alapp/.gemini/antigravity-ide/brain/09e124c0-a46d-46ac-b777-a596530533e3/plans/phase-3-growth.md)
> - [Phase 4: Intelligence & Admin](file:///C:/Users/alapp/.gemini/antigravity-ide/brain/09e124c0-a46d-46ac-b777-a596530533e3/plans/phase-4-intelligence.md)

---

## User Review Required

> [!IMPORTANT]
> **Upstash Redis setup required.** You'll need to create a free Upstash Redis database at [console.upstash.com](https://console.upstash.com) and add 2 environment variables to `.env.local`:
> ```
> UPSTASH_REDIS_REST_URL=https://your-instance.upstash.io
> UPSTASH_REDIS_REST_TOKEN=AXxx...
> ```
> Upstash has a generous free tier (10,000 commands/day) which is more than enough for rate limiting.

> [!IMPORTANT]
> **The upgrade modal intercepts both limit types.** When a user hits their daily translation limit, character limit, OR per-minute rate limit, the same beautiful upgrade modal appears with context-specific messaging. This replaces the current plain-text 429 error response.

---

## Proposed Changes

### Dependencies

#### [MODIFY] [package.json](file:///e:/Business%20Files/Developments/Projects/makemesound/package.json)
- Add `@upstash/ratelimit` — Serverless rate limiting with sliding window algorithm
- Add `@upstash/redis` — HTTP-based Redis client for serverless environments (required by ratelimit)

```bash
npm install @upstash/ratelimit @upstash/redis
```

#### [MODIFY] [.env.local](file:///e:/Business%20Files/Developments/Projects/makemesound/.env.local)
Add Upstash Redis credentials:
```
# Upstash Redis (Rate Limiting)
UPSTASH_REDIS_REST_URL=https://your-instance.upstash.io
UPSTASH_REDIS_REST_TOKEN=AXxx...
```

---

### Backend — Centralized Tier Config & Rate Limiting

#### [NEW] [lib/tier-limits.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/lib/tier-limits.ts)

A centralized, single-source-of-truth configuration file defining all tier constraints. Imported by the translate API route, the workspace UI, the pricing page, and the rate limiter:

```typescript
export const TIER_LIMITS = {
  free: {
    dailyTranslations: 3,
    maxCharsPerMessage: 500,
    requestsPerMinute: 3,
    abuseThresholdPer5Min: 50,
    label: "Free",
  },
  silver: {
    dailyTranslations: 30,
    maxCharsPerMessage: 2000,
    requestsPerMinute: 10,
    abuseThresholdPer5Min: 50,
    label: "Silver",
  },
  gold: {
    dailyTranslations: Infinity,
    maxCharsPerMessage: 10000,
    requestsPerMinute: 30,
    abuseThresholdPer5Min: 50,
    label: "Gold",
  },
} as const;

export type TierName = keyof typeof TIER_LIMITS;
```

---

#### [NEW] [lib/rate-limiter.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/lib/rate-limiter.ts)

An Upstash-backed rate limiting utility with **two layers of protection**:

1. **Per-minute sliding window** — tier-differentiated (Free: 3/min, Silver: 10/min, Gold: 30/min)
2. **Abuse detection** — hard cap of 50 requests per 5 minutes for ALL tiers

Uses the multi-instance pattern from Upstash docs:

```typescript
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { TIER_LIMITS, type TierName } from "./tier-limits";

const redis = Redis.fromEnv();

// Per-tier rate limiters (sliding window, per minute)
const tierLimiters = {
  free: new Ratelimit({
    redis,
    analytics: true,
    prefix: "ratelimit:free",
    limiter: Ratelimit.slidingWindow(
      TIER_LIMITS.free.requestsPerMinute, "1 m"
    ),
  }),
  silver: new Ratelimit({
    redis,
    analytics: true,
    prefix: "ratelimit:silver",
    limiter: Ratelimit.slidingWindow(
      TIER_LIMITS.silver.requestsPerMinute, "1 m"
    ),
  }),
  gold: new Ratelimit({
    redis,
    analytics: true,
    prefix: "ratelimit:gold",
    limiter: Ratelimit.slidingWindow(
      TIER_LIMITS.gold.requestsPerMinute, "1 m"
    ),
  }),
};

// Abuse detection limiter (50 req / 5 min, all tiers)
const abuseLimiter = new Ratelimit({
  redis,
  analytics: true,
  prefix: "ratelimit:abuse",
  limiter: Ratelimit.slidingWindow(50, "5 m"),
});

export async function checkRateLimit(userId: string, tier: TierName) {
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
}
```

**Why Upstash over Supabase for rate limiting:**
- ~1ms latency vs ~50ms for a Supabase query
- Atomic operations (no race conditions)
- Auto-expiring keys (no cleanup needed)
- Built-in sliding window algorithm
- Free tier: 10,000 commands/day

---

#### [MODIFY] [app/api/translate/route.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/app/api/translate/route.ts)

Current behavior:
- Checks daily message count with hardcoded limits (3/30/Infinity)
- Returns plain text 429 response on limit hit
- No character limit check
- No per-minute rate limiting

New behavior:
1. **Import `TIER_LIMITS`** from `lib/tier-limits.ts` (replaces hardcoded limits)
2. **Import `checkRateLimit`** from `lib/rate-limiter.ts`
3. **Add character limit check** before calling the AI model (returns 413)
4. **Add Upstash rate limit check** before the daily count check
5. **Return structured JSON errors** for ALL limit scenarios:

```typescript
// Error response shape (parsed by the upgrade modal)
interface LimitError {
  error: "daily_limit" | "character_limit" | "rate_limit" | "abuse_detected";
  limit: number;
  used?: number;
  inputLength?: number;
  tier: string;
  message: string;
  upgradeUrl: string;
  retryAfterMs?: number;
}
```

Guard order:
```
1. Rate limit check (Upstash) → rate_limit / abuse_detected
2. Character limit check → character_limit  
3. Daily count check (Supabase) → daily_limit
4. ✅ Proceed to AI generation
```

---

### Frontend — Usage Dashboard & Upgrade Modal

#### [NEW] [app/dashboard/usage-bar.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/usage-bar.tsx)

A client component rendered in the workspace top navigation bar that displays:

1. **Daily translation progress bar**: Animated bar showing `used / limit`:
   - Green (0–60%), Amber (61–80%), Red (81–100%), pulsing glow at 100%
2. **Character limit indicator**: Shows max chars for the tier (e.g., "500 char limit")
3. **Soft warning**: When ≥80% of daily limit is consumed, display a subtle amber warning text: "1 translation left today"
4. **Streak placeholder**: Small 🔥 icon that Phase 2 will populate

```typescript
interface UsageBarProps {
  tier: string;
  dailyUsed: number;
  dailyLimit: number;
  maxChars: number;
}
```

Design: Integrates into the existing workspace top nav (light theme, zinc/white tones). The progress bar is a thin, rounded pill beneath the plan badge.

---

#### [NEW] [app/dashboard/upgrade-modal.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/upgrade-modal.tsx)

A beautiful, glassmorphic overlay modal that replaces the plain error behavior when any limit is hit:

1. **Context-aware messaging** per error type:
   - `daily_limit`: "You've used all 3 translations today. Silver gives you 10× more."
   - `character_limit`: "Your message is 847 characters. Free plans support up to 500. Upgrade for longer documents."
   - `rate_limit`: "You're translating too fast! Free accounts allow 3 per minute."
   - `abuse_detected`: Only shows a brief error toast (not the upgrade modal — abuse is a hard block, not an upsell)
2. **Mini tier comparison table**: Free vs Silver vs Gold limits side by side
3. **CTA buttons**: "Upgrade to Silver" / "Upgrade to Gold" → `/pricing`
4. **Dismissible**: "Maybe later" link + X button
5. **Design**: Semi-transparent dark overlay, centered glassmorphic card, violet/indigo accent gradients, smooth `opacity + scale` entrance animation

---

#### [MODIFY] [app/dashboard/workspace.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/workspace.tsx)

Changes to integrate all new components:

1. **Import and render `UsageBar`** in the top navigation row
2. **Import and render `UpgradeModal`** with state: `showUpgradeModal`, `upgradeContext`
3. **Update `handleTranslate`**:
   - **Client-side character count check** before submitting (show inline warning + disable submit if over limit)
   - **Parse structured JSON error responses** from the translate API
   - **Show `UpgradeModal`** for `daily_limit`, `character_limit`, `rate_limit` errors
   - **Show error toast** for `abuse_detected` (not the modal)
4. **Add live character counter** to both textarea instances: `123 / 500` with green/amber/red coloring
5. **Accept new props**: `dailyUsed`, `dailyLimit`, `maxChars`

---

#### [MODIFY] [app/dashboard/page.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/page.tsx)

- Fetch today's translation count for the user from Supabase
- Import `TIER_LIMITS` and compute `dailyLimit` and `maxChars` from the user's tier
- Pass `dailyUsed`, `dailyLimit`, `maxChars` as props to `Workspace`

#### [MODIFY] [app/dashboard/c/[id]/page.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/c/%5Bid%5D/page.tsx)

- Same changes as `page.tsx`: fetch today's count, pass tier-specific props to `Workspace`

---

### Pricing Page Updates

#### [MODIFY] [app/pricing/pricing-client.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/pricing/pricing-client.tsx)

Update the feature lists on plan cards to include new limits:
- Free: "500 characters per message" / "3 translations per minute"
- Silver: "2,000 characters per message" / "10 translations per minute"
- Gold: "10,000 characters per message" / "30 translations per minute"

---

## Architecture Flow

```mermaid
flowchart TD
    A[User submits text] --> B{Client: char count OK?}
    B -->|Over limit| C[Inline warning + disable submit]
    B -->|OK| D[POST /api/translate]
    D --> E{Upstash: rate limit check}
    E -->|Abuse blocked| F[JSON: abuse_detected → error toast]
    E -->|Rate blocked| G[JSON: rate_limit → UpgradeModal]
    E -->|Allowed| H{Server: char limit check}
    H -->|Over| I[JSON: character_limit → UpgradeModal]
    H -->|OK| J{Supabase: daily count check}
    J -->|Over| K[JSON: daily_limit → UpgradeModal]
    J -->|OK| L[Stream AI response]
    L --> M[Update UsageBar count]
```

---

## Files Summary

| Action | File | Description |
|--------|------|-------------|
| NEW | `lib/tier-limits.ts` | Centralized tier configuration |
| NEW | `lib/rate-limiter.ts` | Upstash Redis rate limiter (multi-tier + abuse) |
| NEW | `app/dashboard/usage-bar.tsx` | Real-time usage progress bar |
| NEW | `app/dashboard/upgrade-modal.tsx` | Glassmorphic upgrade modal |
| MODIFY | `app/api/translate/route.ts` | Char limits, rate limiting, structured JSON errors |
| MODIFY | `app/dashboard/workspace.tsx` | Integrate usage bar, modal, char counter |
| MODIFY | `app/dashboard/page.tsx` | Fetch daily count, pass tier props |
| MODIFY | `app/dashboard/c/[id]/page.tsx` | Fetch daily count, pass tier props |
| MODIFY | `app/pricing/pricing-client.tsx` | Add char/rate limits to feature lists |
| MODIFY | `.env.local` | Add Upstash Redis credentials |
| MODIFY | `package.json` | Add `@upstash/ratelimit`, `@upstash/redis` |

---

## Verification Plan

### Automated Tests
- `npm run build` — Ensure no TypeScript or build errors

### Manual Verification

1. **Character limit enforcement**:
   - Free user: type 501+ chars → char counter turns red, submit disabled
   - Force-submit via API → 413 JSON with `character_limit`
   - Upgrade to Silver → limit relaxes to 2,000

2. **Daily limit + upgrade modal**:
   - Free user: use all 3 translations → `UpgradeModal` appears (not plain error)
   - Modal shows "You've used all 3 translations today"
   - "Upgrade to Silver" navigates to `/pricing`
   - Dismiss → modal closes, error state cleared

3. **Upstash rate limiting**:
   - Free user: rapidly submit 4+ translations within 60 seconds → 4th blocked
   - `UpgradeModal` shows rate-limit context
   - Wait 60 seconds → limit resets
   - Check Upstash console analytics for request logs

4. **Abuse protection**:
   - Send 50+ requests in 5 minutes → hard block via abuse limiter
   - Error toast appears (NOT the upgrade modal)

5. **Usage bar**:
   - Progress bar updates: 0/3 → 1/3 → 2/3 → 3/3
   - Color transitions: green → amber (60%) → red (80%)
   - Character limit indicator shows correct value per tier

6. **Pricing page**:
   - Navigate to `/pricing` → verify char limits and rate limits in feature lists
