# Phase 2: Engagement & Stickiness

Build the retention mechanics that keep users coming back daily and create switching costs that make them reluctant to cancel. This phase implements streaks, favorites, templates, and in-app toast notifications.

> [!IMPORTANT]
> **This is Phase 2 of 4.** Depends on Phase 1 being complete (tier-limits.ts, usage-bar.tsx).
> - [Phase 1: Monetization Guardrails](file:///C:/Users/alapp/.gemini/antigravity-ide/brain/09e124c0-a46d-46ac-b777-a596530533e3/plans/phase-1-monetization.md)
> - [Phase 3: Growth & Virality](file:///C:/Users/alapp/.gemini/antigravity-ide/brain/09e124c0-a46d-46ac-b777-a596530533e3/plans/phase-3-growth.md)
> - [Phase 4: Intelligence & Admin](file:///C:/Users/alapp/.gemini/antigravity-ide/brain/09e124c0-a46d-46ac-b777-a596530533e3/plans/phase-4-intelligence.md)

---

## Proposed Changes

### Database Schema (Supabase)

#### [NEW] Supabase Migration — `streaks` table

Tracks per-user daily usage streaks:

```sql
CREATE TABLE IF NOT EXISTS streaks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_active_date DATE,
  freeze_count INT DEFAULT 0,
  total_active_days INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE streaks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own streak" ON streaks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own streak" ON streaks FOR UPDATE USING (auth.uid() = user_id);
```

#### [NEW] Supabase Migration — `favorites` table

Stores user-favorited translation outputs:

```sql
CREATE TABLE IF NOT EXISTS favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, message_id)
);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own favorites" ON favorites FOR ALL USING (auth.uid() = user_id);
```

#### [NEW] Supabase Migration — `templates` table

Stores reusable input+tone preset combinations:

```sql
CREATE TABLE IF NOT EXISTS templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  input_text TEXT NOT NULL,
  tone_setting TEXT NOT NULL,
  parent_tone TEXT NOT NULL,
  icon TEXT DEFAULT '📝',
  use_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own templates" ON templates FOR ALL USING (auth.uid() = user_id);
```

---

### Backend — Streak & Favorites Logic

#### [NEW] [lib/streaks.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/lib/streaks.ts)

Server-side streak management utilities:

- **`recordActivity(userId)`**: Called after each successful translation. Updates the streak:
  - If `last_active_date` is today → no-op (already active today)
  - If `last_active_date` is yesterday → increment `current_streak`
  - If `last_active_date` is 2+ days ago → check for freeze availability (paid users get 1 freeze/week), otherwise reset streak to 1
  - Always update `last_active_date`, `total_active_days`, `longest_streak`
- **`getStreakData(userId)`**: Returns full streak object for display
- **`useStreakFreeze(userId)`**: Consumes one freeze to save the streak (Silver: 1/week, Gold: 3/week, Free: none)

Freeze allocation per tier:
| Tier | Freezes per week |
|------|-----------------|
| Free | 0 |
| Silver | 1 |
| Gold | 3 |

#### [NEW] [app/api/favorites/route.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/app/api/favorites/route.ts)

API route handlers:
- **`GET`**: Fetch all favorites for authenticated user (with joined message data: raw_text, polite_text, tone_setting)
- **`POST`**: Add a message to favorites `{ messageId, note? }`
- **`DELETE`**: Remove a favorite `{ favoriteId }`

#### [NEW] [app/api/templates/route.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/app/api/templates/route.ts)

API route handlers:
- **`GET`**: Fetch all templates for authenticated user, sorted by `use_count` desc
- **`POST`**: Create a new template `{ name, inputText, toneSetting, parentTone, icon? }`
- **`PUT`**: Update a template
- **`DELETE`**: Delete a template

---

### Frontend — Streak UI

#### [NEW] [app/dashboard/streak-badge.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/streak-badge.tsx)

A client component displaying the user's streak in the workspace header (replaces the Phase 1 🔥 placeholder in `usage-bar.tsx`):

1. **Streak counter**: 🔥 with the current streak count (e.g., "🔥 12")
2. **Hover tooltip/popover** showing:
   - Current streak: 12 days
   - Longest streak: 34 days
   - Total active days: 89
   - Freezes remaining: 1/1 (with "Use Freeze" button if streak is about to break)
3. **Milestone badges**: At streaks of 7, 30, 100, 365 — show a subtle confetti micro-animation and a special badge icon
4. **Weekly stats mini-card**: "This week: 23 translations, avg 3.3/day"
5. **Design**: Compact pill in the header bar; popover uses the same glassmorphic card style as the upgrade modal

#### [MODIFY] [app/dashboard/usage-bar.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/usage-bar.tsx)

- Replace the 🔥 placeholder with the real `StreakBadge` component
- Pass streak data fetched from the server

---

### Frontend — Favorites

#### [NEW] [app/dashboard/favorites-tab.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/favorites-tab.tsx)

A sidebar tab component (alongside the existing "Recents" list) that:

1. Displays a scrollable list of favorited outputs with:
   - The tone badge (e.g., "Diplomatic Buffering")
   - A truncated preview of the polished output
   - The original raw text (collapsed, expandable)
   - A "Copy" button and "Remove" (unfavorite) button
2. Empty state: "No favorites yet. Heart ❤️ any translation to save it here."

#### [MODIFY] [app/dashboard/workspace.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/workspace.tsx)

- Add a **❤️ heart button** on each AI output bubble (next to the Copy button)
- Clicking the heart calls `POST /api/favorites` and toggles the icon to solid red
- Unfavoriting calls `DELETE /api/favorites`
- Pass `isFavorited` state per message (fetched from server or via optimistic update)

#### [MODIFY] [app/dashboard/layout.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/layout.tsx)

- Add a **tab switcher** above the sidebar conversation list: "Recents" | "Favorites" | "Templates"
- Render `FavoritesTab` or `TemplatesTab` based on active tab
- Fetch favorites count and templates count to show badge numbers on tabs

---

### Frontend — Templates

#### [NEW] [app/dashboard/templates-tab.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/templates-tab.tsx)

A sidebar tab component that:

1. Lists saved templates with:
   - Template name and icon
   - Tone preset label
   - Use count badge
   - "Use" button (loads the template into the workspace input + sets the tone)
   - "Edit" and "Delete" actions
2. "Create Template" button that opens a small inline form: name, icon picker (emoji), and auto-fills from the current workspace input+tone
3. Empty state: "Save your frequently-used prompts as templates for one-click reuse."

#### [MODIFY] [app/dashboard/workspace.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/workspace.tsx)

- Add a **"Save as Template"** button in the input toolbar (next to tone selector)
- When clicked, opens a small popover/form to name the template
- Saves via `POST /api/templates`

---

### Frontend — Toast Notifications

#### [NEW] [app/dashboard/toast.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/toast.tsx)

A lightweight toast notification system (no external dependency):

1. **Toast container**: Fixed position bottom-right, stacks up to 3 toasts
2. **Toast types**: `success`, `warning`, `info`, `error`
3. **Auto-dismiss**: 5 seconds (configurable)
4. **Usage pattern**: `useToast()` hook returns `{ showToast }` function
5. **Triggered by**:
   - Streak milestone reached: "🔥 7-day streak! You're on fire!" (success)
   - Approaching daily limit: "⚠️ 1 translation left today" (warning)
   - Favorite saved: "❤️ Saved to favorites" (success)
   - Template created: "📝 Template saved" (success)
   - Rate limited: "⏳ Slow down! Try again in X seconds" (warning)

---

### Server Component Updates

#### [MODIFY] [app/dashboard/page.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/page.tsx)

- Fetch streak data via `getStreakData(userId)`
- Pass `streakData` to Workspace

#### [MODIFY] [app/dashboard/c/[id]/page.tsx](file:///e:/Business%20Files/Developments/Projects/makemesound/app/dashboard/c/%5Bid%5D/page.tsx)

- Same: fetch streak data, pass to Workspace

#### [MODIFY] [app/api/translate/route.ts](file:///e:/Business%20Files/Developments/Projects/makemesound/app/api/translate/route.ts)

- After a successful translation, call `recordActivity(userId)` to update the streak
- Return `streakUpdated: true` and `newStreakCount` in the response metadata (alongside the streamed text) so the UI can trigger milestone toasts

---

## Files Summary

| Action | File | Description |
|--------|------|-------------|
| NEW | Supabase: `streaks` table | Streak tracking |
| NEW | Supabase: `favorites` table | Favorited outputs |
| NEW | Supabase: `templates` table | Saved input+tone presets |
| NEW | `lib/streaks.ts` | Streak management utilities |
| NEW | `app/api/favorites/route.ts` | Favorites CRUD API |
| NEW | `app/api/templates/route.ts` | Templates CRUD API |
| NEW | `app/dashboard/streak-badge.tsx` | Streak counter + popover |
| NEW | `app/dashboard/favorites-tab.tsx` | Favorites sidebar tab |
| NEW | `app/dashboard/templates-tab.tsx` | Templates sidebar tab |
| NEW | `app/dashboard/toast.tsx` | Toast notification system |
| MODIFY | `app/dashboard/usage-bar.tsx` | Replace streak placeholder |
| MODIFY | `app/dashboard/workspace.tsx` | Heart button, save template, toast triggers |
| MODIFY | `app/dashboard/layout.tsx` | Sidebar tab switcher |
| MODIFY | `app/dashboard/page.tsx` | Fetch streak data |
| MODIFY | `app/dashboard/c/[id]/page.tsx` | Fetch streak data |
| MODIFY | `app/api/translate/route.ts` | Call recordActivity() on success |

---

## Verification Plan

### Manual Verification

1. **Streaks**: Translate a message → verify streak counter shows 🔥 1. Next day, translate again → 🔥 2. Skip a day → streak resets to 1 (or use freeze if paid).
2. **Streak freeze**: As Silver user, skip a day → verify freeze auto-applies. Verify freeze count decrements. Free user → no freeze, streak resets.
3. **Milestones**: Manually set streak to 6 in DB → translate → verify 🔥 7 milestone toast with confetti.
4. **Favorites**: Click ❤️ on output → verify it appears in Favorites tab. Unfavorite → removed.
5. **Templates**: Save current input+tone as template → verify it appears in Templates tab. Click "Use" → loads into workspace.
6. **Toasts**: Verify toasts appear for: favorite saved, template created, approaching limit, streak milestone.
7. **Sidebar tabs**: Switch between Recents/Favorites/Templates → verify correct content loads.
