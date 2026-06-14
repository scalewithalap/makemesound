# Graph Report - makemesound  (2026-06-14)

## Corpus Check
- 67 files · ~34,885 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 204 nodes · 233 edges · 15 communities detected
- Extraction: 68% EXTRACTED · 32% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.8)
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
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 22|Community 22]]

## God Nodes (most connected - your core abstractions)
1. `createServer()` - 32 edges
2. `trackEvent()` - 12 edges
3. `createAdmin()` - 12 edges
4. `POST()` - 8 edges
5. `GET()` - 8 edges
6. `GET()` - 7 edges
7. `recordActivity()` - 6 edges
8. `GET()` - 5 edges
9. `handleCron()` - 5 edges
10. `loginWithEmail()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `createServer()`  [INFERRED]
  app\api\share\route.ts → lib\db\supabase.ts
- `DELETE()` --calls--> `createServer()`  [INFERRED]
  app\api\share\route.ts → lib\db\supabase.ts
- `generateMetadata()` --calls--> `createServer()`  [INFERRED]
  app\dashboard\c\[id]\page.tsx → lib\db\supabase.ts
- `AdminLayout()` --calls--> `createServer()`  [INFERRED]
  app\admin\layout.tsx → lib\db\supabase.ts
- `AdminAnalyticsPage()` --calls--> `createAdmin()`  [INFERRED]
  app\admin\analytics\page.tsx → lib\db\supabase.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.11
Nodes (21): AdminLayout(), GET(), POST(), GET(), DashboardLayout(), handleTranslate(), createServer(), GET() (+13 more)

### Community 1 - "Community 1"
Cohesion: 0.12
Nodes (15): trackEvent(), AdminAnalyticsPage(), POST(), createAdmin(), POST(), downgradeUser(), POST(), upgradeUser() (+7 more)

### Community 2 - "Community 2"
Cohesion: 0.13
Nodes (2): handleFavsRefresh(), loadFavs()

### Community 3 - "Community 3"
Cohesion: 0.31
Nodes (5): trackEventClient(), handleAcceptOffer(), handleClose(), handleFinalCancel(), handleReasonContinue()

### Community 4 - "Community 4"
Cohesion: 0.29
Nodes (2): handleRefresh(), loadTemplates()

### Community 5 - "Community 5"
Cohesion: 0.43
Nodes (5): buildDigestHtml(), sendWeeklyDigest(), GET(), handleCron(), POST()

### Community 6 - "Community 6"
Cohesion: 0.47
Nodes (4): checkRateLimit(), getOpenRouterClient(), mergeStreamsSequentially(), POST()

### Community 7 - "Community 7"
Cohesion: 0.33
Nodes (4): DashboardRootPage(), ConversationPage(), generateMetadata(), getStreakData()

### Community 10 - "Community 10"
Cohesion: 0.4
Nodes (2): updateSession(), proxy()

### Community 11 - "Community 11"
Cohesion: 0.5
Nodes (4): DELETE(), generateSlug(), GET(), POST()

### Community 12 - "Community 12"
Cohesion: 0.83
Nodes (3): renderError(), renderSuccess(), UnsubscribePage()

### Community 14 - "Community 14"
Cohesion: 0.83
Nodes (3): handleToggleMarketing(), handleToggleWeekly(), savePreferences()

### Community 18 - "Community 18"
Cohesion: 1.0
Nodes (2): getOpenRouterClient(), initiateConversation()

### Community 20 - "Community 20"
Cohesion: 1.0
Nodes (2): generateMetadata(), getToneLabel()

### Community 22 - "Community 22"
Cohesion: 1.0
Nodes (2): fetchCounts(), handleFavsRefresh()

## Knowledge Gaps
- **Thin community `Community 2`** (16 nodes): `workspace.tsx`, `cn()`, `getGreeting()`, `getToneLabel()`, `handleCopy()`, `handleFavsRefresh()`, `handleGenerateMore()`, `handleLoadTemplate()`, `handleParentToneChange()`, `handlePickVariation()`, `handleRegenerate()`, `handleSaveTemplate()`, `handleToggleFavorite()`, `handleToggleShare()`, `loadFavs()`, `loadShares()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 4`** (8 nodes): `templates-tab.tsx`, `formatToneLabel()`, `handleCreate()`, `handleDelete()`, `handleRefresh()`, `handleToneChange()`, `handleUse()`, `loadTemplates()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 10`** (5 nodes): `createClient()`, `updateSession()`, `supabase.ts`, `proxy()`, `proxy.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 18`** (3 nodes): `actions.ts`, `getOpenRouterClient()`, `initiateConversation()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 20`** (3 nodes): `page.tsx`, `generateMetadata()`, `getToneLabel()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 22`** (3 nodes): `sidebar-panel.tsx`, `fetchCounts()`, `handleFavsRefresh()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `createServer()` connect `Community 0` to `Community 1`, `Community 6`, `Community 7`, `Community 10`, `Community 11`, `Community 18`, `Community 20`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Why does `createAdmin()` connect `Community 1` to `Community 10`, `Community 12`, `Community 5`, `Community 7`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Why does `handleTranslate()` connect `Community 0` to `Community 2`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 31 inferred relationships involving `createServer()` (e.g. with `AdminLayout()` and `GET()`) actually correct?**
  _`createServer()` has 31 INFERRED edges - model-reasoned connections that need verification._
- **Are the 11 inferred relationships involving `trackEvent()` (e.g. with `POST()` and `POST()`) actually correct?**
  _`trackEvent()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **Are the 11 inferred relationships involving `createAdmin()` (e.g. with `AdminAnalyticsPage()` and `updateUserTier()`) actually correct?**
  _`createAdmin()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `POST()` (e.g. with `createServer()` and `checkRateLimit()`) actually correct?**
  _`POST()` has 5 INFERRED edges - model-reasoned connections that need verification._