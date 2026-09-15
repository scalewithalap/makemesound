# Graph Report - makemesound  (2026-09-16)

## Corpus Check
- 152 files · ~89,681 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .ico 1)

## Summary
- 699 nodes · 1676 edges · 53 communities (34 shown, 19 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.9)
- Token cost: 1,200 input · 850 output

## Community Hubs (Navigation)
- Landing Page & UI Components
- Workspace Modals & Dictionary
- Billing & Subscription Management
- User Administration & Profiles
- Dashboard Layout & Usage Metrics
- Authentication & Security Routes
- Checkout & Tier Processing
- Core Runtime Dependencies
- Project Metadata & Configuration
- UI Component Registry (shadcn)
- TypeScript Compiler Options
- Admin Operations & Analytics
- Admin Layout & User Export
- Multimodal Document Extraction
- AI Streaming & Prompting Pipeline
- Social Sharing & Outputs
- Root Application Layout & Theming
- Development Tooling & Linters
- Automated Email & Digest Delivery
- Streak Tracking & Gamification
- Streaks Database Schema
- Favorites Database Schema
- Shared Outputs Database Schema
- Admin Analytics Dashboard
- Login & Password Recovery
- Email Preferences Database Schema
- Analytics Events Database Schema
- Dictionary Database Schema
- Customer Portal Route
- NPM Build & Development Scripts
- Public Pricing Presentation
- Templates Database Schema
- Library Table Database Schema
- Document Parsing Dependencies
- Message Thread Growth Schema
- AI Agent Guidelines & SDD
- ESLint Configuration
- PostCSS Style Pipeline
- Model Context Protocol Integration
- TypeScript Strict Type Standards
- Conversations Data Store
- Security & RLS Architecture
- User Profile Entity
- User Account Entity
- User Identity Records
- Auth User References

## God Nodes (most connected - your core abstractions)
1. `cn()` - 97 edges
2. `createServer()` - 76 edges
3. `lucide-react` - 64 edges
4. `react` - 54 edges
5. `useToast()` - 34 edges
6. `buttonVariants` - 28 edges
7. `trackEvent()` - 28 edges
8. `createAdmin()` - 28 edges
9. `Button` - 25 edges
10. `Workspace()` - 22 edges

## Surprising Connections (you probably didn't know these)
- `Tiered Subscriptions & Upstash Sliding Rate Limiting` --references--> `TIER_LIMITS`  [INFERRED]
  README.md → lib/config/tier-limits.ts
- `Multi-Stream AI Generation Engine` --references--> `TierModelConfig`  [INFERRED]
  README.md → lib/ai/providers.ts
- `Humanized Writing Engine (Banned AI Slop Rules)` --implements--> `STATIC_HUMAN_SYSTEM_PROMPT`  [INFERRED]
  README.md → lib/ai/system-prompt.ts
- `Hardened Prompting Engine & Safety Guardrails` --implements--> `buildSystemPrompt()`  [INFERRED]
  README.md → lib/ai/system-prompt.ts
- `The Tone Matrix (105 Nuanced Tone Styles)` --implements--> `TONE_MATRIX`  [INFERRED]
  README.md → lib/config/tones.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **AI Prompting and Tone Transformation Pipeline** — readme_humanized_writing, readme_tone_matrix, lib_ai_system_prompt_static_human_system_prompt, lib_config_tones_tone_matrix [INFERRED 0.90]
- **Voice Dictation to Workspace Input Flow** — readme_voice_dictation, app_api_transcribe_route, components_dashboard_workspace_input_box [INFERRED 0.85]

## Communities (53 total, 19 thin omitted)

### Community 0 - "Landing Page & UI Components"
Cohesion: 0.05
Nodes (71): CheckoutSuccessPage(), DashboardError(), SettingsError(), ConversationError(), AboutPage(), metadata, metadata, MarketingLayout() (+63 more)

### Community 1 - "Workspace Modals & Dictionary"
Cohesion: 0.06
Nodes (53): AddDictionaryModal(), AddDictionaryModalProps, DICTIONARY_CATEGORIES, InsertTextConfirmModal(), InsertTextConfirmModalProps, PRESERVATION_PRESETS, ToneModal(), ToneModalProps (+45 more)

### Community 2 - "Billing & Subscription Management"
Cohesion: 0.06
Nodes (41): BillingLink(), BillingLinkProps, CancelFlow(), CancelFlowProps, REASONS, Conversation, SearchModal(), SearchModalProps (+33 more)

### Community 3 - "User Administration & Profiles"
Cohesion: 0.07
Nodes (36): updateUserTier(), AdminUsersPage(), dynamic, updateProfile(), AdminUserRecord, UsersClient(), UsersClientProps, Conversation (+28 more)

### Community 4 - "Dashboard Layout & Usage Metrics"
Cohesion: 0.10
Nodes (30): DashboardLayout(), DashboardRootPage(), metadata, metadata, SettingsPage(), ConversationPage(), generateMetadata(), PageProps (+22 more)

### Community 5 - "Authentication & Security Routes"
Cohesion: 0.10
Nodes (29): POST(), GET(), ActionResponse, deleteAccount(), exportUserData(), setNewPassword(), updatePassword(), loginWithEmail() (+21 more)

### Community 6 - "Checkout & Tier Processing"
Cohesion: 0.18
Nodes (20): POST(), VARIANT_TIER_MAP, DELETE(), GET(), POST(), PUT(), DELETE(), GET() (+12 more)

### Community 7 - "Core Runtime Dependencies"
Cohesion: 0.08
Nodes (26): dependencies, ai, @ai-sdk/openai, @base-ui/react, class-variance-authority, clsx, @google/genai, gsap (+18 more)

### Community 8 - "Project Metadata & Configuration"
Cohesion: 0.09
Nodes (22): name, overrides, postcss, private, version, @ai-sdk/openai, babel-plugin-react-compiler, @base-ui/react (+14 more)

### Community 9 - "UI Component Registry (shadcn)"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 10 - "TypeScript Compiler Options"
Cohesion: 0.10
Nodes (20): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+12 more)

### Community 11 - "Admin Operations & Analytics"
Cohesion: 0.16
Nodes (14): AdminDashboardPage(), CancelFeedback, ProfileRecord, downgradeUser(), LemonSqueezyWebhookPayload, POST(), upgradeUser(), alt (+6 more)

### Community 12 - "Admin Layout & User Export"
Cohesion: 0.14
Nodes (9): AdminLayout(), GET(), DELETE(), PATCH(), GET(), POST(), updateSession(), config (+1 more)

### Community 13 - "Multimodal Document Extraction"
Cohesion: 0.23
Nodes (11): extractTextFromImage(), SUPPORTED_TYPES, initiateConversation(), getCloudflareAIClient(), getGoogleGenAIClient(), getTitleModelConfig(), getVisionModelConfig(), TierModelConfig (+3 more)

### Community 14 - "AI Streaming & Prompting Pipeline"
Cohesion: 0.22
Nodes (11): mergeStreamsSequentially(), POST(), getTierModelConfig(), buildSystemPrompt(), STATIC_HUMAN_SYSTEM_PROMPT, TONE_MATRIX, checkRateLimit(), Humanized Writing Engine (Banned AI Slop Rules) (+3 more)

### Community 15 - "Social Sharing & Outputs"
Cohesion: 0.24
Nodes (9): generateMetadata(), getToneLabel(), MetadataShareRecord, PageShareRecord, SharedOutputPage(), SharedPageProps, TONE_NAMES, ImportButton() (+1 more)

### Community 16 - "Root Application Layout & Theming"
Cohesion: 0.22
Nodes (7): heading, metadata, RootLayout(), sans, ThemeProvider(), nextConfig, next

### Community 17 - "Development Tooling & Linters"
Cohesion: 0.20
Nodes (10): devDependencies, babel-plugin-react-compiler, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, @types/node, @types/react (+2 more)

### Community 18 - "Automated Email & Digest Delivery"
Cohesion: 0.39
Nodes (7): GET(), handleCron(), POST(), buildDigestHtml(), sendWeeklyDigest(), WeeklyDigestData, resend

### Community 19 - "Streak Tracking & Gamification"
Cohesion: 0.39
Nodes (6): POST(), consumeStreakFreeze(), getISOWeek(), getLocalDateString(), recordActivity(), StreakResult

### Community 20 - "Streaks Database Schema"
Cohesion: 0.29
Nodes (6): public.handle_new_user_streak, idx_streaks_user_id, on_profile_created_create_streak, public.streaks, auth, auth.users

### Community 21 - "Favorites Database Schema"
Cohesion: 0.32
Nodes (7): idx_favorites_message_id, idx_favorites_user_id, public.favorites, auth, auth.users, public, public.messages

### Community 22 - "Shared Outputs Database Schema"
Cohesion: 0.32
Nodes (7): idx_shared_outputs_slug, idx_shared_outputs_user_id, public.shared_outputs, auth, auth.users, public, public.messages

### Community 23 - "Admin Analytics Dashboard"
Cohesion: 0.38
Nodes (5): AdminAnalyticsPage(), dynamic, AnalyticsClient(), AnalyticsClientProps, LoggedEvent

### Community 24 - "Login & Password Recovery"
Cohesion: 0.47
Nodes (5): dynamic, renderError(), renderSuccess(), UnsubscribePage(), UnsubscribePageProps

### Community 25 - "Email Preferences Database Schema"
Cohesion: 0.33
Nodes (4): public.handle_new_user_email_prefs, on_profile_created_create_email_prefs, public.email_preferences, auth.users

### Community 26 - "Analytics Events Database Schema"
Cohesion: 0.53
Nodes (5): idx_analytics_event_type, idx_analytics_session, idx_analytics_user_time, public.analytics_events, auth.users

### Community 27 - "Dictionary Database Schema"
Cohesion: 0.53
Nodes (5): idx_dict_entries_starred, idx_dict_entries_user_id, idx_dict_user_word_unique, public.dictionary_entries, auth.users

### Community 28 - "Customer Portal Route"
Cohesion: 0.40
Nodes (3): POST(), GET(), @lemonsqueezy/lemonsqueezy.js

### Community 29 - "NPM Build & Development Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 30 - "Public Pricing Presentation"
Cohesion: 0.50
Nodes (3): dynamic, metadata, PricingPage()

### Community 31 - "Templates Database Schema"
Cohesion: 0.67
Nodes (3): idx_templates_user_id, public.templates, auth.users

### Community 32 - "Library Table Database Schema"
Cohesion: 0.67
Nodes (3): idx_library_user_id, public.library, auth.users

### Community 33 - "Document Parsing Dependencies"
Cohesion: 0.67
Nodes (3): POST(), mammoth, pdf-parse

## Knowledge Gaps
- **227 isolated node(s):** `metadata`, `metadata`, `dynamic`, `dynamic`, `metadata` (+222 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 281 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `lucide-react` connect `Landing Page & UI Components` to `Workspace Modals & Dictionary`, `Billing & Subscription Management`, `User Administration & Profiles`, `Dashboard Layout & Usage Metrics`, `Authentication & Security Routes`, `Project Metadata & Configuration`, `Admin Operations & Analytics`, `Admin Layout & User Export`, `Social Sharing & Outputs`, `Admin Analytics Dashboard`, `Login & Password Recovery`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Why does `react` connect `Landing Page & UI Components` to `Workspace Modals & Dictionary`, `Billing & Subscription Management`, `User Administration & Profiles`, `Dashboard Layout & Usage Metrics`, `Authentication & Security Routes`, `Project Metadata & Configuration`, `Social Sharing & Outputs`, `Root Application Layout & Theming`, `Admin Analytics Dashboard`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Why does `createServer()` connect `Checkout & Tier Processing` to `Landing Page & UI Components`, `Document Parsing Dependencies`, `User Administration & Profiles`, `Dashboard Layout & Usage Metrics`, `Authentication & Security Routes`, `Admin Layout & User Export`, `Multimodal Document Extraction`, `AI Streaming & Prompting Pipeline`, `Social Sharing & Outputs`, `Streak Tracking & Gamification`, `Customer Portal Route`, `Public Pricing Presentation`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **What connects `metadata`, `metadata`, `dynamic` to the rest of the system?**
  _227 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Landing Page & UI Components` be split into smaller, more focused modules?**
  _Cohesion score 0.05012285012285012 - nodes in this community are weakly interconnected._
- **Should `Workspace Modals & Dictionary` be split into smaller, more focused modules?**
  _Cohesion score 0.057692307692307696 - nodes in this community are weakly interconnected._
- **Should `Billing & Subscription Management` be split into smaller, more focused modules?**
  _Cohesion score 0.05513784461152882 - nodes in this community are weakly interconnected._