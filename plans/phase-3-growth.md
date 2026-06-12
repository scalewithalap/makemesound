# Phase 3: Growth & Virality

Amplify organic growth through shareable outputs and multi-output comparisons, and reduce churn with a beautiful cancellation interception flow. This phase makes the product spread itself and fights to keep users who try to leave.

> [!IMPORTANT]
> **This is Phase 3 of 4.** Depends on Phases 1 & 2 being complete.
> - [Phase 1: Monetization Guardrails](file:///C:/Users/alapp/.gemini/antigravity-ide/brain/09e124c0-a46d-46ac-b777-a596530533e3/plans/phase-1-monetization.md)
> - [Phase 2: Engagement & Stickiness](file:///C:/Users/alapp/.gemini/antigravity-ide/brain/09e124c0-a46d-46ac-b777-a596530533e3/plans/phase-2-engagement.md)
> - [Phase 4: Intelligence & Admin](file:///C:/Users/alapp/.gemini/antigravity-ide/brain/09e124c0-a46d-46ac-b777-a596530533e3/plans/phase-4-intelligence.md)

---

## User Review Required

> [!WARNING]
> **Multi-output increases API costs.** Generating 2–3 variations per request multiplies OpenRouter token usage. For free users, each of their 3 daily translations will consume 2× the tokens. For Gold users (unlimited), this could be significant. Mitigation: free users get 2 variations (fixed), Silver gets 2 + "Generate 1 More", Gold gets 3 + unlimited regenerations.

> [!IMPORTANT]
> **Shareable links expose output content publicly.** The shared page will show the before/after text transformation. Users must explicitly click "Share" to create a public link. A toggle to make a shared link private again (or delete it) will be included.

---

## Proposed Changes

### Database Schema (Supabase)

#### [NEW] Supabase Migration — `shared_outputs` table

Tracks publicly shared translation outputs:

```sql
CREATE TABLE IF NOT EXISTS shared_outputs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  share_slug TEXT NOT NULL UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  view_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_shared_outputs_slug ON shared_outputs (share_slug) WHERE is_active = TRUE;

ALTER TABLE shared_outputs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own shared outputs" ON shared_outputs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Public can read active shared outputs" ON shared_outputs FOR SELECT USING (is_active = TRUE);
```

---

### Feature 1: Multi-Output Variations

#### [MODIFY] [app/api/translate/route.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/app/api/translate/route.ts)

Add a `variations` parameter to the request body. When present:

1. Run 2–3 parallel `streamText` calls with the same prompt but different `temperature` values (e.g., 0.6, 0.8, 1.0) to produce distinct variations
2. Stream all variations as a delimited response (each variation separated by a `\n---VARIATION---\n` marker)
3. Store ALL variations in the `messages` table (with a `variation_index` or `parent_message_id` linking them)

Variation limits per tier:
| Tier | Default variations | "Generate More" allowed |
|------|-------------------|------------------------|
| Free | 2 (auto) | No |
| Silver | 2 (auto) + 1 regeneration | Yes (1 per translation) |
| Gold | 3 (auto) + unlimited regeneration | Yes (unlimited) |

#### [MODIFY] [app/dashboard/workspace.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/workspace.tsx)

Major UI changes to the output section:

1. **Side-by-side variation cards**: When multi-output is active, display 2–3 output cards in a horizontal scroll/carousel layout instead of a single card
2. Each card has:
   - Variation label ("A", "B", "C") with a subtle visual differentiator
   - Full text output
   - "Copy" button
   - "❤️ Favorite" button
   - "✓ Pick this one" primary action (highlights the chosen variation)
3. **"Generate More" button** below the variations (visible only for Silver/Gold): triggers a single additional variation via `/api/translate?variation=true`
4. **Collapsed view toggle**: Option to switch between side-by-side and stacked view

---

### Feature 2: Shareable Public Links

#### [NEW] [app/api/share/route.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/app/api/share/route.ts)

API route handlers:
- **`POST`**: Create a shareable link `{ messageId }` → generates a unique `share_slug` (8-char nanoid), inserts into `shared_outputs`, returns `{ shareUrl: "/s/{slug}" }`
- **`DELETE`**: Deactivate a shared link `{ shareId }` → sets `is_active = false`

#### [NEW] [app/s/[slug]/page.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/s/%5Bslug%5D/page.tsx)

A public (no auth required) page that displays a shared translation:

1. **Layout**: Dark theme matching the landing page aesthetic
2. **Content**:
   - "Before" card: the raw input text
   - "After" card: the polished output with the tone badge
   - Arrow/transformation visual between them
3. **CTA section**: "Want to transform your own text?" with a "Try Make Me Sound Free →" button linking to `/login`
4. **"Import to My Dashboard"** button (for logged-in viewers): copies the output to their favorites
5. **View counter**: Increments `view_count` on each page load (via a server action, debounced)
6. **Branding footer**: "Powered by Make Me Sound • makemesound.xyz"

#### [NEW] [app/s/[slug]/opengraph-image.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/s/%5Bslug%5D/opengraph-image.tsx)

Dynamic Open Graph image generation using Next.js `ImageResponse`:

1. **Design**: A 1200×630 card showing:
   - The tone badge (e.g., "Diplomatic Buffering")
   - A preview snippet of the before → after text (truncated to ~100 chars each)
   - Make Me Sound branding and logo
   - Dark violet/indigo gradient background
2. This ensures shared links look great on Twitter, LinkedIn, Slack, iMessage, etc.

#### [MODIFY] [app/dashboard/workspace.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/workspace.tsx)

- Add a **"Share" button** (🔗 icon) on each AI output bubble (next to Copy and ❤️)
- Clicking "Share" calls `POST /api/share`, then shows a toast with the public URL and a "Copy Link" button
- If already shared, show "Shared ✓" with option to "Unshare"

---

### Feature 3: Cancellation Interception Flow

#### [NEW] [app/dashboard/cancel-flow.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/cancel-flow.tsx)

A 3-step modal flow that intercepts when a paid user tries to cancel. This is triggered from the dashboard (not from Dodo's external portal):

**Step 1 — Reason Survey:**
- "We're sorry to see you go. What's the main reason?"
- Radio options:
  - "Too expensive"
  - "Not using it enough"
  - "Missing features I need"
  - "Found a better alternative"
  - "Just taking a break"
  - "Other"

**Step 2 — Optional Comment + Counter-Offer:**
- Free-text comment box: "Anything else you'd like us to know?"
- Dynamic counter-offer based on the selected reason:
  - "Too expensive" → "How about **30% off** your next 2 months?"
  - "Not using it enough" → "You can **pause your subscription** for 1 month instead"
  - "Just taking a break" → "We can **pause** your billing. Your data stays safe."
  - Other reasons → "We'd love to make this work. Here's **30% off** to stay."
- Buttons: "Accept Offer" (stays) | "Continue Cancelling" (proceeds)

**Step 3 — Final Confirmation:**
- Summary: "Your Silver plan will remain active until [end of billing period]"
- "You'll lose access to: 30 translations/day, premium AI models, streak freezes"
- "Your 12 saved favorites and 5 templates will still be here if you return"
- Buttons: "Keep My Plan" (primary) | "Cancel Subscription" (destructive, muted)

#### [NEW] [app/api/cancel-subscription/route.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/app/api/cancel-subscription/route.ts)

Server-side handler that:
1. Accepts `{ reason, comment, acceptedOffer }` from the cancel flow
2. Stores the cancellation feedback in a `cancellation_feedback` column/table for analytics
3. If `acceptedOffer` is true, applies the discount via Dodo Payments API (or flags for manual application)
4. If cancelling, calls the Dodo Payments API to cancel the subscription
5. The webhook will handle the actual downgrade when Dodo confirms

#### [MODIFY] [app/dashboard/layout.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/layout.tsx)

- Change "Manage Subscription" link behavior for cancellation: instead of linking directly to the Dodo portal, first open the `CancelFlow` modal
- Keep a separate "Billing Details" link that goes to the Dodo portal (for payment method changes, invoice history)

---

## Files Summary

| Action | File | Description |
|--------|------|-------------|
| NEW | Supabase: `shared_outputs` table | Shareable links tracking |
| NEW | `app/api/share/route.ts` | Share/unshare CRUD API |
| NEW | `app/s/[slug]/page.tsx` | Public shared output page |
| NEW | `app/s/[slug]/opengraph-image.tsx` | Dynamic OG image generation |
| NEW | `app/dashboard/cancel-flow.tsx` | 3-step cancellation interception modal |
| NEW | `app/api/cancel-subscription/route.ts` | Cancellation handler with feedback storage |
| MODIFY | `app/api/translate/route.ts` | Multi-output variation support |
| MODIFY | `app/dashboard/workspace.tsx` | Variation cards, share button, generate more |
| MODIFY | `app/dashboard/layout.tsx` | Cancel flow trigger, billing link split |

---

## Verification Plan

### Manual Verification

1. **Multi-output**: Submit a translation → verify 2 variation cards appear side by side. As Gold user, click "Generate More" → 3rd card appears.
2. **Variation quality**: Verify the 2–3 outputs are meaningfully different (different temperature should produce varied phrasings).
3. **Share flow**: Click Share → verify public URL is generated. Open URL in incognito → verify public page renders with before/after text, CTA, and branding.
4. **OG image**: Paste shared URL into Twitter card validator → verify the custom OG image renders correctly with tone badge and snippet.
5. **Import**: As a logged-in user, visit a shared link → click "Import" → verify it's added to favorites.
6. **View counter**: Visit a shared link 5 times → verify `view_count` increments.
7. **Unshare**: Click "Unshare" on a previously shared output → verify the public page returns 404.
8. **Cancel flow**: Click "Manage Subscription" → verify the 3-step modal appears (not the Dodo portal). Select "Too expensive" → verify 30% counter-offer appears. Accept → verify subscription stays active. Reject → verify final confirmation, then cancel → verify Dodo cancellation fires.
9. **Cancel feedback**: Check Supabase → verify cancellation reason + comment are stored.
