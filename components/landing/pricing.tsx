import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function PricingPreview() {
  const tiers = [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      description: "Test out standard voice tones and basic drafts.",
      features: [
        "3 transformations per day",
        "500 characters per message",
        "6 standard voice tones",
        "Saved history",
      ],
      cta: "Get Started — $0 Forever",
      href: "/login",
      popular: false,
      borderClass: "border-border/60",
    },
    {
      name: "Silver",
      price: "$9.95",
      period: "/month",
      description: "Great for active writers and communication pros.",
      features: [
        "30 transformations per day",
        "2,000 characters per message",
        "Premium AI models (DeepSeek)",
        "High-speed generation",
        "Priority email support",
      ],
      cta: "Unlock Silver",
      href: "/pricing",
      popular: false,
      borderClass: "border-border/60",
    },
    {
      name: "Gold",
      price: "$19.95",
      period: "/month",
      description: "Unlimited capabilities for power users and creators.",
      features: [
        "Unlimited transformations",
        "10,000 characters per message",
        "Ultra AI models",
        "Instant zero-queue speed",
        "VIP 24/7 dedicated support",
      ],
      cta: "Go Unlimited",
      href: "/pricing",
      popular: true,
      borderClass: "",
    },
  ];

  return (
    <section id="pricing" className="py-20 bg-muted/20 relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-7xl h-[500px] bg-primary/5 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-5xl font-black text-foreground mb-4">
            Start free. Upgrade when you're hooked.
          </h2>
          <p className="text-muted-foreground text-lg sm:text-xl font-medium">
            No credit card required. No hidden fees. Just pick a plan that matches how much you write.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-center mb-12">
          {tiers.map((tier) => (
            <Card
              key={tier.name}
              className={cn(
                "glass-card flex flex-col justify-between relative group hover:scale-[1.01] transition-all duration-300",
                tier.popular
                  ? "gold-glowing-card p-10 md:p-12 shadow-2xl min-h-[580px] bg-card/90 dark:bg-card/60"
                  : "p-8 border-border/40 min-h-[500px]"
              )}
            >
              {tier.popular && (
                <>
                  {/* Subtle background gradient glow unique to Gold card */}
                  <div className="absolute inset-0 rounded-2xl bg-linear-to-b from-primary/10 via-violet-500/5 to-fuchsia-500/10 blur-xl opacity-90 -z-10 pointer-events-none" />
                  
                  {/* Glowing Animated badge */}
                  <span className="absolute -top-3.5 left-6 px-3.5 py-1.5 bg-primary border border-border text-[9px] font-black text-primary-foreground uppercase tracking-widest rounded-md shadow-lg animate-pulse">
                    🔥 Most Popular
                  </span>
                </>
              )}

              <div>
                <span className="text-xs font-black text-muted-foreground uppercase tracking-widest block mb-2">
                  {tier.name} Plan
                </span>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className={cn(
                    "font-black text-foreground tracking-tight",
                    tier.popular ? "text-4xl sm:text-5xl" : "text-3xl"
                  )}>
                    {tier.price}
                  </span>
                  <span className="text-muted-foreground text-xs font-semibold">
                    {tier.period}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm font-semibold leading-relaxed mb-6">
                  {tier.description}
                </p>

                <div className="border-t border-border/30 my-6" />

                <ul className="space-y-3.5 text-sm text-foreground/85 font-semibold">
                  {tier.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check className="w-4.5 h-4.5 text-primary shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href={tier.href}
                  className={cn(
                    buttonVariants({
                      variant: tier.popular ? "default" : "outline",
                      size: tier.popular ? "lg" : "default",
                    }),
                    "w-full font-black shadow-sm",
                    tier.popular && "shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-transform duration-200"
                  )}
                >
                  {tier.cta}
                </Link>
              </div>
            </Card>
          ))}
        </div>

        {/* Link to Pricing page */}
        <div className="text-center">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:text-primary/80 transition-colors"
          >
            <span>
              View detailed feature comparison, yearly & lifetime plans
            </span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
