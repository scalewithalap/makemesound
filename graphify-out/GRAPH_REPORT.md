# Graph Report - makemesound  (2026-06-19)

## Corpus Check
- 117 files · ~69,914 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 345 nodes · 374 edges · 15 communities detected
- Extraction: 69% EXTRACTED · 31% INFERRED · 0% AMBIGUOUS · INFERRED: 117 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 20|Community 20]]

## God Nodes (most connected - your core abstractions)
1. `createServer()` - 49 edges
2. `trackEvent()` - 15 edges
3. `createAdmin()` - 13 edges
4. `GET()` - 12 edges
5. `POST()` - 10 edges
6. `GET()` - 8 edges
7. `GET()` - 6 edges
8. `deleteAccount()` - 6 edges
9. `loginWithEmail()` - 6 edges
10. `signupWithEmail()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `POST()` --calls--> `createServer()`  [INFERRED]
  app\api\user\email-preferences\route.ts → lib\db\supabase.ts
- `GET()` --calls--> `fetchUserTier()`  [INFERRED]
  app\api\user\export\route.ts → components\dashboard\tabs\dictionary-tab.tsx
- `MarketingLayout()` --calls--> `createServer()`  [INFERRED]
  app\(marketing)\layout.tsx → lib\db\supabase.ts
- `LandingPage()` --calls--> `createServer()`  [INFERRED]
  app\(marketing)\page.tsx → lib\db\supabase.ts
- `PricingPage()` --calls--> `createServer()`  [INFERRED]
  app\(marketing)\pricing\page.tsx → lib\db\supabase.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (31): AdminLayout(), trackEvent(), POST(), POST(), GET(), getOpenRouterClient(), initiateConversation(), createServer() (+23 more)

### Community 1 - "Community 1"
Cohesion: 0.09
Nodes (19): AdminAnalyticsPage(), DashboardLayout(), DashboardRootPage(), createAdmin(), POST(), downgradeUser(), POST(), upgradeUser() (+11 more)

### Community 2 - "Community 2"
Cohesion: 0.12
Nodes (11): POST(), deleteAccount(), exportUserData(), setNewPassword(), updatePassword(), updateProfile(), handleDeleteAccount(), handleExport() (+3 more)

### Community 3 - "Community 3"
Cohesion: 0.12
Nodes (4): getTextareaCaretCoordinates(), handleFavsRefresh(), handleSelection(), loadFavs()

### Community 4 - "Community 4"
Cohesion: 0.23
Nodes (11): GET(), GET(), POST(), GET(), loginWithEmail(), loginWithProvider(), resetPassword(), signOut() (+3 more)

### Community 5 - "Community 5"
Cohesion: 0.18
Nodes (2): fetchCounts(), handleFavsRefresh()

### Community 6 - "Community 6"
Cohesion: 0.23
Nodes (8): extractTextFromImage(), POST(), checkRateLimit(), POST(), buildSystemPrompt(), getOpenRouterClient(), mergeStreamsSequentially(), POST()

### Community 7 - "Community 7"
Cohesion: 0.22
Nodes (3): fetchUserTier(), handleCloseForm(), handleSubmit()

### Community 8 - "Community 8"
Cohesion: 0.22
Nodes (2): handlePointerUp(), setMode()

### Community 9 - "Community 9"
Cohesion: 0.31
Nodes (5): trackEventClient(), handleAcceptOffer(), handleClose(), handleFinalCancel(), handleReasonContinue()

### Community 11 - "Community 11"
Cohesion: 0.29
Nodes (2): handleRefresh(), loadTemplates()

### Community 12 - "Community 12"
Cohesion: 0.43
Nodes (5): buildDigestHtml(), sendWeeklyDigest(), GET(), handleCron(), POST()

### Community 14 - "Community 14"
Cohesion: 0.4
Nodes (2): updateSession(), proxy()

### Community 18 - "Community 18"
Cohesion: 0.83
Nodes (3): handleToggleMarketing(), handleToggleWeekly(), savePreferences()

### Community 20 - "Community 20"
Cohesion: 0.83
Nodes (3): handleToggleMarketing(), handleToggleWeekly(), savePreferences()

## Knowledge Gaps
- **Thin community `Community 5`** (12 nodes): `sidebar-panel.tsx`, `cn()`, `fetchCounts()`, `handleDelete()`, `handleFavsRefresh()`, `handleGlobalClick()`, `handleSaveRename()`, `handleTouchEnd()`, `handleTouchMove()`, `handleTouchStart()`, `handleUndo()`, `startRename()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 8`** (10 nodes): `workspace-input-form.tsx`, `cn()`, `formatTime()`, `handleClickOutside()`, `handleFileChange()`, `handlePointerDown()`, `handlePointerLeave()`, `handlePointerUp()`, `handleUploadClick()`, `setMode()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 11`** (8 nodes): `templates-tab.tsx`, `formatToneLabel()`, `handleCreate()`, `handleDelete()`, `handleRefresh()`, `handleToneChange()`, `handleUse()`, `loadTemplates()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 14`** (5 nodes): `createClient()`, `updateSession()`, `supabase.ts`, `proxy()`, `proxy.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `createServer()` connect `Community 0` to `Community 1`, `Community 2`, `Community 4`, `Community 6`, `Community 14`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._
- **Why does `GET()` connect `Community 4` to `Community 0`, `Community 1`, `Community 2`, `Community 6`, `Community 7`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Why does `createAdmin()` connect `Community 1` to `Community 0`, `Community 2`, `Community 12`, `Community 14`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 48 inferred relationships involving `createServer()` (e.g. with `MarketingLayout()` and `LandingPage()`) actually correct?**
  _`createServer()` has 48 INFERRED edges - model-reasoned connections that need verification._
- **Are the 14 inferred relationships involving `trackEvent()` (e.g. with `POST()` and `POST()`) actually correct?**
  _`trackEvent()` has 14 INFERRED edges - model-reasoned connections that need verification._
- **Are the 12 inferred relationships involving `createAdmin()` (e.g. with `AdminAnalyticsPage()` and `updateUserTier()`) actually correct?**
  _`createAdmin()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Are the 11 inferred relationships involving `GET()` (e.g. with `DELETE()` and `POST()`) actually correct?**
  _`GET()` has 11 INFERRED edges - model-reasoned connections that need verification._