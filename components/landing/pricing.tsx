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
      cta: "Start Free",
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
      cta: "Choose Silver",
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
      cta: "Upgrade to Gold",
      href: "/pricing",
      popular: true,
      borderClass: "border-primary shadow-md shadow-primary/5 scale-[1.02]",
    },
  ];

  return (
    <section id="pricing" className="py-20 bg-muted/20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-4">
            Simple, transparent pricing
          </h2>
          <p className="text-muted-foreground text-lg font-medium">
            Unlock the full potential of AI tone transformation. Choose a plan
            that matches your workflow.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-stretch mb-12">
          {tiers.map((tier) => (
            <Card
              key={tier.name}
              className={cn(
                "p-8 glass-card flex flex-col justify-between relative group hover:scale-[1.005] transition-all duration-300",
                tier.popular
                  ? "border-primary/50 shadow-lg shadow-primary/5 scale-[1.015] md:scale-[1.03] bg-card/80 dark:bg-card/45"
                  : "border-border/40",
              )}
            >
              {tier.popular && (
                <span className="absolute -top-3.5 left-6 px-3 py-1 bg-primary border border-border text-[9px] font-black text-primary-foreground uppercase tracking-widest rounded-md shadow-sm">
                  Most Popular
                </span>
              )}

              <div>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest block mb-2">
                  {tier.name}
                </span>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-black text-foreground">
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

                <ul className="space-y-3 text-sm text-foreground/85 font-semibold">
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
                    }),
                    "w-full font-bold",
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
