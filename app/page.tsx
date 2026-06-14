import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Zap,
  History,
  ChevronRight,
} from "lucide-react";
import { createServer } from "@/lib/db/supabase";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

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
    <div className="relative min-h-screen bg-background text-foreground font-sans overflow-hidden flex flex-col justify-between transition-colors duration-200">
      {/* Mesh gradients (subtle backdrop) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-radial-gradient from-primary/10 via-transparent to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-48 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Header / Navbar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b-2 border-border bg-background/80 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-primary border-2 border-border flex items-center justify-center shadow-neo">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-foreground">
            {process.env.NEXT_PUBLIC_SITE_URL?.replace(/^https?:\/\//, "")}
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Link
            href="/pricing"
            className="text-sm font-bold text-muted-foreground hover:text-foreground transition-colors"
          >
            Pricing
          </Link>
          <Link
            href={ctaRoute}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "flex items-center gap-1.5 font-bold"
            )}
          >
            {user ? "Dashboard" : "Sign In"}
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto px-6 py-20 text-center">
        {/* Banner Announcement */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-muted border-2 border-border text-xs font-bold text-foreground mb-8 shadow-sm">
          <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse border border-border" />
          <span>Dynamic text and voice transformations powered by AI.</span>
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.15] mb-6 max-w-4xl text-foreground">
          Rewrite your text drafts into <br />
          <span className="bg-primary text-primary-foreground px-3 py-1 rounded-lg border-2 border-border shadow-neo inline-block -rotate-1 mt-2 sm:mt-0">
            any voice and tone instantly
          </span>
        </h1>

        {/* Description */}
        <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mb-10 leading-relaxed font-semibold">
          Pivoting your messaging style is now effortless. Turn any raw draft or
          email into professional diplomacy, playful banter, casual cool,
          romantic warmth, or brutally honest clarity.
        </p>

        {/* CTA Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-16 w-full sm:w-auto">
          <Link
            href={ctaRoute}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full sm:w-auto font-black text-base"
            )}
          >
            {ctaLabel}
            <ChevronRight className="w-5 h-5" />
          </Link>
          <a
            href="#preview"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "w-full sm:w-auto font-black text-base"
            )}
          >
            See Examples
          </a>
        </div>

        {/* Before & After Interactive Preview */}
        <Card
          id="preview"
          className="w-full max-w-4xl p-6 sm:p-8 text-left mb-24 bg-card"
        >
          <div className="flex items-center justify-between border-b-2 border-border/10 pb-4 mb-6">
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 rounded-full bg-rose-500 border border-border" />
              <div className="w-3.5 h-3.5 rounded-full bg-amber-500 border border-border" />
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 border border-border" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              Live Preview Panel
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Input Side (Angry/Raw) */}
            <div className="space-y-3">
              <span className="px-2.5 py-0.5 rounded-md bg-destructive/15 border-2 border-border text-destructive text-[10px] font-black uppercase tracking-wider block w-fit shadow-sm">
                Raw Input
              </span>
              <div className="w-full min-h-[140px] p-4 bg-muted border-2 border-border rounded-xl text-foreground text-sm leading-relaxed font-semibold select-none shadow-sm">
                "I've told you three times already. I'm not going to keep
                repeating myself. Do your job so we can launch this."
              </div>
            </div>

            {/* Output Side (Polite / Cool / Flirty etc.) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-md bg-primary/15 border-2 border-border text-primary text-[10px] font-black uppercase tracking-wider block w-fit shadow-sm">
                  Transformed Output (Cool Tone)
                </span>
              </div>
              <div className="w-full min-h-[140px] p-4 bg-card border-2 border-border rounded-xl text-foreground text-sm leading-relaxed font-semibold shadow-neo-sm">
                "Let's sync up on those open items so we can get this launch
                across the finish line. Let me know what you need on your end."
              </div>
            </div>
          </div>
        </Card>

        {/* Feature Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full text-left">
          {/* Card 1 */}
          <Card className="p-6 bg-card hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[7px_7px_0px_0px_var(--border)] transition-all">
            <div className="w-11 h-11 rounded-lg bg-primary border-2 border-border flex items-center justify-center text-primary-foreground mb-4 shadow-sm">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-lg text-foreground mb-2">
              Instant Transformations
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed font-semibold">
              Translate your text immediately with dynamic streaming responses,
              ready to copy to your clipboard.
            </p>
          </Card>

          {/* Card 2 */}
          <Card className="p-6 bg-card hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[7px_7px_0px_0px_var(--border)] transition-all">
            <div className="w-11 h-11 rounded-lg bg-primary border-2 border-border flex items-center justify-center text-primary-foreground mb-4 shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-lg text-foreground mb-2">
              6 Diverse Tones
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed font-semibold">
              Select tailored presets like Polite, Flirty, Cool, Romantic,
              Angry, or Rude to fit your exact context and delivery.
            </p>
          </Card>

          {/* Card 3 */}
          <Card className="p-6 bg-card hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[7px_7px_0px_0px_var(--border)] transition-all">
            <div className="w-11 h-11 rounded-lg bg-primary border-2 border-border flex items-center justify-center text-primary-foreground mb-4 shadow-sm">
              <History className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-lg text-foreground mb-2">
              Secure Search History
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed font-semibold">
              Track your past transformations with automatic group
              categorization, title generation, and database sync.
            </p>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between border-t-2 border-border text-muted-foreground text-xs font-bold bg-background">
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
              className="hover:text-primary transition-colors"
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
