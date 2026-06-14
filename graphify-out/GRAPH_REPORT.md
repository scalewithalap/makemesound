# Graph Report - makemesound  (2026-06-15)

## Corpus Check
- 104 files · ~53,085 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 301 nodes · 330 edges · 15 communities detected
- Extraction: 68% EXTRACTED · 32% INFERRED · 0% AMBIGUOUS · INFERRED: 106 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 23|Community 23]]

## God Nodes (most connected - your core abstractions)
1. `createServer()` - 43 edges
2. `createAdmin()` - 13 edges
3. `trackEvent()` - 12 edges
4. `GET()` - 10 edges
5. `POST()` - 9 edges
6. `GET()` - 9 edges
7. `GET()` - 7 edges
8. `deleteAccount()` - 6 edges
9. `loginWithEmail()` - 6 edges
10. `signupWithEmail()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `createServer()`  [INFERRED]
  app\api\share\route.ts → lib\db\supabase.ts
- `DELETE()` --calls--> `createServer()`  [INFERRED]
  app\api\share\route.ts → lib\db\supabase.ts
- `MarketingLayout()` --calls--> `createServer()`  [INFERRED]
  app\(marketing)\layout.tsx → lib\db\supabase.ts
- `LandingPage()` --calls--> `createServer()`  [INFERRED]
  app\(marketing)\page.tsx → lib\db\supabase.ts
- `PricingPage()` --calls--> `createServer()`  [INFERRED]
  app\(marketing)\pricing\page.tsx → lib\db\supabase.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.08
Nodes (28): AdminLayout(), GET(), POST(), GET(), DashboardLayout(), handleTranslate(), createServer(), GET() (+20 more)

### Community 1 - "Community 1"
Cohesion: 0.08
Nodes (20): trackEvent(), AdminAnalyticsPage(), POST(), DashboardRootPage(), createAdmin(), POST(), downgradeUser(), POST() (+12 more)

### Community 2 - "Community 2"
Cohesion: 0.09
Nodes (9): handleRefresh(), handleToneChange(), loadTemplates(), handleFavsRefresh(), handleLoadTemplate(), handleParentToneChange(), handleRegenerate(), loadFavs() (+1 more)

### Community 3 - "Community 3"
Cohesion: 0.12
Nodes (9): POST(), deleteAccount(), setNewPassword(), updatePassword(), updateProfile(), handleDeleteAccount(), handleExport(), handleSaveProfile() (+1 more)

### Community 4 - "Community 4"
Cohesion: 0.2
Nodes (2): fetchCounts(), handleFavsRefresh()

### Community 5 - "Community 5"
Cohesion: 0.31
Nodes (5): trackEventClient(), handleAcceptOffer(), handleClose(), handleFinalCancel(), handleReasonContinue()

### Community 7 - "Community 7"
Cohesion: 0.43
Nodes (5): buildDigestHtml(), sendWeeklyDigest(), GET(), handleCron(), POST()

### Community 8 - "Community 8"
Cohesion: 0.47
Nodes (4): checkRateLimit(), getOpenRouterClient(), mergeStreamsSequentially(), POST()

### Community 11 - "Community 11"
Cohesion: 0.4
Nodes (2): updateSession(), proxy()

### Community 12 - "Community 12"
Cohesion: 0.5
Nodes (4): DELETE(), generateSlug(), GET(), POST()

### Community 14 - "Community 14"
Cohesion: 0.83
Nodes (3): renderError(), renderSuccess(), UnsubscribePage()

### Community 16 - "Community 16"
Cohesion: 0.83
Nodes (3): handleToggleMarketing(), handleToggleWeekly(), savePreferences()

### Community 19 - "Community 19"
Cohesion: 0.83
Nodes (3): handleToggleMarketing(), handleToggleWeekly(), savePreferences()

### Community 21 - "Community 21"
Cohesion: 1.0
Nodes (2): getOpenRouterClient(), initiateConversation()

### Community 23 - "Community 23"
Cohesion: 1.0
Nodes (2): generateMetadata(), getToneLabel()

## Knowledge Gaps
- **Thin community `Community 4`** (11 nodes): `sidebar-panel.tsx`, `fetchCounts()`, `handleDelete()`, `handleFavsRefresh()`, `handleGlobalClick()`, `handleSaveRename()`, `handleTouchEnd()`, `handleTouchMove()`, `handleTouchStart()`, `handleUndo()`, `startRename()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 11`** (5 nodes): `createClient()`, `updateSession()`, `supabase.ts`, `proxy()`, `proxy.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 21`** (3 nodes): `actions.ts`, `getOpenRouterClient()`, `initiateConversation()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 23`** (3 nodes): `page.tsx`, `generateMetadata()`, `getToneLabel()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `createServer()` connect `Community 0` to `Community 1`, `Community 3`, `Community 8`, `Community 11`, `Community 12`, `Community 21`, `Community 23`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **Why does `handleTranslate()` connect `Community 0` to `Community 2`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Why does `createAdmin()` connect `Community 1` to `Community 3`, `Community 11`, `Community 14`, `Community 7`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Are the 42 inferred relationships involving `createServer()` (e.g. with `MarketingLayout()` and `LandingPage()`) actually correct?**
  _`createServer()` has 42 INFERRED edges - model-reasoned connections that need verification._
- **Are the 12 inferred relationships involving `createAdmin()` (e.g. with `AdminAnalyticsPage()` and `updateUserTier()`) actually correct?**
  _`createAdmin()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Are the 11 inferred relationships involving `trackEvent()` (e.g. with `POST()` and `POST()`) actually correct?**
  _`trackEvent()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **Are the 9 inferred relationships involving `GET()` (e.g. with `DELETE()` and `POST()`) actually correct?**
  _`GET()` has 9 INFERRED edges - model-reasoned connections that need verification._