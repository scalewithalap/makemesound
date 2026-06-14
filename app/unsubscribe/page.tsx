import { createAdmin } from "@/lib/db/supabase";
import { CheckCircle, AlertTriangle, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface UnsubscribePageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function UnsubscribePage({
  searchParams,
}: UnsubscribePageProps) {
  const { token } = await searchParams;

  if (!token) {
    return renderError("Invalid or missing unsubscribe token.");
  }

  try {
    // Decode user ID from base64 token
    const userId = Buffer.from(token, "base64").toString("utf-8");

    // Validate UUID format
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(userId)) {
      return renderError("Invalid unsubscribe token signature.");
    }

    const supabase = createAdmin();
    const { error } = await supabase
      .from("email_preferences")
      .update({
        weekly_digest: false,
        unsubscribed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId);

    if (error) {
      console.error("Failed to unsubscribe user in database:", error);
      return renderError(
        "Failed to update email preferences. Please try again.",
      );
    }

    return renderSuccess();
  } catch (err) {
    console.error("Unsubscribe error:", err);
    return renderError("An error occurred while processing your request.");
  }
}

function renderSuccess() {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between selection:bg-violet-500/30">
      {/* Background glow effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-violet-950/15 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 translate-x-1/2 w-[500px] h-[500px] rounded-full bg-indigo-950/15 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-violet-650 to-indigo-650 flex items-center justify-center shadow-lg shadow-violet-500/10">
            <Sparkles className="w-4 h-4 text-white animate-pulse" />
          </div>
          <span className="font-bold text-sm tracking-tight text-white font-sans">
            {process.env.NEXT_PUBLIC_APP_NAME}
          </span>
        </Link>
      </header>

      {/* Main Container */}
      <main className="relative z-10 max-w-md w-full mx-auto px-6 py-12 md:py-20 flex-1 flex flex-col justify-center items-center text-center">
        <div className="bg-zinc-950/50 border border-zinc-900 shadow-2xl rounded-3xl p-8 space-y-6 w-full backdrop-blur-md">
          <div className="mx-auto w-12 h-12 rounded-full bg-emerald-950/45 border border-emerald-900 flex items-center justify-center text-emerald-400">
            <CheckCircle className="w-6 h-6 animate-pulse" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-serif font-bold text-white tracking-tight">
              Unsubscribed Successfully
            </h1>
            <p className="text-zinc-400 text-xs leading-relaxed">
              You have been successfully removed from our weekly stats and
              summaries digest list.
            </p>
          </div>

          <div className="pt-4 border-t border-zinc-900/60 flex flex-col gap-2">
            <Link
              href="/dashboard"
              className="py-2.5 bg-violet-650 hover:bg-violet-750 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-violet-900/10 cursor-pointer"
            >
              Go to My Dashboard
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-6 px-6 text-center text-[10px] text-zinc-650">
        <p>
          © {new Date().getFullYear()} {process.env.NEXT_PUBLIC_APP_NAME}. All
          rights reserved.
        </p>
      </footer>
    </div>
  );
}

function renderError(message: string) {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between selection:bg-violet-500/30">
      <header className="relative z-10 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-violet-650 to-indigo-650 flex items-center justify-center shadow-lg shadow-violet-500/10">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-sm tracking-tight text-white font-sans">
            {process.env.NEXT_PUBLIC_APP_NAME}
          </span>
        </Link>
      </header>

      <main className="relative z-10 max-w-md w-full mx-auto px-6 py-12 md:py-20 flex-1 flex flex-col justify-center items-center text-center">
        <div className="bg-zinc-950/50 border border-zinc-900 shadow-2xl rounded-3xl p-8 space-y-6 w-full backdrop-blur-md">
          <div className="mx-auto w-12 h-12 rounded-full bg-rose-950/45 border border-rose-900 flex items-center justify-center text-rose-400">
            <AlertTriangle className="w-6 h-6 animate-bounce" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-serif font-bold text-white tracking-tight">
              Request Failed
            </h1>
            <p className="text-zinc-400 text-xs leading-relaxed">{message}</p>
          </div>

          <div className="pt-4 border-t border-zinc-900/60 flex flex-col gap-2">
            <Link
              href="/"
              className="py-2.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 hover:text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              Go to Homepage
            </Link>
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-6 px-6 text-center text-[10px] text-zinc-650">
        <p>
          © {new Date().getFullYear()} {process.env.NEXT_PUBLIC_APP_NAME}. All
          rights reserved.
        </p>
      </footer>
    </div>
  );
}
