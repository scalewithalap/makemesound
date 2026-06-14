import { notFound } from "next/navigation";
import Link from "next/link";
import { createServer, createAdmin } from "@/lib/db/supabase";
import { Sparkles, ArrowRight } from "lucide-react";
import ImportButton from "@/components/share/import-button";
import { trackEvent } from "@/lib/analytics";

interface SharedPageProps {
  params: Promise<{ slug: string }>;
}

const TONE_NAMES: Record<string, string> = {
  polite_positive: "Positive Politeness",
  polite_negative: "Negative Politeness",
  polite_off_record: "Off-Record Politeness",
  polite_diplomatic: "Diplomatic Buffering",
  polite_deference: "Respectful Deference",
  flirty_banter: "Playful Banter",
  flirty_tease: "Subtle Teasing",
  flirty_bold: "Bold Confidence",
  flirty_charm: "Warm Charm",
  flirty_innuendo: "Witty Innuendo",
  cool_casual: "Effortlessly Casual",
  cool_detached: "Detached Calm",
  cool_modern: "Modern Vibe",
  cool_understated: "Relaxed Understated",
  cool_sleek: "Sleek Confident",
  romantic_vulnerable: "Deep Vulnerability",
  romantic_warmth: "Affectionate Warmth",
  romantic_devotion: "Passionate Devotion",
  romantic_poetic: "Poetic Softness",
  romantic_intimacy: "Sweet Intimacy",
  angry_urgent: "Urgent Dissatisfaction",
  angry_boundary: "Firm Boundary",
  angry_disappointed: "Disappointed Assertive",
  angry_cold: "Cold Frustration",
  angry_warning: "Stern Warning",
  rude_honest: "Brutally Honest",
  rude_blunt: "Completely Blunt",
  rude_no_filter: "No Filter",
  rude_sarcasm: "Dry Sarcasm",
  rude_dismissal: "Curt Dismissal",
};

function getToneLabel(tone: string) {
  return TONE_NAMES[tone.toLowerCase()] || tone;
}

interface MetadataShareRecord {
  messages: {
    raw_text: string;
    polite_text: string;
    tone_setting: string;
  } | null;
}

export async function generateMetadata({ params }: SharedPageProps) {
  try {
    const { slug } = await params;
    const supabase = await createServer();
    const { data: share } = await supabase
      .from("shared_outputs")
      .select("*, messages(raw_text, polite_text, tone_setting)")
      .eq("share_slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    const typedShare = share as unknown as MetadataShareRecord | null;

    if (!typedShare || !typedShare.messages) {
      return {
        title: `Shared Message - ${process.env.NEXT_PUBLIC_APP_NAME}`,
        description:
          "Transform your raw thoughts into beautifully tuned messages.",
      };
    }

    const toneLabel = getToneLabel(typedShare.messages.tone_setting);
    return {
      title: `Polished in ${toneLabel} Tone - ${process.env.NEXT_PUBLIC_APP_NAME}`,
      description: `See how this raw text was transformed into a polished, professional ${toneLabel} message.`,
    };
  } catch {
    return {
      title: `Shared Message - ${process.env.NEXT_PUBLIC_APP_NAME}`,
      description:
        "Transform your raw thoughts into beautifully tuned messages.",
    };
  }
}

interface PageShareRecord {
  id: string;
  message_id: string;
  view_count: number;
  messages: {
    raw_text: string;
    polite_text: string;
    tone_setting: string;
  } | null;
}

export default async function SharedOutputPage({ params }: SharedPageProps) {
  const { slug } = await params;
  const supabase = await createServer();

  // Check if viewer is logged in
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isLoggedIn = !!user;

  // Retrieve active share details
  const { data: share, error } = await supabase
    .from("shared_outputs")
    .select(
      "id, message_id, view_count, messages(raw_text, polite_text, tone_setting)",
    )
    .eq("share_slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  const typedShare = share as unknown as PageShareRecord | null;

  if (error || !typedShare || !typedShare.messages) {
    return notFound();
  }

  const msg = typedShare.messages;

  // Increment view count in the background using admin client (bypasses RLS write restriction)
  try {
    const adminClient = createAdmin();
    await adminClient
      .from("shared_outputs")
      .update({ view_count: (typedShare.view_count || 0) + 1 })
      .eq("id", typedShare.id);

    await trackEvent(
      "share.viewed",
      { slug, messageId: typedShare.message_id },
      user?.id || null,
    );
  } catch (err) {
    console.error("Failed to increment share view count or track view:", err);
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between selection:bg-violet-500/30">
      {/* Background glow effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-violet-950/15 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 translate-x-1/2 w-[500px] h-[500px] rounded-full bg-indigo-950/15 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-zinc-900/60 bg-zinc-950/45 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-violet-650 to-indigo-650 flex items-center justify-center shadow-lg shadow-violet-500/10">
            <Sparkles className="w-4 h-4 text-white animate-pulse" />
          </div>
          <span className="font-bold text-sm tracking-tight text-white font-sans">
            {process.env.NEXT_PUBLIC_APP_NAME}
          </span>
        </Link>

        {isLoggedIn ? (
          <Link
            href="/dashboard"
            className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-semibold transition-all flex items-center gap-1.5 shadow-2xs"
          >
            Go to Dashboard
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        ) : (
          <Link
            href="/login"
            className="px-3.5 py-1.5 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-750 hover:to-indigo-750 text-white text-xs font-semibold transition-all shadow-md shadow-violet-500/10"
          >
            Sign Up Free
          </Link>
        )}
      </header>

      {/* Main Container */}
      <main className="relative z-10 max-w-4xl w-full mx-auto px-6 py-12 md:py-20 flex-1 flex flex-col justify-center">
        {/* Title */}
        <div className="text-center mb-10 space-y-3">
          <span className="px-3 py-1 bg-violet-950/50 border border-violet-800/40 rounded-full text-violet-300 text-[10px] font-bold uppercase tracking-wider shadow-inner">
            Public Transformation Share
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight leading-tight">
            Polished to Perfection
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm max-w-lg mx-auto">
            This message was rewritten to express a precise emotional delivery
            using {process.env.NEXT_PUBLIC_APP_NAME}.
          </p>
        </div>

        {/* Cards Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch relative">
          {/* Connecting Arrow (Desktop Only) */}
          <div className="hidden md:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 items-center justify-center text-zinc-550 shadow-lg z-20">
            <ArrowRight className="w-4 h-4 text-violet-400" />
          </div>

          {/* Before: Raw Card */}
          <div className="bg-zinc-950/50 border border-zinc-900/80 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6 relative overflow-hidden backdrop-blur-xs group">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                  Raw Thought Input
                </span>
                <span className="text-[10px] text-zinc-600">Original Text</span>
              </div>
              <p className="text-zinc-350 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                {msg.raw_text}
              </p>
            </div>
            <div className="pt-4 border-t border-zinc-900/50 text-[10px] text-zinc-650 italic">
              * Factually preserved, emotionally raw
            </div>
          </div>

          {/* After: Polished Card */}
          <div className="bg-zinc-950/80 border border-violet-900/30 ring-1 ring-violet-500/5 rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6 relative overflow-hidden backdrop-blur-md shadow-xl shadow-violet-950/5">
            {/* Ambient card highlight */}
            <div className="absolute -right-24 -top-24 w-48 h-48 rounded-full bg-violet-600/10 blur-3xl pointer-events-none" />

            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                <span className="px-2.5 py-0.5 rounded-full bg-violet-950/65 border border-violet-850 text-violet-300 text-[10px] font-bold uppercase tracking-wider">
                  {getToneLabel(msg.tone_setting)}
                </span>
                <span className="text-[10px] text-zinc-500">
                  {typedShare.view_count || 0} views
                </span>
              </div>
              <p className="text-white text-sm leading-relaxed whitespace-pre-wrap font-sans">
                {msg.polite_text}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-zinc-900/50">
              {/* Import Button (Client Interaction wrapper) */}
              <ImportButton
                messageId={typedShare.message_id}
                isLoggedIn={isLoggedIn}
                text={msg.polite_text}
                shareSlug={slug}
              />
            </div>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="mt-16 bg-linear-to-tr from-zinc-950 to-zinc-900/80 border border-zinc-800/80 rounded-3xl p-8 text-center space-y-5 relative overflow-hidden">
          <div className="space-y-2 relative z-10">
            <h2 className="text-lg font-serif font-bold text-white tracking-tight">
              Transform your own raw communications
            </h2>
            <p className="text-zinc-400 text-xs max-w-md mx-auto leading-relaxed">
              {process.env.NEXT_PUBLIC_APP_NAME} is an AI linguistic editor that
              tunes emails, drafts, and texts to perfect professional tones in
              seconds. Keep your streaks, save templates, and copy polished
              options.
            </p>
          </div>
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 font-bold text-xs transition-all flex items-center gap-1.5 shadow-md"
            >
              Try {process.env.NEXT_PUBLIC_APP_NAME} Free
              <ArrowRight className="w-3.5 h-3.5 text-zinc-900" />
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-zinc-900/40 bg-zinc-950/20 py-6 px-6 text-center text-[10px] text-zinc-600 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-6xl w-full mx-auto">
        <p>
          © {new Date().getFullYear()} {process.env.NEXT_PUBLIC_APP_NAME}. All
          rights reserved.
        </p>
        <div className="flex items-center gap-4">
          <Link href="/" className="hover:text-zinc-400 transition-colors">
            {process.env.NEXT_PUBLIC_SITE_URL?.replace(/^https?:\/\//, "")}
          </Link>
          <span>•</span>
          <span className="text-zinc-700">
            Powered by advanced AI architecture
          </span>
        </div>
      </footer>
    </div>
  );
}
