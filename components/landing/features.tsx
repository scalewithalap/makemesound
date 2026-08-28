import { Card } from "@/components/ui/card";
import {
  Zap,
  ShieldCheck,
  History,
  Sparkles,
  MessageCircle,
  RefreshCw,
  Smile,
  Heart,
  Flame,
  Briefcase,
} from "lucide-react";

export default function FeaturesBento() {
  return (
    <section id="features" className="py-20 bg-muted/20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-5xl font-black text-foreground mb-4">
            Six tones. One click. Zero awkwardness.
          </h2>
          <p className="text-muted-foreground text-lg sm:text-xl font-medium">
            Every feature is built to make you sound exactly how you want — instantly.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: 100% Humanized Anti-AI Slop (Large - span 2 cols on md) */}
          <Card className="md:col-span-2 p-8 glass-card flex flex-col justify-between overflow-hidden relative group hover:scale-[1.005] hover:shadow-lg transition-all duration-300 border-primary/20 bg-primary/2">
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[80px] pointer-events-none group-hover:bg-primary/15 transition-colors" />
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                  <Sparkles className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-black uppercase tracking-wider">
                  We Hate AI Slop
                </span>
              </div>
              <h3 className="font-extrabold text-2xl sm:text-3xl text-foreground mb-3">
                100% Humanized. Zero AI Slop.
              </h3>
              <p className="text-muted-foreground font-medium leading-relaxed max-w-xl mb-6 text-sm sm:text-base">
                Ever notice how generic AI sounds like a robot trying to write a corporate brochure? We built MakeMeSound to kill AI clichés. Our engine bans over 28 robotic tell-words, eliminates fake puffery, strips unnatural em dashes, and writes with natural human cadence.
              </p>
            </div>

            {/* Banned Slop Words Pill Display */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Banned Robotic Tells We Refuse to Generate:
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  "delve into",
                  "rich tapestry",
                  "stands as a testament",
                  "crucial role",
                  "robust landscape",
                  "fostering synergy",
                  "em dashes (—)",
                ].map((word, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-rose-500/5 dark:bg-rose-950/30 border border-rose-500/20 text-rose-600 dark:text-rose-300 line-through decoration-rose-500/70 cursor-default"
                  >
                    <span>{word}</span>
                  </span>
                ))}
              </div>
            </div>
          </Card>

          {/* Card 2: Instant Speed (Medium - span 1 col) */}
          <Card className="p-8 glass-card flex flex-col justify-between group hover:scale-[1.005] hover:shadow-lg transition-all duration-300">
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/40 border border-amber-200/50 dark:border-amber-900/40 flex items-center justify-center text-amber-700 dark:text-amber-300 mb-6">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-xl text-foreground mb-3">
                Faster than you can re-read it
              </h3>
              <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                Experience ultra-fast text transformations. Direct streaming
                APIs return your customized draft in real time so you can copy
                and send without waiting.
              </p>
            </div>
            <div className="pt-6 flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
              <RefreshCw className="w-4 h-4 animate-spin-slow" />
              <span>Response in under 400ms</span>
            </div>
          </Card>

          {/* Card 3: Cloud History (Medium - span 1 col) */}
          <Card className="p-8 glass-card flex flex-col justify-between group hover:scale-[1.005] hover:shadow-lg transition-all duration-300">
            <div>
              <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-950/40 border border-violet-200/50 dark:border-violet-900/40 flex items-center justify-center text-violet-700 dark:text-violet-300 mb-6">
                <History className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-xl text-foreground mb-3">
                Every draft. Every version. Always saved.
              </h3>
              <p className="text-xs text-muted-foreground font-semibold leading-relaxed">
                All transformations are synced automatically to your account.
                Access prior drafts, see variations, search contents, and copy
                past styles anytime from any device.
              </p>
            </div>
            <div className="pt-6 border-t border-border/40">
              <div className="bg-muted/40 p-2.5 rounded-xl border border-border/30 text-xs font-semibold text-muted-foreground italic flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5 text-primary" />
                "Show me the casual version from yesterday"
              </div>
            </div>
          </Card>

          {/* Card 4: 105 Nuanced Tone Styles (Large - span 2 cols on md) */}
          <Card className="md:col-span-2 p-8 glass-card flex flex-col justify-between overflow-hidden relative group hover:scale-[1.005] hover:shadow-lg transition-all duration-300">
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-[80px] pointer-events-none group-hover:bg-primary/8 transition-colors" />
            <div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-6">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-2xl text-foreground mb-3">
                105 Nuanced Voices at Your Fingertips
              </h3>
              <p className="text-muted-foreground font-medium leading-relaxed max-w-lg mb-6 text-sm">
                Pivot your writing across 15 core categories and 105 distinct sub-variants. From firm boundaries and executive briefs to playful banter and heartfelt apologies, strike the exact emotional chord you need.
              </p>
            </div>

            {/* Interactive tone tags preview */}
            <div className="flex flex-wrap gap-2.5 pt-2">
              {[
                { name: "Executive Brief", icon: Briefcase },
                { name: "Playful Banter", icon: Heart },
                { name: "Firm Boundary", icon: Flame },
                { name: "Heartfelt Apology", icon: Smile },
                { name: "Cool Understated", icon: Sparkles },
                { name: "Contractual Precision", icon: ShieldCheck },
              ].map((tone, idx) => {
                const Icon = tone.icon;
                return (
                  <span
                    key={idx}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-card/65 border border-border/40 text-foreground/80 hover:bg-primary/10 hover:border-primary/20 hover:text-primary transition-all cursor-default"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tone.name}</span>
                  </span>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
