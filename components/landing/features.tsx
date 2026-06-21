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
          {/* Card 1: 6 Diverse Tones (Large - span 2 cols on md) */}
          <Card className="md:col-span-2 p-8 glass-card flex flex-col justify-between overflow-hidden relative group hover:scale-[1.005] hover:shadow-lg transition-all duration-300">
            <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-[80px] pointer-events-none group-hover:bg-primary/8 transition-colors" />
            <div>
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-6">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-2xl text-foreground mb-3">
                Six voices at your fingertips
              </h3>
              <p className="text-muted-foreground font-medium leading-relaxed max-w-lg mb-6 text-sm">
                Pivot your writing from angry to polite, romantic to flirty, or
                casual to professional instantly. Hand-crafted presets deliver
                precise linguistic nuances matching your target style.
              </p>
            </div>

            {/* Interactive tone tags preview */}
            <div className="flex flex-wrap gap-2.5 pt-4">
              {[
                { name: "Polite", icon: Smile },
                { name: "Flirty", icon: Heart },
                { name: "Casual Cool", icon: Sparkles },
                { name: "Romantic", icon: Heart },
                { name: "Angry", icon: Flame },
                { name: "Professional", icon: Briefcase },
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

          {/* Card 4: Secure Database Sync (Large - span 2 cols on md) */}
          <Card className="md:col-span-2 p-8 glass-card flex flex-col justify-between overflow-hidden relative group hover:scale-[1.005] hover:shadow-lg transition-all duration-300">
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none group-hover:bg-emerald-500/8 transition-colors" />
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 border border-emerald-200/50 dark:border-emerald-900/40 flex items-center justify-center text-emerald-700 dark:text-emerald-300 mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-2xl text-foreground mb-3">
                Your words stay yours. Period.
              </h3>
              <p className="text-muted-foreground font-medium leading-relaxed max-w-lg text-sm">
                Your data is fully secure. We leverage advanced Row Level
                Security (RLS) policies with Supabase DB. This guarantees your
                private drafts and transformations remain exclusively yours and
                are never shared or sold.
              </p>
            </div>
            <div className="pt-6 flex items-center gap-4 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/30 dark:border-emerald-900/20">
                Supabase Secured
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/30 dark:border-emerald-900/20">
                Row Level Security
              </span>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
