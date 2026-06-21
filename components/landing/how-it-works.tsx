import { Keyboard, MousePointerClick, CheckSquare } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Paste your draft",
      description: "Drop in any email, Slack message, DM, or text. Messy is fine — that's the whole point.",
      icon: Keyboard,
      bgClass: "bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/50",
    },
    {
      step: "02",
      title: "Pick your vibe",
      description: "Polite? Flirty? Professional? Tap the tone that fits your moment.",
      icon: MousePointerClick,
      bgClass: "bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-900/50",
    },
    {
      step: "03",
      title: "Send with confidence",
      description: "Your transformed message is ready. Copy it, send it, and never wonder 'did that sound okay?' again.",
      icon: CheckSquare,
      bgClass: "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-background relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-5xl font-black text-foreground mb-4">
            From rough draft to perfect delivery in 5 seconds
          </h2>
          <p className="text-muted-foreground text-lg sm:text-xl font-medium">
            No learning curve. No complicated setup. Just paste, pick, and send.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Connecting line for desktop */}
          <div className="hidden md:block absolute top-1/2 left-12 right-12 h-0.5 bg-border/50 -translate-y-1/2 z-0" />

          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Card key={idx} className="relative z-10 p-8 bg-card flex flex-col items-center text-center group hover:scale-[1.02] transition-all duration-200 border-border/60">
                <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center mb-6 shadow-sm ${item.bgClass}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-black tracking-widest text-primary uppercase mb-2">
                  Step {item.step}
                </span>
                <h3 className="font-extrabold text-xl text-foreground mb-3">
                  {item.title}
                </h3>
                <p className="text-muted-foreground text-sm font-semibold leading-relaxed">
                  {item.description}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
