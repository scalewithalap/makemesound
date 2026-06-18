# Graph Report - makemesound  (2026-06-18)

## Corpus Check
- 114 files · ~65,589 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 328 nodes · 354 edges · 18 communities detected
- Extraction: 68% EXTRACTED · 32% INFERRED · 0% AMBIGUOUS · INFERRED: 114 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 26|Community 26]]

## God Nodes (most connected - your core abstractions)
1. `createServer()` - 47 edges
2. `trackEvent()` - 15 edges
3. `createAdmin()` - 13 edges
4. `GET()` - 11 edges
5. `POST()` - 10 edges
6. `GET()` - 9 edges
7. `GET()` - 7 edges
8. `deleteAccount()` - 6 edges
9. `loginWithEmail()` - 6 edges
10. `signupWithEmail()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `createServer()`  [INFERRED]
  app\api\dictionary\route.ts → lib\db\supabase.ts
- `GET()` --calls--> `createServer()`  [INFERRED]
  app\api\share\route.ts → lib\db\supabase.ts
- `DELETE()` --calls--> `createServer()`  [INFERRED]
  app\api\share\route.ts → lib\db\supabase.ts
- `GET()` --calls--> `fetchUserTier()`  [INFERRED]
  app\api\user\export\route.ts → components\dashboard\dictionary-tab.tsx
- `generateMetadata()` --calls--> `createServer()`  [INFERRED]
  app\dashboard\c\[id]\page.tsx → lib\db\supabase.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.07
Nodes (35): AdminLayout(), GET(), POST(), GET(), handleTranslate(), createServer(), POST(), GET() (+27 more)

### Community 1 - "Community 1"
Cohesion: 0.1
Nodes (19): trackEvent(), AdminAnalyticsPage(), POST(), createAdmin(), DELETE(), GET(), POST(), PUT() (+11 more)

### Community 2 - "Community 2"
Cohesion: 0.12
Nodes (2): handleFavsRefresh(), loadFavs()

### Community 3 - "Community 3"
Cohesion: 0.18
Nodes (2): fetchCounts(), handleFavsRefresh()

### Community 4 - "Community 4"
Cohesion: 0.2
Nodes (6): DashboardLayout(), DashboardRootPage(), ConversationPage(), generateMetadata(), getStreakData(), SettingsPage()

### Community 5 - "Community 5"
Cohesion: 0.22
Nodes (3): fetchUserTier(), handleCloseForm(), handleSubmit()

### Community 6 - "Community 6"
Cohesion: 0.31
Nodes (5): trackEventClient(), handleAcceptOffer(), handleClose(), handleFinalCancel(), handleReasonContinue()

### Community 8 - "Community 8"
Cohesion: 0.29
Nodes (2): handleRefresh(), loadTemplates()

### Community 9 - "Community 9"
Cohesion: 0.43
Nodes (5): checkRateLimit(), buildSystemPrompt(), getOpenRouterClient(), mergeStreamsSequentially(), POST()

### Community 10 - "Community 10"
Cohesion: 0.43
Nodes (5): buildDigestHtml(), sendWeeklyDigest(), GET(), handleCron(), POST()

### Community 12 - "Community 12"
Cohesion: 0.5
Nodes (4): DELETE(), generateSlug(), GET(), POST()

### Community 13 - "Community 13"
Cohesion: 0.4
Nodes (1): handleSaveProfile()

### Community 15 - "Community 15"
Cohesion: 0.4
Nodes (2): updateSession(), proxy()

### Community 16 - "Community 16"
Cohesion: 0.83
Nodes (3): renderError(), renderSuccess(), UnsubscribePage()

### Community 18 - "Community 18"
Cohesion: 0.83
Nodes (3): handleToggleMarketing(), handleToggleWeekly(), savePreferences()

### Community 22 - "Community 22"
Cohesion: 0.83
Nodes (3): handleToggleMarketing(), handleToggleWeekly(), savePreferences()

### Community 24 - "Community 24"
Cohesion: 1.0
Nodes (2): getOpenRouterClient(), initiateConversation()

### Community 26 - "Community 26"
Cohesion: 1.0
Nodes (2): generateMetadata(), getToneLabel()

## Knowledge Gaps
- **Thin community `Community 2`** (18 nodes): `workspace.tsx`, `handleCopy()`, `handleFavsRefresh()`, `handleGenerateMore()`, `handleLoadTemplate()`, `handleOnboardingDismissed()`, `handleOpenUpgradeModal()`, `handleParentToneChange()`, `handlePickVariation()`, `handlePushToast()`, `handleQuickAddToDictionary()`, `handleRegenerate()`, `handleSelection()`, `handleTabChange()`, `handleToggleFavorite()`, `handleToggleShare()`, `loadFavs()`, `loadShares()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 3`** (12 nodes): `sidebar-panel.tsx`, `cn()`, `fetchCounts()`, `handleDelete()`, `handleFavsRefresh()`, `handleGlobalClick()`, `handleSaveRename()`, `handleTouchEnd()`, `handleTouchMove()`, `handleTouchStart()`, `handleUndo()`, `startRename()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 8`** (8 nodes): `templates-tab.tsx`, `formatToneLabel()`, `handleCreate()`, `handleDelete()`, `handleRefresh()`, `handleToneChange()`, `handleUse()`, `loadTemplates()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 13`** (5 nodes): `profile-section.tsx`, `getInitials()`, `handleAvatarClick()`, `handleFileChange()`, `handleSaveProfile()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 15`** (5 nodes): `createClient()`, `updateSession()`, `supabase.ts`, `proxy()`, `proxy.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 24`** (3 nodes): `actions.ts`, `getOpenRouterClient()`, `initiateConversation()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 26`** (3 nodes): `page.tsx`, `generateMetadata()`, `getToneLabel()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `createServer()` connect `Community 0` to `Community 1`, `Community 4`, `Community 9`, `Community 12`, `Community 15`, `Community 24`, `Community 26`?**
  _High betweenness centrality (0.146) - this node is a cross-community bridge._
- **Why does `createAdmin()` connect `Community 1` to `Community 0`, `Community 4`, `Community 10`, `Community 15`, `Community 16`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Why does `handleTranslate()` connect `Community 0` to `Community 2`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Are the 46 inferred relationships involving `createServer()` (e.g. with `MarketingLayout()` and `LandingPage()`) actually correct?**
  _`createServer()` has 46 INFERRED edges - model-reasoned connections that need verification._
- **Are the 14 inferred relationships involving `trackEvent()` (e.g. with `POST()` and `POST()`) actually correct?**
  _`trackEvent()` has 14 INFERRED edges - model-reasoned connections that need verification._
- **Are the 12 inferred relationships involving `createAdmin()` (e.g. with `AdminAnalyticsPage()` and `updateUserTier()`) actually correct?**
  _`createAdmin()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Are the 10 inferred relationships involving `GET()` (e.g. with `DELETE()` and `POST()`) actually correct?**
  _`GET()` has 10 INFERRED edges - model-reasoned connections that need verification._