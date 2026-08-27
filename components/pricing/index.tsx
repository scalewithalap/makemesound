"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, HelpCircle } from "lucide-react";
import CheckoutButton from "./checkout-button";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TIER_LIMITS } from "@/lib/config/tier-limits";

interface VariantIds {
  silverMonthly: string;
  silverAnnual: string;
  silverLifetime: string;
  goldMonthly: string;
  goldAnnual: string;
  goldLifetime: string;
}

interface PricingClientProps {
  initialTier: string;
  isLoggedIn: boolean;
  variantIds: VariantIds;
}

export default function PricingClient({
  initialTier = "free",
  isLoggedIn,
  variantIds,
}: PricingClientProps) {
  const [billingInterval, setBillingInterval] = useState<
    "monthly" | "annual" | "lifetime"
  >("monthly");

  const tier = initialTier.toLowerCase();

  // Helper to determine variant ID to charge
  const getSilverVariantId = () => {
    if (billingInterval === "monthly") return variantIds.silverMonthly;
    if (billingInterval === "annual") return variantIds.silverAnnual;
    return variantIds.silverLifetime;
  };

  const getGoldVariantId = () => {
    if (billingInterval === "monthly") return variantIds.goldMonthly;
    if (billingInterval === "annual") return variantIds.goldAnnual;
    return variantIds.goldLifetime;
  };

  return (
    <div className="relative overflow-hidden transition-colors duration-200 py-16">
      {/* Decorative gradients (subtle) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-150 bg-radial-gradient from-primary/10 via-transparent to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-48 left-1/4 w-125 h-125 bg-primary/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Container */}
      <main className="relative z-10 flex flex-col items-center max-w-6xl mx-auto px-6 text-center w-full">
        {/* Title */}
        <h1 className="text-4xl sm:text-5xl font-black mb-4 text-foreground">
          Simple, transparent pricing
        </h1>
        <p className="text-primary text-xs font-black uppercase tracking-wider mb-2.5 bg-primary/5 px-3 py-1.5 rounded-full border border-primary/10">
          Trusted by 12,000+ writers worldwide
        </p>
        <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mb-10 leading-relaxed font-medium">
          Unlock the full potential of AI voice transformations. Choose a plan
          that matches your writing style and limits.
        </p>

        {/* Toggle Billing Interval */}
        <div className="inline-flex items-center p-1 bg-card/65 dark:bg-card/25 border border-border/40 rounded-xl shadow-sm mb-16 relative backdrop-blur-md">
          <button
            onClick={() => setBillingInterval("monthly")}
            className={cn(
              "px-5 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer border",
              billingInterval === "monthly"
                ? "bg-primary text-primary-foreground border-transparent shadow-md shadow-primary/15 scale-105"
                : "bg-transparent text-muted-foreground border-transparent hover:text-foreground",
            )}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingInterval("annual")}
            className={cn(
              "px-5 py-2 text-xs font-bold rounded-lg transition-all duration-200 relative cursor-pointer border",
              billingInterval === "annual"
                ? "bg-primary text-primary-foreground border-transparent shadow-md shadow-primary/15 scale-105"
                : "bg-transparent text-muted-foreground border-transparent hover:text-foreground",
            )}
          >
            Annual
            <span className="absolute -top-3.5 -right-3.5 px-1.5 py-0.5 bg-emerald-500 text-[7px] font-black text-white uppercase tracking-wider rounded-md border border-border/20 shadow-sm">
              Save 20%
            </span>
          </button>
          <button
            onClick={() => setBillingInterval("lifetime")}
            className={cn(
              "px-5 py-2 text-xs font-bold rounded-lg transition-all duration-200 relative cursor-pointer border",
              billingInterval === "lifetime"
                ? "bg-primary text-primary-foreground border-transparent shadow-md shadow-primary/15 scale-105"
                : "bg-transparent text-muted-foreground border-transparent hover:text-foreground",
            )}
          >
            Lifetime
            <span className="absolute -top-3.5 -right-4 px-1.5 py-0.5 bg-accent text-[7px] font-black text-accent-foreground uppercase tracking-wider rounded-md border border-border/20 shadow-sm">
              Best Value
            </span>
          </button>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl items-stretch">
          {/* Plan 1: Free */}
          <Card className="flex flex-col justify-between p-8 text-left glass-card border border-border/40 hover:scale-[1.005] transition-all duration-300">
            <div>
              <span className="text-muted-foreground text-xs font-bold uppercase tracking-wider block mb-2">
                {TIER_LIMITS.free.name} Plan
              </span>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl font-black text-foreground">
                  {TIER_LIMITS.free.price}
                </span>
                <span className="text-muted-foreground text-sm font-semibold">
                  {TIER_LIMITS.free.period}
                </span>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                {TIER_LIMITS.free.description}
              </p>

              <div className="border-t border-border/10 my-6" />

              <ul className="space-y-3.5 text-sm text-foreground/90 font-medium">
                {TIER_LIMITS.free.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              {tier === "free" ? (
                <Button
                  disabled
                  variant="outline"
                  className="w-full cursor-not-allowed opacity-60"
                >
                  {TIER_LIMITS.free.chooseCta}
                </Button>
              ) : (
                <Link
                  href={isLoggedIn ? "/dashboard" : "/login"}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "w-full",
                  )}
                >
                  {isLoggedIn ? "Go to Dashboard" : "Sign Up Free"}
                </Link>
              )}
            </div>
          </Card>

          {/* Plan 2: Silver */}
          <Card className="flex flex-col justify-between p-8 text-left glass-card border border-border/40 hover:scale-[1.005] transition-all duration-300">
            <div>
              <span className="text-muted-foreground text-xs font-bold uppercase tracking-wider block mb-2">
                {TIER_LIMITS.silver.name} Plan
              </span>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl font-black text-foreground">
                  {billingInterval === "monthly" && TIER_LIMITS.silver.monthlyPrice}
                  {billingInterval === "annual" &&
                    (TIER_LIMITS.silver.annualBilledTotal || "$119.50")}
                  {billingInterval === "lifetime" &&
                    (TIER_LIMITS.silver.lifetimePrice || "$199")}
                </span>
                <span className="text-muted-foreground text-sm font-semibold">
                  {billingInterval === "monthly" && "/mo"}
                  {billingInterval === "annual" && "/yr"}
                  {billingInterval === "lifetime" && " one-time"}
                </span>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                {TIER_LIMITS.silver.description}
              </p>

              <div className="border-t border-border/10 my-6" />

              <ul className="space-y-3.5 text-sm text-foreground/90 font-medium">
                {TIER_LIMITS.silver.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              {tier === "silver" ? (
                <Button
                  disabled
                  variant="outline"
                  className="w-full cursor-not-allowed opacity-60"
                >
                  Current Plan
                </Button>
              ) : isLoggedIn ? (
                <CheckoutButton
                  productId={getSilverVariantId()}
                  className="w-full"
                  variant="default"
                >
                  Upgrade to {TIER_LIMITS.silver.name}
                </CheckoutButton>
              ) : (
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "default" }),
                    "w-full",
                  )}
                >
                  Upgrade to {TIER_LIMITS.silver.name}
                </Link>
              )}
            </div>
          </Card>

          {/* Plan 3: Gold (Most Popular) */}
          <Card className="gold-glowing-card flex flex-col justify-between p-10 md:p-12 text-left glass-card relative min-h-145 transition-all duration-300 bg-card/90 dark:bg-card/60 shadow-2xl">
            {/* Subtle background gradient glow unique to Gold card */}
            <div className="absolute inset-0 rounded-2xl bg-linear-to-b from-primary/10 via-violet-500/5 to-fuchsia-500/10 blur-xl opacity-90 -z-10 pointer-events-none" />

            {TIER_LIMITS.gold.popular && (
              <span className="absolute -top-3.5 left-8 px-3.5 py-1.5 bg-primary border border-border/30 text-[10px] font-black text-primary-foreground uppercase tracking-wider rounded-md shadow-md animate-pulse">
                🔥 Most Popular
              </span>
            )}

            <div>
              <span className="text-muted-foreground text-xs font-bold uppercase tracking-wider block mb-2">
                {TIER_LIMITS.gold.name} Plan
              </span>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl sm:text-5xl font-black text-foreground">
                  {billingInterval === "monthly" && TIER_LIMITS.gold.monthlyPrice}
                  {billingInterval === "annual" &&
                    (TIER_LIMITS.gold.annualBilledTotal || "$199.50")}
                  {billingInterval === "lifetime" &&
                    (TIER_LIMITS.gold.lifetimePrice || "$349")}
                </span>
                <span className="text-muted-foreground text-sm font-semibold">
                  {billingInterval === "monthly" && "/mo"}
                  {billingInterval === "annual" && "/yr"}
                  {billingInterval === "lifetime" && " one-time"}
                </span>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                {TIER_LIMITS.gold.description}
              </p>

              <div className="border-t border-border/10 my-6" />

              <ul className="space-y-3.5 text-sm text-foreground/90 font-medium">
                {TIER_LIMITS.gold.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 relative z-10">
              {tier === "gold" ? (
                <Button
                  disabled
                  variant="outline"
                  className="w-full cursor-not-allowed opacity-60"
                >
                  Current Plan
                </Button>
              ) : isLoggedIn ? (
                <CheckoutButton
                  productId={getGoldVariantId()}
                  className="w-full font-black shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-transform duration-200"
                  variant="secondary"
                >
                  Upgrade to {TIER_LIMITS.gold.name}
                </CheckoutButton>
              ) : (
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "secondary" }),
                    "w-full font-black shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-transform duration-200",
                  )}
                >
                  Upgrade to {TIER_LIMITS.gold.name}
                </Link>
              )}
              <p className="text-[10px] font-bold text-center text-muted-foreground uppercase tracking-widest mt-3.5">
                🛡️ 30-Day Money-Back Guarantee
              </p>
            </div>
          </Card>
        </div>

        {/* FAQs */}
        <section className="mt-28 w-full max-w-4xl text-left border-t border-border pt-16">
          <h2 className="text-2xl font-black text-foreground mb-8 text-center flex items-center justify-center gap-2">
            <HelpCircle className="w-6 h-6 text-primary" />
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2 border border-border/40 p-5 rounded-2xl bg-card/50 dark:bg-card/25 backdrop-blur-sm shadow-sm hover:scale-[1.005] hover:bg-card/70 dark:hover:bg-card/35 transition-all duration-300">
              <h4 className="font-bold text-foreground">
                How do Lemon Squeezy checkouts work?
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                When you click upgrade, Lemon Squeezy loads a secure overlay
                checkout right on this page. You can complete payments via
                Credit Card, Apple Pay, Google Pay, or other local payment
                methods.
              </p>
            </div>
            <div className="space-y-2 border border-border/40 p-5 rounded-2xl bg-card/50 dark:bg-card/25 backdrop-blur-sm shadow-sm hover:scale-[1.005] hover:bg-card/70 dark:hover:bg-card/35 transition-all duration-300">
              <h4 className="font-bold text-foreground">
                Can I change or cancel my plan later?
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Yes, absolutely! Logged-in users can click "Manage Subscription"
                directly in their dashboard to open the secure portal. From
                there, you can cancel, switch billing cycles, or update billing
                info.
              </p>
            </div>
            <div className="space-y-2 border border-border/40 p-5 rounded-2xl bg-card/50 dark:bg-card/25 backdrop-blur-sm shadow-sm hover:scale-[1.005] hover:bg-card/70 dark:hover:bg-card/35 transition-all duration-300">
              <h4 className="font-bold text-foreground">
                What is the "Lifetime" option?
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                The Lifetime plan is a single one-time payment. Once purchased,
                you get permanent access to that tier ({TIER_LIMITS.silver.name} or {TIER_LIMITS.gold.name} features)
                forever with no recurring monthly or annual subscription fees.
              </p>
            </div>
            <div className="space-y-2 border border-border/40 p-5 rounded-2xl bg-card/50 dark:bg-card/25 backdrop-blur-sm shadow-sm hover:scale-[1.005] hover:bg-card/70 dark:hover:bg-card/35 transition-all duration-300">
              <h4 className="font-bold text-foreground">
                Is my payment secure?
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Yes. All transactions are securely processed and encrypted by
                Lemon Squeezy, a merchant of record complying with top-tier
                security standards (PCI-DSS compliant).
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
