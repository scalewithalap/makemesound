# Phase 4: Intelligence & Admin

Build the data infrastructure and internal tooling to make informed product, pricing, and retention decisions. This phase implements full event analytics, an admin dashboard, and automated weekly email digests for re-engagement.

> [!IMPORTANT]
> **This is Phase 4 of 4.** Depends on all previous phases.
> - [Phase 1: Monetization Guardrails](file:///C:/Users/alapp/.gemini/antigravity-ide/brain/09e124c0-a46d-46ac-b777-a596530533e3/plans/phase-1-monetization.md)
> - [Phase 2: Engagement & Stickiness](file:///C:/Users/alapp/.gemini/antigravity-ide/brain/09e124c0-a46d-46ac-b777-a596530533e3/plans/phase-2-engagement.md)
> - [Phase 3: Growth & Virality](file:///C:/Users/alapp/.gemini/antigravity-ide/brain/09e124c0-a46d-46ac-b777-a596530533e3/plans/phase-3-growth.md)

---

## User Review Required

> [!IMPORTANT]
> **Email service required.** Weekly email digests require an email transactional service. Recommended: **Resend** (free tier: 3,000 emails/month, React email templates). You'll need to:
> 1. Sign up at [resend.com](https://resend.com)
> 2. Verify your domain (makemesound.xyz)
> 3. Add `RESEND_API_KEY` to `.env.local`

> [!WARNING]
> **Admin dashboard access control.** The admin dashboard at `/admin` will check for admin status via a list of admin email addresses in an environment variable (`ADMIN_EMAILS`). This is simple and sufficient for a small team. For larger teams, consider a proper RBAC system.

> [!IMPORTANT]
> **Cron job for weekly emails.** The weekly digest needs a scheduled trigger. Options:
> - **Supabase Edge Function + pg_cron** (recommended — keeps everything in the Supabase ecosystem)
> - **Vercel Cron Jobs** (if deploying to Vercel)
> - **Upstash QStash** (serverless scheduled messages)
>
> I'll implement the Supabase Edge Function approach with a `pg_cron` trigger every Monday at 9 AM UTC.

---

## Proposed Changes

### Database Schema (Supabase)

#### [NEW] Supabase Migration — `analytics_events` table

A flexible event tracking table for all user actions:

```sql
CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  event_data JSONB DEFAULT '{}',
  session_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for efficient querying
CREATE INDEX idx_analytics_event_type ON analytics_events (event_type, created_at DESC);
CREATE INDEX idx_analytics_user_time ON analytics_events (user_id, created_at DESC);

-- Partitioning hint: for high volume, consider partitioning by month
```

**Event types tracked:**

| Event Type | Data Fields | Triggered By |
|-----------|-------------|-------------|
| `translation.completed` | `{ tier, tone, charCount, responseTimeMs }` | translate API |
| `translation.limit_hit` | `{ limitType, tier, used, limit }` | translate API |
| `translation.rate_limited` | `{ tier, retryAfterMs }` | translate API |
| `upgrade.modal_shown` | `{ reason, tier }` | workspace |
| `upgrade.modal_dismissed` | `{ reason, tier }` | workspace |
| `upgrade.initiated` | `{ fromTier, toTier, billingInterval }` | pricing page |
| `upgrade.completed` | `{ fromTier, toTier, amount }` | webhook |
| `cancel.flow_started` | `{ tier }` | cancel flow |
| `cancel.reason_selected` | `{ reason, tier }` | cancel flow |
| `cancel.offer_accepted` | `{ offerType, tier }` | cancel flow |
| `cancel.completed` | `{ reason, comment, tier }` | cancel flow |
| `streak.milestone` | `{ days, tier }` | streaks.ts |
| `streak.freeze_used` | `{ tier }` | streaks.ts |
| `streak.broken` | `{ previousStreak, tier }` | streaks.ts |
| `favorite.created` | `{ messageId }` | favorites API |
| `template.created` | `{ templateId }` | templates API |
| `template.used` | `{ templateId }` | workspace |
| `share.created` | `{ messageId }` | share API |
| `share.viewed` | `{ slug, isNewVisitor }` | shared page |
| `share.imported` | `{ slug }` | shared page |
| `session.started` | `{ referrer }` | proxy/layout |
| `tone.selected` | `{ tone, parentTone }` | workspace |

#### [NEW] Supabase Migration — `email_preferences` table

Tracks user email opt-in/out preferences:

```sql
CREATE TABLE IF NOT EXISTS email_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  weekly_digest BOOLEAN DEFAULT TRUE,
  marketing_emails BOOLEAN DEFAULT FALSE,
  unsubscribed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE email_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own email preferences" ON email_preferences
  FOR ALL USING (auth.uid() = user_id);
```

---

### Backend — Analytics Engine

#### [NEW] [lib/analytics.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/lib/analytics.ts)

A lightweight analytics utility:

```typescript
import { createAdmin } from "./supabase";

export async function trackEvent(
  eventType: string,
  data: Record<string, unknown> = {},
  userId?: string,
  sessionId?: string
) {
  try {
    const supabase = createAdmin();
    await supabase.from("analytics_events").insert({
      user_id: userId || null,
      event_type: eventType,
      event_data: data,
      session_id: sessionId,
    });
  } catch (err) {
    // Analytics should never break the main flow
    console.error("Analytics tracking error:", err);
  }
}
```

**Fire-and-forget pattern**: All `trackEvent` calls are non-blocking. If analytics fails, the main user flow continues unaffected.

#### [MODIFY] All API routes and key UI actions

Instrument the following files with `trackEvent()` calls:
- `app/api/translate/route.ts` — `translation.completed`, `translation.limit_hit`, `translation.rate_limited`
- `app/api/checkout/route.ts` — `upgrade.initiated`
- `app/api/webhook/dodo-payments/route.ts` — `upgrade.completed`, `cancel.completed`
- `app/api/favorites/route.ts` — `favorite.created`
- `app/api/templates/route.ts` — `template.created`, `template.used`
- `app/api/share/route.ts` — `share.created`
- `app/s/[slug]/page.tsx` — `share.viewed`, `share.imported`
- `app/dashboard/workspace.tsx` — `upgrade.modal_shown`, `upgrade.modal_dismissed`, `tone.selected`
- `app/dashboard/cancel-flow.tsx` — `cancel.flow_started`, `cancel.reason_selected`, `cancel.offer_accepted`
- `lib/streaks.ts` — `streak.milestone`, `streak.freeze_used`, `streak.broken`

---

### Frontend — Admin Dashboard

#### [NEW] [app/admin/layout.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/admin/layout.tsx)

Admin-only layout with:
- Auth check: verify user's email is in `ADMIN_EMAILS` env var
- Redirect to `/dashboard` if not admin
- Clean, data-dense sidebar with navigation: Overview | Users | Analytics | Emails

#### [NEW] [app/admin/page.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/admin/page.tsx)

The main admin overview dashboard. Server component that queries Supabase and displays:

**KPI Cards (top row):**
| Metric | Query |
|--------|-------|
| Total Users | `SELECT COUNT(*) FROM profiles` |
| Active Today (DAU) | `SELECT COUNT(DISTINCT user_id) FROM analytics_events WHERE created_at > today` |
| Active This Week (WAU) | Same but 7 days |
| Paid Users | `SELECT COUNT(*) FROM profiles WHERE subscription_tier != 'free'` |
| MRR (est.) | Count Silver × $9.95 + Gold × $19.95 |
| Churn This Month | Count `cancel.completed` events in current month |

**Charts Section:**
- **Daily translations over time** (last 30 days) — bar chart
- **Tier distribution** — donut chart (Free / Silver / Gold)
- **Conversion funnel** — horizontal funnel: Signups → First Translation → Hit Limit → Viewed Pricing → Upgraded
- **Most popular tones** — horizontal bar chart (top 10)
- **Churn reasons** — pie chart from cancellation feedback

Charts rendered with lightweight CSS (no charting library dependency) — using CSS grid bars for bar charts, conic-gradient for pie/donut charts. This keeps the bundle small.

#### [NEW] [app/admin/users/page.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/admin/users/page.tsx)

User management table:
- Sortable columns: email, tier, total translations, streak, last active, joined date
- Quick actions: change tier (dropdown), view user's analytics events
- Search by email
- Filter by tier, activity status (active/churned/new)

#### [NEW] [app/admin/analytics/page.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/admin/analytics/page.tsx)

Raw analytics event explorer:
- Filterable by event type, user, date range
- Real-time event feed (latest 50 events, auto-refreshing)
- Export to CSV

---

### Backend — Weekly Email Digests

#### [NEW] [lib/email.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/lib/email.ts)

Email service integration using Resend:

```typescript
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWeeklyDigest(
  to: string,
  data: WeeklyDigestData
) {
  await resend.emails.send({
    from: "Make Me Sound <hello@makemesound.xyz>",
    to,
    subject: `Your week: ${data.totalTranslations} translations, 🔥${data.streakDays} day streak`,
    html: buildDigestHtml(data),
  });
}
```

#### [NEW] [app/api/cron/weekly-digest/route.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/app/api/cron/weekly-digest/route.ts)

Cron-triggered endpoint (called weekly by Supabase Edge Function or Vercel Cron):

1. Fetches all users with `email_preferences.weekly_digest = true`
2. For each user, computes weekly stats:
   - Total translations this week
   - Most-used tone
   - Current streak + longest streak
   - Favorites added this week
   - Templates created
3. Generates personalized email content:
   - **Active users**: "Great week! You transformed 23 messages. Your streak is at 🔥 12."
   - **Declining users**: "We noticed you only used 2 translations this week. You have 28 left on Silver!"
   - **Inactive users (0 this week)**: "We miss you! Your 🔥 8-day streak is at risk. Come back to save it."
   - **Free users at limit**: "You hit your daily limit 4 times this week. Upgrade to Silver for 10× more translations."
4. Sends via Resend
5. Tracks `email.digest_sent` analytics event

#### [NEW] [app/dashboard/email-preferences.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/email-preferences.tsx)

A small settings component (accessible from the sidebar user profile section):
- Toggle: "Weekly recap email" (on/off)
- Toggle: "Product updates" (on/off)
- "Unsubscribe from all" link

#### [NEW] [app/unsubscribe/page.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/unsubscribe/page.tsx)

One-click email unsubscribe page (required by CAN-SPAM):
- Accepts `?token=<signed_user_id>` query parameter
- Immediately sets `weekly_digest = false` in `email_preferences`
- Shows confirmation: "You've been unsubscribed from weekly emails. You can re-enable this in your dashboard settings."

---

### Environment Variables

#### [MODIFY] [.env.local](file:///e:/Business%20Files/Developments/Projects/makemesound/.env.local)

```
# Resend Email Service
RESEND_API_KEY=re_xxx

# Admin Access
ADMIN_EMAILS=alap@example.com

# Cron Secret (to authenticate cron endpoint)
CRON_SECRET=your-random-secret
```

---

## Dependencies

#### [MODIFY] [package.json](file:///e:/Business%20Files/Developments/Projects/makemesound/package.json)

- Add `resend` — Transactional email service SDK

```bash
npm install resend
```

---

## Files Summary

| Action | File | Description |
|--------|------|-------------|
| NEW | Supabase: `analytics_events` table | Event tracking |
| NEW | Supabase: `email_preferences` table | Email opt-in/out |
| NEW | `lib/analytics.ts` | Analytics tracking utility |
| NEW | `lib/email.ts` | Resend email service wrapper |
| NEW | `app/admin/layout.tsx` | Admin layout with auth guard |
| NEW | `app/admin/page.tsx` | Admin overview dashboard |
| NEW | `app/admin/users/page.tsx` | User management table |
| NEW | `app/admin/analytics/page.tsx` | Raw event explorer |
| NEW | `app/api/cron/weekly-digest/route.ts` | Weekly digest cron endpoint |
| NEW | `app/dashboard/email-preferences.tsx` | Email preference toggles |
| NEW | `app/unsubscribe/page.tsx` | One-click unsubscribe page |
| MODIFY | All API routes | Instrument with `trackEvent()` |
| MODIFY | Key UI components | Instrument with `trackEvent()` |
| MODIFY | `app/dashboard/layout.tsx` | Add email preferences link |
| MODIFY | `.env.local` | Resend API key, admin emails, cron secret |
| MODIFY | `package.json` | Add `resend` |

---

## Architecture Flow

```mermaid
flowchart LR
    subgraph User Actions
        A[Translate] --> T[trackEvent]
        B[Upgrade] --> T
        C[Cancel] --> T
        D[Favorite] --> T
        E[Share] --> T
    end
    
    T --> DB[(analytics_events)]
    
    subgraph Admin Dashboard
        DB --> K1[KPI Cards]
        DB --> K2[Charts]
        DB --> K3[User Table]
        DB --> K4[Event Explorer]
    end
    
    subgraph Weekly Digest
        CRON[pg_cron Monday 9AM] --> API[/api/cron/weekly-digest]
        API --> DB
        API --> RESEND[Resend API]
        RESEND --> EMAIL[📧 User Inbox]
    end
```

---

## Verification Plan

### Manual Verification

1. **Analytics tracking**: Perform a translation → check `analytics_events` table for `translation.completed` event with correct data.
2. **Admin dashboard**: Navigate to `/admin` as admin → verify KPI cards load. As non-admin → verify redirect.
3. **User table**: Search for a user by email → verify all columns display correctly.
4. **Event explorer**: Filter by `translation.completed` → verify events appear with timestamps.
5. **Weekly digest**: Manually trigger `/api/cron/weekly-digest?secret=xxx` → verify email arrives with correct stats.
6. **Email preferences**: Toggle "Weekly recap" off → trigger digest → verify no email sent.
7. **Unsubscribe**: Click unsubscribe link in email → verify preferences updated, confirmation shown.
8. **Chart data**: After several days of usage, verify charts on admin dashboard show correct trends.
