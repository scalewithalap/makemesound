import Link from "next/link";
import { Sparkles, CheckCircle2, ChevronRight } from "lucide-react";

export const metadata = {
  title: `Payment Successful | ${process.env.NEXT_PUBLIC_APP_NAME}`,
  description: "Thank you for upgrading! Your account has been updated.",
};

export default function CheckoutSuccessPage() {
  return (
    <div className="relative min-h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden flex flex-col justify-between">
      {/* Mesh gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-radial-gradient from-violet-900/20 via-indigo-950/5 to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-48 left-1/4 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-zinc-900/60">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-linear-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/10">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-linear-to-r from-zinc-50 to-zinc-300 bg-clip-text text-transparent">
            {process.env.NEXT_PUBLIC_SITE_URL?.replace(/^https?:\/\//, "")}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-md mx-auto px-6 py-20 text-center">
        {/* Success Icon */}
        <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-8 shadow-lg shadow-emerald-500/5 animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        {/* Heading */}
        <h1 className="text-3xl font-extrabold tracking-tight mb-4 bg-linear-to-b from-zinc-50 via-zinc-100 to-zinc-350 bg-clip-text text-transparent">
          Payment Successful!
        </h1>

        {/* Description */}
        <p className="text-zinc-400 text-sm leading-relaxed mb-10">
          Thank you for your purchase! Your subscription or lifetime tier has
          been activated. It might take a moment for the sync to complete. Feel
          free to head back to your workspace to start translating.
        </p>

        {/* CTA Buttons */}
        <div className="w-full">
          <Link
            href="/dashboard"
            className="w-full h-12 bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-violet-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            Go to Dashboard
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-8 flex items-center justify-between border-t border-zinc-900/60 text-zinc-500 text-xs">
        <p>
          &copy; {new Date().getFullYear()} {process.env.NEXT_PUBLIC_APP_NAME}.
          All rights reserved.
        </p>
      </footer>
    </div>
  );
}
