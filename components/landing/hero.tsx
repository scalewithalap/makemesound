import Link from "next/link";
import Image from "next/image";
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
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/15 text-xs font-bold text-primary mb-8 animate-fade-in shadow-sm animate-pulse">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>AI-powered tone transformation — loved by 12,000+ users</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7.5xl font-black leading-[1.05] mb-6 max-w-4xl text-foreground tracking-tight">
          Stop second-guessing <br className="hidden sm:inline" />
          every message you send.
        </h1>

        {/* Subtitle */}
        <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl mb-10 leading-relaxed font-medium">
          Paste your rough draft. Pick your tone. Get the perfect version in seconds — polite, flirty, professional, or anything in between. No more overthinking.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-10 w-full sm:w-auto">
          <Link
            href={ctaRoute}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full sm:w-auto font-black text-base shadow-lg hover:shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200",
            )}
          >
            {ctaRoute === "/dashboard" ? ctaLabel : "Get Started Free"}
            <ChevronRight className="w-5 h-5 ml-1" />
          </Link>
          <a
            href="#how-it-works"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "w-full sm:w-auto font-black text-base hover:bg-muted/65 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200",
            )}
          >
            See How It Works
          </a>
        </div>

        {/* Hero Social Proof Mini-stack */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mb-16 animate-fade-in delay-150">
          <div className="flex -space-x-2">
            {[
              "https://images.pexels.com/photos/1251828/pexels-photo-1251828.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
              "https://images.pexels.com/photos/3762372/pexels-photo-3762372.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
              "https://images.pexels.com/photos/212288/pexels-photo-212288.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
              "https://images.pexels.com/photos/1181352/pexels-photo-1181352.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
              "https://images.pexels.com/photos/3206079/pexels-photo-3206079.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
            ].map((src, i) => (
              <Image
                key={i}
                src={src}
                alt="User avatar"
                width={32}
                height={32}
                className="w-8 h-8 rounded-full border border-background object-cover shadow-sm shrink-0"
              />
            ))}
          </div>
          <div className="text-xs font-semibold text-muted-foreground">
            <span className="font-extrabold text-foreground">12,000+ messages transformed</span> • 4.9★ average rating • Used in 80+ countries
          </div>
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
