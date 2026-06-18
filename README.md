# Make Me Sound (makemesound.xyz)

**Make Me Sound** is an advanced AI-powered communication copilot built to help you say exactly what you mean, with perfect linguistic nuance. Powered by cutting-edge streaming language models via OpenRouter, it instantly translates your raw drafts into 30 sophisticated tone variations. With a striking Neo-Brutalist design, lightning-fast multi-stream interactions, and robust privacy, Make Me Sound gives you absolute control over your voice.

---

## ✨ Core Features & Architecture

### 🧠 The Tone Matrix (30 Nuanced Styles)

Forget basic "formal" or "casual" settings. Make Me Sound features a deeply engineered prompt matrix with 6 core categories, each containing 5 specific sub-variants:

- **Polite:** Positive, Negative (deference), Off-Record, Diplomatic, and Deference.
- **Flirty:** Banter, Tease, Bold, Charm, and Innuendo.
- **Cool:** Casual, Detached, Modern, Understated, and Sleek.
- **Romantic:** Vulnerable, Warmth, Devotion, Poetic, and Intimacy.
- **Angry:** Urgent, Boundary-setting, Disappointed, Cold, and Warning.
- **Rude:** Brutally Honest, Blunt, No Filter, Sarcasm, and Dismissal.

### ⚡ Multi-Stream AI Engine

- **Parallel Generation:** Depending on your subscription tier (Free, Silver, Gold), the engine streams 2 to 3 distinct variations of your text simultaneously using sequential stream merging.
- **Sub-400ms Response:** Direct streaming APIs ensure your transformations appear in real-time, instantly ready to copy.
- **Model Fallbacks:** Robust fallback architecture ensures high availability through OpenRouter.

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

Make Me Sound is expanding beyond the web dashboard to become an omnipresent communication tool. Our upcoming ecosystem includes:

- 📱 **Mobile Apps (iOS & Android):** Carry your customized AI tones with you on the go.
- 💻 **Desktop Apps (macOS & Windows):** Native, system-wide integrations for deep productivity.
- 🧩 **Browser Extensions:** Instantly transform and translate text **from any textarea within any app or website**. Whether you're composing an email in Gmail, chatting on Discord, or writing a post on X/Twitter—Make Me Sound will be right at your cursor.

---

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router) / React 19
- **Styling:** Tailwind CSS v4 & custom Neo-Brutalist themes
- **AI Integration:** Vercel AI SDK & OpenRouter (OpenAI-compatible)
- **Database & Auth:** Supabase (SSR Auth, Postgres, Storage, RLS)
- **Rate Limiting:** Upstash Redis
- **Payments:** Lemonsqueezy
- **UI Components:** Lucide Icons, Shadcn-inspired custom elements
