import React from "react";
import Link from "next/link";
import { Sparkles, Home, ArrowRight } from "lucide-react";

export const metadata = {
  title: `Page Not Found | ${process.env.NEXT_PUBLIC_APP_NAME || "Make Me Sound"}`,
};

export default function NotFound() {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-background font-sans overflow-hidden px-4 py-12">
      {/* Neo-brutalist decorative shapes */}
      <div className="absolute top-1/6 left-1/10 w-24 h-24 bg-amber-400 border-2 border-border shadow-neo rounded-xl rotate-12 hidden md:block" />
      <div className="absolute bottom-1/5 right-1/8 w-32 h-16 bg-violet-300 border-2 border-border shadow-neo rounded-xl -rotate-6 hidden md:block" />

      <div className="relative w-full max-w-md bg-white border-2 border-border rounded-2xl p-8 shadow-neo text-center space-y-6">
        {/* Logo Icon */}
        <div className="mx-auto w-16 h-16 rounded-2xl bg-primary border-2 border-border flex items-center justify-center shadow-neo">
          <Sparkles className="w-8 h-8 text-primary-foreground" />
        </div>

        {/* Message */}
        <div className="space-y-2">
          <span className="text-4xl font-black text-rose-500 font-mono block">404</span>
          <h1 className="text-xl font-black text-foreground uppercase tracking-wide">
            Page Not Found
          </h1>
          <p className="text-xs text-muted-foreground font-semibold leading-relaxed max-w-xs mx-auto">
            The page you&apos;re looking for doesn&apos;t exist, has been moved, or is under construction.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 pt-2">
          <Link
            href="/dashboard"
            className="w-full py-2.5 rounded-lg bg-violet-650 hover:bg-violet-750 text-white font-black text-xs uppercase tracking-wider transition-all border-2 border-border shadow-neo-sm hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 flex items-center justify-center gap-1.5"
          >
            Go to Dashboard
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/"
            className="w-full py-2.5 rounded-lg bg-white hover:bg-neutral-50 text-foreground font-black text-xs uppercase tracking-wider transition-all border-2 border-border shadow-neo-sm hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 flex items-center justify-center gap-1.5"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
