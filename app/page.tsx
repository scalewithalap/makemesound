import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Zap,
  History,
  ChevronRight,
} from "lucide-react";
import { createServer } from "@/lib/supabase";

export default async function LandingPage() {
  // Check session to toggle CTA destinations
  let user = null;
  try {
    const supabase = await createServer();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    // Suppress error in case Supabase is not fully configured yet
  }

  const ctaRoute = user ? "/dashboard" : "/login";
  const ctaLabel = user ? "Go to Dashboard" : "Get Started - It's Free";

  return (
    <div className="relative min-h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden flex flex-col justify-between">
      {/* Mesh gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-radial-gradient from-violet-900/20 via-indigo-950/5 to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-48 left-1/4 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Header / Navbar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-zinc-900/60">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-linear-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/10">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-linear-to-r from-zinc-50 to-zinc-300 bg-clip-text text-transparent">
            {process.env.NEXT_PUBLIC_SITE_URL?.replace(/^https?:\/\//, "")}
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Link
            href="/pricing"
            className="text-sm font-medium text-zinc-450 hover:text-zinc-100 transition-colors"
          >
            Pricing
          </Link>
          <Link
            href={ctaRoute}
            className="px-4 py-2 text-sm font-medium border border-zinc-800 hover:border-zinc-700 bg-zinc-900/40 hover:bg-zinc-900/80 rounded-xl transition-all flex items-center gap-1.5"
          >
            {user ? "Dashboard" : "Sign In"}
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto px-6 py-20 text-center">
        {/* Banner Announcement */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/80 border border-zinc-800/80 text-xs text-zinc-300 mb-8 backdrop-blur-sm">
          <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
          <span>Dynamic text and voice transformations powered by AI.</span>
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6 max-w-4xl bg-linear-to-b from-zinc-50 via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
          Rewrite your text drafts into <br />
          <span className="bg-linear-to-r from-violet-400 via-indigo-300 to-violet-400 bg-clip-text text-transparent">
            any voice and tone instantly
          </span>
        </h1>

        {/* Description */}
        <p className="text-zinc-400 text-lg sm:text-xl max-w-2xl mb-10 leading-relaxed">
          Pivoting your messaging style is now effortless. Turn any raw draft or
          email into professional diplomacy, playful banter, casual cool,
          romantic warmth, or brutally honest clarity.
        </p>

        {/* CTA Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-16">
          <Link
            href={ctaRoute}
            className="w-full sm:w-auto h-12 px-8 bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium rounded-xl shadow-lg shadow-violet-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            {ctaLabel}
            <ChevronRight className="w-4 h-4" />
          </Link>
          <a
            href="#preview"
            className="w-full sm:w-auto h-12 px-8 border border-zinc-800 hover:border-zinc-700 bg-zinc-900/40 hover:bg-zinc-900/60 rounded-xl transition-all flex items-center justify-center gap-2 text-zinc-300"
          >
            See Examples
          </a>
        </div>

        {/* Before & After Interactive Preview */}
        <section
          id="preview"
          className="w-full max-w-4xl bg-zinc-900/40 backdrop-blur-md border border-zinc-800/80 rounded-2xl p-6 sm:p-8 shadow-2xl text-left mb-24 transition-all"
        >
          <div className="flex items-center justify-between border-b border-zinc-800/60 pb-4 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 rounded-full bg-red-500/80" />
              <div className="w-3.5 h-3.5 rounded-full bg-yellow-500/80" />
              <div className="w-3.5 h-3.5 rounded-full bg-green-500/80" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Live Preview Panel
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Input Side (Angry/Raw) */}
            <div className="space-y-3">
              <span className="px-2.5 py-1 rounded bg-red-950/40 border border-red-800/20 text-red-400 text-xs font-semibold uppercase tracking-wider">
                Raw Input
              </span>
              <div className="w-full min-h-[140px] p-4 bg-zinc-950/80 border border-zinc-800 rounded-xl text-zinc-400 text-sm leading-relaxed font-heading select-none">
                "I've told you three times already. I'm not going to keep
                repeating myself. Do your job so we can launch this."
              </div>
            </div>

            {/* Output Side (Polite / Cool / Flirty etc.) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded bg-indigo-950/40 border border-indigo-800/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
                  Transformed Output (Cool Tone)
                </span>
              </div>
              <div className="w-full min-h-[140px] p-4 bg-linear-to-tr from-violet-950/20 to-indigo-950/20 border border-violet-800/40 rounded-xl text-zinc-100 text-sm leading-relaxed font-sans shadow-inner">
                "Let's sync up on those open items so we can get this launch
                across the finish line. Let me know what you need on your end."
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full text-left">
          {/* Card 1 */}
          <div className="p-6 bg-zinc-900/30 border border-zinc-900 hover:border-zinc-800 rounded-xl transition-all">
            <div className="w-10 h-10 rounded-lg bg-violet-600/10 flex items-center justify-center text-violet-400 mb-4 border border-violet-800/20">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-zinc-200 mb-2">
              Instant Transformations
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Translate your text immediately with dynamic streaming responses,
              ready to copy to your clipboard.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-6 bg-zinc-900/30 border border-zinc-900 hover:border-zinc-800 rounded-xl transition-all">
            <div className="w-10 h-10 rounded-lg bg-violet-600/10 flex items-center justify-center text-violet-400 mb-4 border border-violet-800/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-zinc-200 mb-2">
              6 Diverse Tones
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Select tailored presets like Polite, Flirty, Cool, Romantic,
              Angry, or Rude to fit your exact context and emotional delivery.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-6 bg-zinc-900/30 border border-zinc-900 hover:border-zinc-800 rounded-xl transition-all">
            <div className="w-10 h-10 rounded-lg bg-violet-600/10 flex items-center justify-center text-violet-400 mb-4 border border-violet-800/20">
              <History className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-zinc-200 mb-2">
              Secure Search History
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Track your past transformations with automatic group
              categorization, title generation, and database sync.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between border-t border-zinc-900/60 text-zinc-500 text-xs">
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6">
          <p>
            &copy; {new Date().getFullYear()} {process.env.NEXT_PUBLIC_APP_NAME}
            . All rights reserved.
          </p>
          {process.env.NEXT_PUBLIC_LEMONSQUEEZY_AFFILIATE_SIGNUP_URL && (
            <a
              href={process.env.NEXT_PUBLIC_LEMONSQUEEZY_AFFILIATE_SIGNUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-350 transition-colors font-medium"
            >
              Affiliate Program
            </a>
          )}
        </div>
        <p className="mt-2 sm:mt-0">Built with 💖 by Scale with Alap.</p>
      </footer>
    </div>
  );
}
