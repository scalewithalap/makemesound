import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import InteractivePreview from "./interactive-preview";

interface HeroSectionProps {
  ctaRoute: string;
  ctaLabel: string;
}

export default function HeroSection({ ctaRoute, ctaLabel }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24 flex flex-col items-center text-center">
      {/* Decorative background grid and blurs */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808006_1px,transparent_1px),linear-gradient(to_bottom,#80808006_1px,transparent_1px)] bg-size-[14px_24px] mask-[radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-linear-to-b from-primary/12 via-violet-500/6 to-transparent blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/15 text-xs font-bold text-primary mb-8 animate-fade-in shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Transforming writing, communication & tone instantly</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold leading-[1.05] mb-6 max-w-4xl text-foreground">
          Rewrite your text drafts into <br className="hidden sm:inline" />
          <span className="relative bg-clip-text text-transparent bg-linear-to-r from-primary to-fuchsia-600 dark:from-primary dark:to-fuchsia-400">
            any voice and tone
          </span>{" "}
          instantly
        </h1>

        {/* Subtitle */}
        <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl mb-10 leading-relaxed font-medium">
          MakeMeSound is your ultimate communication copilot. Turn any raw draft
          or email into professional diplomacy, playful banter, casual cool,
          romantic warmth, or clear, direct statements in seconds.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-20 w-full sm:w-auto">
          <Link
            href={ctaRoute}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full sm:w-auto font-bold text-base shadow-lg hover:shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200",
            )}
          >
            {ctaLabel}
            <ChevronRight className="w-5 h-5 ml-1" />
          </Link>
          <a
            href="#features"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "w-full sm:w-auto font-bold text-base hover:bg-muted/65 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200",
            )}
          >
            Explore Features
          </a>
        </div>

        {/* Desktop Interactive Mockup Wrapper */}
        <div className="w-full max-w-4xl mx-auto border border-border/40 rounded-2xl bg-card/45 backdrop-blur-md p-2.5 shadow-2xl shadow-primary/5">
          <div className="border border-border/30 rounded-xl overflow-hidden bg-background/95 dark:bg-card/50">
            <InteractivePreview />
          </div>
        </div>
      </div>
    </section>
  );
}
