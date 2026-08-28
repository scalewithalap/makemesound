import Link from "next/link";
import { Sparkles, Heart, Shield, Zap, Target, Flame } from "lucide-react";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = {
  title: `About Us - ${process.env.NEXT_PUBLIC_APP_NAME}`,
  description:
    "Learn about the mission, vision, and team behind the ultimate tone transformation tool.",
};

export default function AboutPage() {
  const values = [
    {
      icon: Flame,
      title: "Zero AI Slop",
      description:
        "We hate robotic buzzwords, hollow puffery, and unnatural AI phrasing. Every transformation is engineered to sound authentically human.",
      colorClass:
        "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/50",
    },
    {
      icon: Target,
      title: "Contextual Clarity",
      description:
        "We believe communication shouldn't get lost in transformation. Our goal is to align your intent with the perfect delivery style.",
      colorClass:
        "bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/50",
    },
    {
      icon: Shield,
      title: "Privacy First",
      description:
        "We enforce strict data isolation policies. Your drafts, context, and message logs remain private to you.",
      colorClass:
        "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50",
    },
    {
      icon: Zap,
      title: "Frictionless Speed",
      description:
        "Writing copilots should accelerate your flow, not slow you down. Our streaming architecture returns results instantly.",
      colorClass:
        "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/50",
    },
  ];

  return (
    <div className="relative min-h-screen bg-background text-foreground font-sans overflow-hidden transition-colors duration-200 py-16 md:py-24">
      {/* Background glow details */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-100 bg-linear-to-b from-primary/5 via-primary/0 to-transparent blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Intro */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/20 text-xs font-bold text-primary mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Our Journey</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground mb-6 leading-tight">
            Helping you strike the <br className="hidden sm:inline" />
            perfect tone, every time
          </h1>
          <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed font-medium">
            MakeMeSound was born out of a simple problem: digital communication
            is hard. It's easy for raw drafts, emails, or slack messages to
            sound too harsh, overly eager, or slightly off. We built a platform
            that lets you align style with intent instantly.
          </p>
        </div>

        {/* Narrative / Mission */}
        <div className="prose prose-neutral dark:prose-invert max-w-none mb-16 border-y border-border/60 py-12 space-y-6 text-foreground/80 font-medium">
          <p className="text-base sm:text-lg leading-relaxed">
            Digital workspaces demand massive context switching. You might need
            to draft a professional update to an executive, joke with a
            coworker, write a warm, romantic letter, or state a firm boundary to
            a client all in the same hour. Standard AI assistants require
            lengthy prompts and produce robotic, generic AI slop.
          </p>
          <p className="text-base sm:text-lg leading-relaxed">
            By engineering specialized presets, strict human writing guardrails, and streaming pipelines,
            MakeMeSound acts as an instant contextual overlay. It is a tool
            built for people who want authentic, natural writing without having to
            spend minutes editing and polishing every draft.
          </p>
        </div>

        {/* Core Values */}
        <div className="mb-16">
          <h2 className="text-2xl font-black text-foreground mb-8 text-center">
            Our Core Principles
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <Card
                  key={i}
                  className="p-6 bg-card flex flex-col items-start hover:scale-[1.01] transition-transform duration-200 border-border/60"
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${v.colorClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-extrabold text-lg text-foreground mb-2">
                    {v.title}
                  </h3>
                  <p className="text-muted-foreground text-xs leading-relaxed font-semibold">
                    {v.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-8 text-center">
          <h3 className="font-extrabold text-xl text-foreground mb-3 flex items-center justify-center gap-1.5">
            <Heart className="w-5 h-5 text-primary fill-primary/10" />
            Ready to rewrite your first message?
          </h3>
          <p className="text-muted-foreground text-sm font-semibold mb-6 max-w-md mx-auto">
            Get started for free today and experience the speed of instant tone
            transformation.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "default" }),
                "w-full sm:w-auto font-bold shadow-md hover:scale-[1.02] transition-transform",
              )}
            >
              Get Started - It's Free
            </Link>
            <Link
              href="/pricing"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "w-full sm:w-auto font-bold hover:scale-[1.02] transition-transform",
              )}
            >
              View Pricing
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
