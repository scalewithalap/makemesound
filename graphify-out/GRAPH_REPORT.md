# Graph Report - makemesound  (2026-06-20)

## Corpus Check
- 118 files · ~71,712 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 354 nodes · 381 edges · 16 communities detected
- Extraction: 70% EXTRACTED · 30% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.8)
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
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]

## God Nodes (most connected - your core abstractions)
1. `createServer()` - 48 edges
2. `trackEvent()` - 15 edges
3. `GET()` - 14 edges
4. `createAdmin()` - 13 edges
5. `POST()` - 10 edges
6. `GET()` - 8 edges
7. `deleteAccount()` - 6 edges
8. `recordActivity()` - 6 edges
9. `getStreakData()` - 6 edges
10. `GET()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `createServer()`  [INFERRED]
  app\api\dictionary\route.ts → lib\db\supabase.ts
- `GET()` --calls--> `createServer()`  [INFERRED]
  app\api\share\route.ts → lib\db\supabase.ts
- `fetchUserTier()` --calls--> `GET()`  [INFERRED]
  components\dashboard\tabs\dictionary.tsx → app\api\user\export\route.ts
- `handleTransform()` --calls--> `GET()`  [INFERRED]
  components\dashboard\workspace\index.tsx → app\api\user\export\route.ts
- `MarketingLayout()` --calls--> `createServer()`  [INFERRED]
  app\(marketing)\layout.tsx → lib\db\supabase.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.07
Nodes (28): AdminLayout(), GET(), POST(), GET(), DashboardLayout(), DashboardRootPage(), createServer(), GET() (+20 more)

### Community 1 - "Community 1"
Cohesion: 0.1
Nodes (17): AdminAnalyticsPage(), createAdmin(), updateSession(), POST(), downgradeUser(), POST(), upgradeUser(), proxy() (+9 more)

### Community 2 - "Community 2"
Cohesion: 0.09
Nodes (8): handleRefresh(), getTextareaCaretCoordinates(), handleFavsRefresh(), handleLibraryStatusRefresh(), handleSelection(), handleTransform(), loadFavs(), loadLibrary()

### Community 3 - "Community 3"
Cohesion: 0.17
Nodes (10): trackEvent(), POST(), DELETE(), GET(), POST(), PUT(), DELETE(), GET() (+2 more)

### Community 4 - "Community 4"
Cohesion: 0.18
Nodes (2): fetchCounts(), handleFavsRefresh()

### Community 5 - "Community 5"
Cohesion: 0.23
Nodes (8): extractTextFromImage(), POST(), checkRateLimit(), POST(), buildSystemPrompt(), getOpenRouterClient(), mergeStreamsSequentially(), POST()

### Community 6 - "Community 6"
Cohesion: 0.2
Nodes (8): POST(), deleteAccount(), handleDeleteAccount(), handleExport(), DELETE(), generateSlug(), GET(), POST()

### Community 7 - "Community 7"
Cohesion: 0.2
Nodes (5): setNewPassword(), updatePassword(), updateProfile(), handleSaveProfile(), handleUpdatePassword()

### Community 8 - "Community 8"
Cohesion: 0.22
Nodes (3): fetchUserTier(), handleCloseForm(), handleSubmit()

### Community 9 - "Community 9"
Cohesion: 0.22
Nodes (2): handlePointerUp(), setMode()

### Community 10 - "Community 10"
Cohesion: 0.31
Nodes (5): trackEventClient(), handleAcceptOffer(), handleClose(), handleFinalCancel(), handleReasonContinue()

### Community 13 - "Community 13"
Cohesion: 0.43
Nodes (5): buildDigestHtml(), sendWeeklyDigest(), GET(), handleCron(), POST()

### Community 19 - "Community 19"
Cohesion: 0.83
Nodes (3): handleToggleMarketing(), handleToggleWeekly(), savePreferences()

### Community 20 - "Community 20"
Cohesion: 0.83
Nodes (3): handleToggleMarketing(), handleToggleWeekly(), savePreferences()

### Community 25 - "Community 25"
Cohesion: 1.0
Nodes (2): getOpenRouterClient(), initiateConversation()

### Community 26 - "Community 26"
Cohesion: 1.0
Nodes (2): generateMetadata(), getToneLabel()

## Knowledge Gaps
- **Thin community `Community 4`** (12 nodes): `sidebar-panel.tsx`, `cn()`, `fetchCounts()`, `handleDelete()`, `handleFavsRefresh()`, `handleGlobalClick()`, `handleSaveRename()`, `handleTouchEnd()`, `handleTouchMove()`, `handleTouchStart()`, `handleUndo()`, `startRename()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 9`** (10 nodes): `input-box.tsx`, `cn()`, `formatTime()`, `handleClickOutside()`, `handleFileChange()`, `handlePointerDown()`, `handlePointerLeave()`, `handlePointerUp()`, `handleUploadClick()`, `setMode()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 25`** (3 nodes): `actions.ts`, `getOpenRouterClient()`, `initiateConversation()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (3 nodes): `page.tsx`, `generateMetadata()`, `getToneLabel()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `createServer()` connect `Community 0` to `Community 1`, `Community 3`, `Community 5`, `Community 6`, `Community 7`, `Community 25`, `Community 26`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Why does `GET()` connect `Community 0` to `Community 8`, `Community 1`, `Community 2`, `Community 5`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Why does `handleTransform()` connect `Community 2` to `Community 0`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Are the 47 inferred relationships involving `createServer()` (e.g. with `MarketingLayout()` and `LandingPage()`) actually correct?**
  _`createServer()` has 47 INFERRED edges - model-reasoned connections that need verification._
- **Are the 14 inferred relationships involving `trackEvent()` (e.g. with `POST()` and `POST()`) actually correct?**
  _`trackEvent()` has 14 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `GET()` (e.g. with `DELETE()` and `POST()`) actually correct?**
  _`GET()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Are the 12 inferred relationships involving `createAdmin()` (e.g. with `AdminAnalyticsPage()` and `updateUserTier()`) actually correct?**
  _`createAdmin()` has 12 INFERRED edges - model-reasoned connections that need verification._