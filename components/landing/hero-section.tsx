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
    <section className="relative overflow-hidden pt-20 pb-16 md:pt-28 md:pb-24 flex flex-col items-center text-center">
      {/* Decorative background grid and blurs */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-size-[14px_24px] mask-[radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
      
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-linear-to-b from-primary/10 via-primary/5 to-transparent blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/20 text-xs font-bold text-primary mb-8 animate-fade-in shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Transforming writing, communication & tone instantly</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6 max-w-4xl text-foreground">
          Rewrite your text drafts into <br className="hidden sm:inline" />
          <span className="relative bg-clip-text text-transparent bg-linear-to-r from-primary to-violet-600 dark:from-primary dark:to-violet-400">
            any voice and tone
          </span>{" "}
          instantly
        </h1>

        {/* Subtitle */}
        <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl mb-10 leading-relaxed font-medium">
          MakeMeSound is your ultimate communication copilot. Turn any raw draft or email into professional diplomacy, playful banter, casual cool, romantic warmth, or clear, direct statements in seconds.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-20 w-full sm:w-auto">
          <Link
            href={ctaRoute}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full sm:w-auto font-bold text-base shadow-lg hover:shadow-primary/25 hover:scale-[1.02] transition-all duration-200"
            )}
          >
            {ctaLabel}
            <ChevronRight className="w-5 h-5 ml-1" />
          </Link>
          <a
            href="#features"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "w-full sm:w-auto font-bold text-base hover:bg-muted/80 hover:scale-[1.02] transition-all duration-200"
            )}
          >
            Explore Features
          </a>
        </div>

        {/* Desktop Interactive Mockup Wrapper */}
        <div className="w-full max-w-4xl mx-auto border border-border/60 rounded-2xl bg-card/50 backdrop-blur-md p-2 shadow-2xl shadow-primary/5">
          <div className="border border-border/40 rounded-xl overflow-hidden bg-background">
            <InteractivePreview />
          </div>
        </div>
      </div>
    </section>
  );
}
