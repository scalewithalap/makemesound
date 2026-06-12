# Graph Report - makemesound  (2026-06-12)

## Corpus Check
- 17 files · ~7,830 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 44 nodes · 45 edges · 8 communities detected
- Extraction: 64% EXTRACTED · 36% INFERRED · 0% AMBIGUOUS · INFERRED: 16 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]

## God Nodes (most connected - your core abstractions)
1. `createServer()` - 13 edges
2. `GET()` - 5 edges
3. `POST()` - 3 edges
4. `initiateConversation()` - 3 edges
5. `loginWithEmail()` - 3 edges
6. `signupWithEmail()` - 3 edges
7. `loginWithProvider()` - 3 edges
8. `proxy()` - 2 edges
9. `LandingPage()` - 2 edges
10. `getOpenRouterClient()` - 2 edges

## Surprising Connections (you probably didn't know these)
- `LandingPage()` --calls--> `createServer()`  [INFERRED]
  app\page.tsx → E:\Business Files\Developments\Projects\makemepolite\lib\supabase.ts
- `DashboardLayout()` --calls--> `createServer()`  [INFERRED]
  app\dashboard\layout.tsx → E:\Business Files\Developments\Projects\makemepolite\lib\supabase.ts
- `DashboardRootPage()` --calls--> `createServer()`  [INFERRED]
  app\dashboard\page.tsx → E:\Business Files\Developments\Projects\makemepolite\lib\supabase.ts
- `generateMetadata()` --calls--> `createServer()`  [INFERRED]
  app\dashboard\c\[id]\page.tsx → E:\Business Files\Developments\Projects\makemepolite\lib\supabase.ts
- `ConversationPage()` --calls--> `createServer()`  [INFERRED]
  app\dashboard\c\[id]\page.tsx → E:\Business Files\Developments\Projects\makemepolite\lib\supabase.ts

## Communities

### Community 0 - "Community 0"
Cohesion: 0.46
Nodes (6): GET(), createServer(), loginWithEmail(), loginWithProvider(), signOut(), signupWithEmail()

### Community 2 - "Community 2"
Cohesion: 0.4
Nodes (2): updateSession(), proxy()

### Community 3 - "Community 3"
Cohesion: 1.0
Nodes (2): getOpenRouterClient(), POST()

### Community 4 - "Community 4"
Cohesion: 1.0
Nodes (2): getOpenRouterClient(), initiateConversation()

### Community 5 - "Community 5"
Cohesion: 0.67
Nodes (2): ConversationPage(), generateMetadata()

### Community 8 - "Community 8"
Cohesion: 1.0
Nodes (1): LandingPage()

### Community 9 - "Community 9"
Cohesion: 1.0
Nodes (1): DashboardLayout()

### Community 10 - "Community 10"
Cohesion: 1.0
Nodes (1): DashboardRootPage()

## Knowledge Gaps
- **Thin community `Community 2`** (5 nodes): `supabase.ts`, `proxy.ts`, `createClient()`, `updateSession()`, `proxy()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 3`** (3 nodes): `route.ts`, `getOpenRouterClient()`, `POST()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 4`** (3 nodes): `getOpenRouterClient()`, `initiateConversation()`, `actions.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 5`** (3 nodes): `page.tsx`, `ConversationPage()`, `generateMetadata()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 8`** (2 nodes): `LandingPage()`, `page.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 9`** (2 nodes): `layout.tsx`, `DashboardLayout()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 10`** (2 nodes): `page.tsx`, `DashboardRootPage()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `createServer()` connect `Community 0` to `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 8`, `Community 9`, `Community 10`?**
  _High betweenness centrality (0.347) - this node is a cross-community bridge._
- **Why does `POST()` connect `Community 3` to `Community 0`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Why does `initiateConversation()` connect `Community 4` to `Community 0`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `createServer()` (e.g. with `LandingPage()` and `GET()`) actually correct?**
  _`createServer()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Are the 4 inferred relationships involving `GET()` (e.g. with `createServer()` and `loginWithEmail()`) actually correct?**
  _`GET()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `loginWithEmail()` (e.g. with `GET()` and `createServer()`) actually correct?**
  _`loginWithEmail()` has 2 INFERRED edges - model-reasoned connections that need verification._