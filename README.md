# Make Me Sound — Send Messages Without Overthinking. (makemesound.xyz)

**Make Me Sound** is an AI-powered communication copilot built to help you stop overthinking and just send. Powered by cutting-edge streaming language models via Google AI Studio with Cloudflare AI Gateway fallback resilience and Deepgram voice transcription, it instantly translates your raw drafts into 105 sophisticated tone variations. With a striking Neo-Brutalist design, lightning-fast multi-stream interactions, and robust privacy, Make Me Sound gives you absolute control over your voice.

---

## ✨ Core Features & Architecture

### 🚫 100% Humanized Writing (We Hate AI Slop)

Generic AI tools sound like robotic corporate brochures filled with bloated buzzwords and empty puffery. Make Me Sound is built from the ground up to produce **authentic human writing**:
- **Banned AI Tell-Words:** Strictly prohibits over 28 hallmark AI cliché terms (`delve`, `tapestry`, `testament`, `underscore`, `vibrant`, `pivotal`, `crucial`, `robust`, `landscape`, `interplay`, `foster`, `showcase`, `nestled`, `boasts`, etc.).
- **No Promotional Puffery:** Strips hollow modifiers (`revolutionary`, `paramount`, `dynamic`) and replaces them with concrete, direct verbs.
- **Natural Human Punctuation:** Bans unnatural em dashes (`—`) and en dashes (`–`) in transformed output.
- **Zero Trailing Participle Fluff:** Eliminates robotic trailing `-ing` clauses (`...ensuring alignment across all stakeholders`).
- **Google Implicit Prefix Caching:** Uses a static invariant prefix (>4,100 tokens) with 15 rich domain examples, unlocking Google Gemini's 75% prompt cache discount.

### 🧠 The Tone Matrix (105 Nuanced Styles)

Forget basic "formal" or "casual" settings. Make Me Sound features a deeply engineered prompt matrix with 15 core categories, each containing 7 specific sub-variants:

- **Angry:** Urgent Dissatisfaction, Firm Boundary, Disappointed Assertive, Cold Frustration, Stern Warning, Fed Up Exhaustion, and Betrayed Trust.
- **Apologetic:** Heartfelt Apology, Full Accountability, Relationship Repair, Deep Regret, Making Amends, Humble Acknowledgment, and Olive Branch.
- **Confident:** Leadership Presence, Decisive Authority, Unshakeable Poise, Motivational Energy, Commanding Clarity, Quiet Self-Assurance, and Visionary Conviction.
- **Cool:** Effortlessly Casual, Detached Calm, Modern Vibe, Relaxed Understated, Sleek Confident, Nonchalant Ease, and Retro Cool.
- **Empathetic:** Emotional Validation, Gentle Comfort, Active Listening, Uplifting Encouragement, Deep Understanding, Protective Nurturing, and Shared Solidarity.
- **Flirty:** Playful Banter, Subtle Teasing, Bold Confidence, Warm Charm, Witty Innuendo, Alluring Mystery, and Smooth Compliment.
- **Humorous:** Sharp Wit, Self-Deprecating, Absurdist Comedy, Observational Humor, Punny Wordplay, Deadpan Delivery, and Wholesome Funny.
- **Legal:** Contractual Precision, Formal Notice, Compliance Advisory, Dispute Resolution, Rights Assertion, Liability Shield, and Due Diligence.
- **Mysterious:** Enigmatic Allure, Cryptic Intrigue, Suspenseful Tension, Elusive Vagueness, Dark Mystique, Philosophical Depth, and Conspiratorial Whisper.
- **Persuasive:** Compelling Argument, Urgency Driver, Social Proof, Narrative Hook, Logical Appeal, Emotional Appeal, and Closing the Deal.
- **Polite:** Positive Politeness, Negative Politeness, Off-Record Politeness, Diplomatic Buffering, Respectful Deference, Gracious Courtesy, and Appreciative Warmth.
- **Professional:** Executive Brief, Client-Facing, Peer Collaboration, Upward Communication, Constructive Feedback, Meeting Follow-Up, and Stakeholder Update.
- **Romantic:** Deep Vulnerability, Affectionate Warmth, Passionate Devotion, Poetic Softness, Sweet Intimacy, Aching Longing, and Playful Romance.
- **Rude:** Brutally Honest, Completely Blunt, No Filter, Dry Sarcasm, Curt Dismissal, Condescending Patience, and Passive Aggressive.
- **Warm:** Genuinely Friendly, Cheerful Encouragement, Heartfelt Gratitude, Open & Welcoming, Steadfast Support, Nostalgic Tenderness, and Joyful Celebration.

### 🛡️ Hardened Prompting Engine & Safety Guardrails

To power these nuanced tones securely, the translation pipeline employs a multi-layered, reinforced system prompt structure:

- **Role Lock:** Prevents prompt injections, system prompt leakages, and conversational distractions. The engine strictly functions as a single-purpose translator.
- **Linguistic Safety Boundaries:** Built-in safeguards that block threats of violence, harassment, hate speech, or explicit content across all categories (including rude and angry variants).
- **Format Constraints:** Strict output rules enforcing direct, plain-text replacements with no added quotation marks, introductory preamble, or explanatory commentary.
- **Custom Dictionary Enforcement:** Integrates the user's custom dictionary in real time, automatically preserving brand terms, correcting common typos, or applying specific terminology rules.

### ⚡ Multi-Stream AI Engine

- **Parallel Generation:** Depending on your subscription tier (Free, Silver, Gold), the engine streams 2 to 3 distinct variations of your text simultaneously using sequential stream merging.
- **Sub-400ms Response:** Direct streaming APIs ensure your transformations appear in real-time, instantly ready to copy.
- **Model Fallbacks:** Robust fallback architecture ensures high availability through Cloudflare AI Gateway.

### 🎨 Elegant Workspace & Dashboard

- **Interactive Stacked Variations:** View transformation results in a dynamic, 3D card deck layout that lets you seamlessly cycle through generated options.
- **Keyboard Shortcuts Engine:** Power-user friendly with global hotkeys:
  - `Ctrl/Cmd + Enter`: Submit transformation
  - `Ctrl/Cmd + N`: Start a new draft
  - `Ctrl/Cmd + K`: Focus search
  - `?`: Toggle shortcuts cheat-sheet

### 🔐 Security & Privacy-First Architecture

- **Supabase Authentication:** Multi-Provider SSO (Google, Discord, Facebook) alongside secure Email/Password. Lockout protection prevents you from unlinking your last login method.
- **Row Level Security (RLS):** Your drafts are secured exclusively to your user ID within the Supabase Postgres database.
- **Data Autonomy:** One-click full JSON export of your workspace (conversations, templates, streaks) and immediate, cascading account deletion.

### 📊 Billing, Streaks & Rate Limiting

- **Tiered Subscriptions (Lemonsqueezy):** Dynamic character and daily message limits depending on Free, Silver, or Gold plans.
- **Upstash Redis Rate Limiting:** Advanced sliding-window rate limiters actively prevent API abuse.
- **Streak Tracking Engine:** Gamified analytics that track your longest transformation streaks, milestone days, and apply "streak freezes" to keep you motivated.

### 🗂️ Conversation Management

- **Smart History & Auto-Save:** All transformations sync to your account. Unfinished drafts are auto-saved locally.
- **Soft Deletions:** Deleting a thread triggers an optimistic 5-second countdown with an "Undo" toast before permanent removal.

---

## 🚀 The Future: Everywhere You Type

Make Me Sound is expanding beyond the web dashboard to become an omnipresent communication tool. We are currently working on a multi-platform ecosystem to bring your customized voice wherever you type:

| Platform Surface               | Technical Implementation                   | How It Functions for the User                                                                                                                                                                                                                                             |
| :----------------------------- | :----------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Web Dashboard**              | Next.js 16, TypeScript, Tailwind, Supabase | The central configuration hub. Handles billing checkout management, user libraries, account profiles, and full-screen text/file processing.                                                                                                                               |
| **Desktop App (Mac & Win)**    | Tauri v2 (Rust Webview Wrapper)            | **Global Floating Toolbox:** Triggered via system-wide hotkey (`Alt/Option + Space`). Appears directly over the active cursor position, reads the clipboard, processes the chosen tone in 1 click, and auto-pastes it back into any desktop application.                  |
| **Browser Extension**          | WXT Framework (React/TS)                   | **Inline Text Filter:** Right-click context menus integrated directly into web inputs (Slack Web, Gmail, Twitter) to replace highlighted text without switching tabs.                                                                                                     |
| **Mobile App (iOS & Android)** | React Native / Expo Container App          | Serves as the mobile onboarding, history library reader, and account authentication portal.                                                                                                                                                                               |
| **Mobile Integration**         | Native Extensions (Swift / Kotlin)         | **System-Wide Keyboard Extension:** Bundled inside the mobile container app. Houses the Tone matrix, dictation mic, and file uploads directly inside the system keyboard tray, bypassing iOS/Android security overlay sandboxes. Safe for iOS's strict 48MB memory limit. |

---

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router) / React 19
- **Styling:** Tailwind CSS v4 & custom Neo-Brutalist themes
- **AI Integration:** Google GenAI SDK (@google/genai), Vercel AI SDK (@ai-sdk/openai), Cloudflare AI Gateway, Deepgram
- **Database & Auth:** Supabase (SSR Auth, Postgres, Storage, RLS)
- **Rate Limiting:** Upstash Redis
- **Payments:** Lemonsqueezy
- **UI Components:** Lucide Icons, Shadcn-inspired custom elements, and decoupled style configuration (`tone-styles.tsx`)
