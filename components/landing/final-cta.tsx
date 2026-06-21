"use client";

import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

interface FinalCTAProps {
  ctaRoute: string;
}

export default function FinalCTA({ ctaRoute }: FinalCTAProps) {
  return (
    <section className="py-24 relative overflow-hidden bg-muted/10 border-t border-border/40">
      {/* Background orbs & gradient */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-primary/5 to-transparent pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-primary/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[300px] h-[300px] bg-violet-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center flex flex-col items-center">
        {/* Sparkle badge */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary/5 border border-primary/15 text-[10px] font-black uppercase tracking-wider text-primary mb-6 animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Transform your writing today</span>
        </div>

        {/* Heading */}
        <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-foreground mb-6 leading-tight tracking-tight">
          Ready to stop overthinking <br />
          every message you send?
        </h2>

        {/* Subtitle */}
        <p className="text-muted-foreground text-lg sm:text-xl font-medium max-w-2xl mb-10 leading-relaxed">
          Join 12,000+ people who write with confidence. Drop the anxiety, rewrite in seconds, and nail every delivery.
        </p>

        {/* Primary Action */}
        <div className="flex flex-col items-center gap-4 w-full sm:w-auto">
          <Link
            href={ctaRoute}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full sm:w-auto px-8 py-6 text-lg font-black shadow-xl hover:shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
            )}
          >
            Get Started Free
            <ChevronRight className="w-5 h-5 ml-1.5" />
          </Link>

          {/* Trust badges */}
          <span className="text-xs font-semibold text-muted-foreground mt-2">
            No credit card • Free forever • 2-second setup
          </span>
        </div>
      </div>
    </section>
  );
}
