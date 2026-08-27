"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Star,
  ShieldAlert,
  Zap,
  Sparkles,
  ShieldCheck,
  Loader2,
  CircleX,
  BrainCircuit,
} from "lucide-react";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LemonSqueezyEvent {
  event: string;
  [key: string]: unknown;
}

interface LemonSqueezyInstance {
  Setup: (options: {
    eventHandler: (event: LemonSqueezyEvent) => void;
  }) => void;
  Url: {
    Open: (url: string) => void;
    Build: (url: string) => string;
  };
}

declare global {
  interface Window {
    LemonSqueezy?: LemonSqueezyInstance;
  }
}

export interface UpgradeModalContext {
  error: "daily_limit" | "character_limit" | "rate_limit" | "upgrade_prompt";
  limit: number;
  used?: number;
  inputLength?: number;
  tier: TierName;
  message: string;
}

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  context: UpgradeModalContext | null;
}

export default function UpgradeModal({
  isOpen,
  onClose,
  context,
}: UpgradeModalProps) {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<
    "monthly" | "yearly" | "lifetime"
  >("monthly");
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  // Setup Lemon Squeezy overlay listener
  useEffect(() => {
    if (typeof window !== "undefined" && window.LemonSqueezy) {
      window.LemonSqueezy.Setup({
        eventHandler: (event: LemonSqueezyEvent) => {
          if (event.event === "Checkout.Success") {
            onClose();
            router.refresh();
          }
        },
      });
    }
  }, [router, onClose]);

  if (!context) return null;

  const currentTier = (context.tier?.toLowerCase() || "free") as TierName;

  const handleCheckout = async (targetTier: "silver" | "gold") => {
    if (loadingTier) return;
    setLoadingTier(targetTier);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier: targetTier,
          interval: billingCycle,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to initiate checkout");
      }

      let { checkout_url } = await res.json();

      const LemonSqueezy = window.LemonSqueezy;
      if (LemonSqueezy) {
        if (typeof LemonSqueezy.Url.Build === "function") {
          checkout_url = LemonSqueezy.Url.Build(checkout_url);
        }
        LemonSqueezy.Url.Open(checkout_url);
      } else {
        window.location.href = checkout_url;
      }
    } catch (err) {
      console.error("Checkout trigger error:", err);
      // Fallback to pricing page if overlay fails
      router.push("/pricing");
      onClose();
    } finally {
      setLoadingTier(null);
    }
  };

  const getContextAlert = () => {
    switch (context.error) {
      case "daily_limit":
        return {
          title: "Daily Limit Reached",
          icon: <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />,
          description: `You've used all ${context.limit} daily transformations on ${TIER_LIMITS[context.tier]?.label || "Free"}. Upgrade to create without interruptions.`,
        };
      case "character_limit":
        return {
          title: "Message Length Exceeded",
          icon: <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />,
          description: `Your draft is ${context.inputLength || 0} characters. The ${TIER_LIMITS[context.tier]?.label || "Free"} tier supports up to ${context.limit} characters.`,
        };
      case "rate_limit":
        return {
          title: "Rate Limit Exceeded",
          icon: <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0" />,
          description: `You've exceeded the speed limit of ${context.limit} transformations per minute. Upgrade for higher concurrency.`,
        };
      case "upgrade_prompt":
      default:
        return null;
    }
  };

  const alertInfo = getContextAlert();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="sm:max-w-4xl lg:max-w-5xl p-5 sm:p-6 lg:p-7 bg-card border-2 border-border shadow-2xl rounded-2xl max-h-[94vh] md:max-h-none overflow-y-auto md:overflow-y-visible scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden text-foreground"
        showCloseButton={true}
      >
        {/* Modal Header */}
        <DialogHeader className="p-0 text-left">
          <DialogTitle className="text-xl sm:text-2xl font-black text-foreground tracking-tight leading-none">
            Upgrade Your Plan
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-muted-foreground font-semibold leading-none mt-1">
            Unlock higher character capacities, faster processing, and premium
            AI models.
          </DialogDescription>
        </DialogHeader>

        {/* Dynamic Context Warning Banner */}
        {alertInfo && (
          <div className="mt-2.5 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 text-xs font-medium animate-in fade-in-50">
            {alertInfo.icon}
            <div>
              <span className="font-bold">{alertInfo.title}: </span>
              <span className="text-muted-foreground font-semibold">
                {alertInfo.description}
              </span>
            </div>
          </div>
        )}

        {/* 3-Way Billing Interval Switcher */}
        <div className="flex justify-center my-3 sm:my-4">
          <div className="inline-flex items-center p-1 bg-muted/60 dark:bg-muted/30 backdrop-blur-md rounded-full border border-border/80 shadow-xs">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={cn(
                "flex items-center justify-center px-4 py-2 text-xs font-bold rounded-full transition-all duration-200 cursor-pointer select-none leading-none",
                billingCycle === "monthly"
                  ? "bg-card text-foreground shadow-sm border border-border/70"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/40 border border-transparent",
              )}
            >
              <span>Monthly</span>
            </button>

            <button
              type="button"
              onClick={() => setBillingCycle("yearly")}
              className={cn(
                "flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-full transition-all duration-200 cursor-pointer select-none leading-none",
                billingCycle === "yearly"
                  ? "bg-card text-foreground shadow-sm border border-border/70"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/40 border border-transparent",
              )}
            >
              <span>Yearly</span>
              <span
                className={cn(
                  "px-2 py-2 rounded-full text-[10px] font-bold uppercase tracking-wide leading-0 transition-colors",
                  billingCycle === "yearly"
                    ? "bg-emerald-500 text-white shadow-2xs"
                    : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                )}
              >
                Save 20%
              </span>
            </button>

            <button
              type="button"
              onClick={() => setBillingCycle("lifetime")}
              className={cn(
                "flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-full transition-all duration-200 cursor-pointer select-none leading-none",
                billingCycle === "lifetime"
                  ? "bg-card text-foreground shadow-sm border border-border/70"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/40 border border-transparent",
              )}
            >
              <span>Lifetime</span>
              <span
                className={cn(
                  "px-2 py-2 rounded-full text-[10px] font-bold uppercase tracking-wide leading-0 transition-colors",
                  billingCycle === "lifetime"
                    ? "bg-primary text-primary-foreground shadow-2xs"
                    : "bg-primary/15 text-primary",
                )}
              >
                Best Value
              </span>
            </button>
          </div>
        </div>

        {/* 3-Column Plan Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 lg:gap-5 items-stretch">
          {/* 1. FREE PLAN */}
          <div
            className={cn(
              "flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-card border-2 transition-all duration-200",
              currentTier === "free"
                ? "border-border/90 bg-muted/20"
                : "border-border/50 hover:border-border",
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg sm:text-xl font-black text-foreground tracking-tight">
                  {TIER_LIMITS.free.name}
                </h3>
                {currentTier === "free" && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-muted text-muted-foreground border border-border">
                    Active Plan
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground font-semibold mt-1 min-h-0 sm:min-h-7 leading-snug">
                {TIER_LIMITS.free.description}
              </p>

              <div className="mt-2.5 sm:mt-3 mb-3.5 sm:mb-4 flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
                  {TIER_LIMITS.free.price}
                </span>
                <span className="text-xs text-muted-foreground font-bold">
                  {TIER_LIMITS.free.period}
                </span>
              </div>

              <div className="mb-3.5 sm:mb-4">
                <button
                  disabled
                  type="button"
                  className="leading-none w-full py-2.5 px-3.5 rounded-lg bg-muted text-muted-foreground text-xs md:text-sm font-bold cursor-not-allowed text-center border border-border/60"
                >
                  {currentTier === "free" ? "Current Plan" : "Free Forever"}
                </button>
              </div>

              <ul className="space-y-2 sm:space-y-2.5 text-xs text-foreground/90 font-semibold">
                {TIER_LIMITS.free.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary shrink-0 font-bold mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 2. SILVER PLAN */}
          <div
            className={cn(
              "flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-card border-2 transition-all duration-200 relative group hover:scale-[1.01]",
              currentTier === "silver"
                ? "border-primary/60 shadow-neo-sm"
                : "border-border/80 hover:border-primary/40 hover:shadow-neo-sm",
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg sm:text-xl font-black text-foreground tracking-tight">
                  {TIER_LIMITS.silver.name}
                </h3>
                {currentTier === "silver" ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
                    Active Plan
                  </span>
                ) : (
                  TIER_LIMITS.silver.popular && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
                      <Star className="w-2.5 h-2.5 fill-primary text-primary" />
                      Most Popular
                    </span>
                  )
                )}
              </div>
              <p className="text-xs text-muted-foreground font-semibold mt-1 min-h-0 sm:min-h-7 leading-snug">
                {TIER_LIMITS.silver.description}
              </p>

              <div className="mt-2.5 sm:mt-3 mb-3.5 sm:mb-4 flex items-baseline gap-x-1.5">
                {billingCycle === "yearly" && (
                  <span className="text-sm sm:text-base font-bold text-muted-foreground line-through decoration-muted-foreground/60 mr-0.5">
                    {TIER_LIMITS.silver.monthlyPrice}
                  </span>
                )}
                {billingCycle === "lifetime" &&
                  TIER_LIMITS.silver.lifetimeOriginalPrice && (
                    <span className="text-sm sm:text-base font-bold text-muted-foreground line-through decoration-muted-foreground/60 mr-0.5">
                      {TIER_LIMITS.silver.lifetimeOriginalPrice}
                    </span>
                  )}
                <span className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
                  {billingCycle === "monthly" &&
                    TIER_LIMITS.silver.monthlyPrice}
                  {billingCycle === "yearly" && TIER_LIMITS.silver.yearlyPrice}
                  {billingCycle === "lifetime" &&
                    TIER_LIMITS.silver.lifetimePrice}
                </span>
                <span className="text-xs text-muted-foreground font-bold">
                  {billingCycle === "lifetime" ? "one-time" : "/month"}
                </span>
              </div>

              <div className="mb-3.5 sm:mb-4">
                {currentTier === "silver" ? (
                  <button
                    disabled
                    type="button"
                    className="leading-none w-full py-2.5 px-3.5 rounded-lg bg-muted text-muted-foreground text-xs md:text-sm font-bold cursor-not-allowed text-center border border-border/60"
                  >
                    Current Plan
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleCheckout("silver")}
                    disabled={loadingTier !== null}
                    className={cn(
                      buttonVariants({ variant: "default" }),
                      "leading-none w-full text-xs md:text-sm font-bold text-center h-auto py-2.5 px-3.5 rounded-lg cursor-pointer",
                    )}
                  >
                    {loadingTier === "silver" ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                        Opening Checkout...
                      </>
                    ) : (
                      <p className="flex flex-wrap items-center justify-center gap-1">
                        {TIER_LIMITS.silver.chooseCta}
                        {billingCycle === "monthly" && (
                          <span className="font-semibold text-primary-foreground">
                            at {TIER_LIMITS.silver.monthlyPrice}/month
                          </span>
                        )}
                        {billingCycle === "yearly" && (
                          <span className="font-semibold text-primary-foreground">
                            at {TIER_LIMITS.silver.annualBilledTotal}/year
                          </span>
                        )}
                        {billingCycle === "lifetime" && (
                          <span className="font-semibold text-primary-foreground">
                            & Save 50% for Life
                          </span>
                        )}
                      </p>
                    )}
                  </button>
                )}
              </div>

              <ul className="space-y-2 sm:space-y-2.5 text-xs text-foreground/90 font-semibold">
                {TIER_LIMITS.silver.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary shrink-0 font-bold mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3. GOLD PLAN (Flagship Highlight) */}
          <div
            className={cn(
              "flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-card border-2 transition-all duration-200 relative group hover:scale-[1.01]",
              currentTier === "gold"
                ? "border-primary/60 shadow-neo"
                : "border-primary/80 shadow-neo-sm hover:shadow-neo",
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg sm:text-xl font-black text-foreground tracking-tight">
                  {TIER_LIMITS.gold.name}
                </h3>
                {currentTier === "gold" ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
                    Active Plan
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-primary text-primary-foreground border border-primary/30 shadow-2xs">
                    <Sparkles className="w-2.5 h-2.5 fill-current" />
                    Most Popular
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground font-semibold mt-1 min-h-0 sm:min-h-7 leading-snug">
                {TIER_LIMITS.gold.description}
              </p>

              <div className="mt-2.5 sm:mt-3 mb-3.5 sm:mb-4 flex items-baseline gap-x-1.5">
                {billingCycle === "yearly" && (
                  <span className="text-sm sm:text-base font-bold text-muted-foreground line-through decoration-muted-foreground/60 mr-0.5">
                    {TIER_LIMITS.gold.monthlyPrice}
                  </span>
                )}
                {billingCycle === "lifetime" &&
                  TIER_LIMITS.gold.lifetimeOriginalPrice && (
                    <span className="text-sm sm:text-base font-bold text-muted-foreground line-through decoration-muted-foreground/60 mr-0.5">
                      {TIER_LIMITS.gold.lifetimeOriginalPrice}
                    </span>
                  )}
                <span className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
                  {billingCycle === "monthly" && TIER_LIMITS.gold.monthlyPrice}
                  {billingCycle === "yearly" && TIER_LIMITS.gold.yearlyPrice}
                  {billingCycle === "lifetime" &&
                    TIER_LIMITS.gold.lifetimePrice}
                </span>
                <span className="text-xs text-muted-foreground font-bold">
                  {billingCycle === "lifetime" ? "one-time" : "/month"}
                </span>
              </div>

              <div className="mb-3.5 sm:mb-4">
                {currentTier === "gold" ? (
                  <button
                    disabled
                    type="button"
                    className="leading-none w-full py-2.5 px-3.5 rounded-lg bg-muted text-muted-foreground text-xs md:text-sm font-bold cursor-not-allowed text-center border border-border/60"
                  >
                    Current Plan
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleCheckout("gold")}
                    disabled={loadingTier !== null}
                    className={cn(
                      buttonVariants({ variant: "default" }),
                      "leading-none w-full text-xs md:text-sm font-bold text-center h-auto py-2.5 px-3.5 rounded-lg shadow-neo hover:shadow-neo-lg cursor-pointer",
                    )}
                  >
                    {loadingTier === "gold" ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                        Opening Checkout...
                      </>
                    ) : (
                      <p className="flex flex-wrap items-center justify-center gap-1">
                        {TIER_LIMITS.gold.chooseCta}
                        {billingCycle === "monthly" && (
                          <span className="font-semibold text-primary-foreground">
                            at {TIER_LIMITS.gold.monthlyPrice}/month
                          </span>
                        )}
                        {billingCycle === "yearly" && (
                          <span className="font-semibold text-primary-foreground">
                            at {TIER_LIMITS.gold.annualBilledTotal}/year
                          </span>
                        )}
                        {billingCycle === "lifetime" && (
                          <span className="font-semibold text-primary-foreground">
                            & Save 60% for Life
                          </span>
                        )}
                      </p>
                    )}
                  </button>
                )}
              </div>

              <ul className="space-y-2 sm:space-y-2.5 text-xs text-foreground/90 font-semibold">
                {TIER_LIMITS.gold.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-primary shrink-0 font-bold mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Feature Badges & Reassurance Area */}
        <div className="pt-1.5 sm:pt-3">
          <p className="text-[10px] sm:text-[11px] font-black text-muted-foreground uppercase tracking-wider text-center mb-2.5 sm:mb-3">
            All Paid Plans Include:
          </p>

          {/* Feature Badges with Micro-Icons */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60 text-foreground text-[11px] sm:text-xs font-bold border border-border/80 shadow-2xs hover:bg-muted transition-colors">
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
              Faster Responses
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60 text-foreground text-[11px] sm:text-xs font-bold border border-border/80 shadow-2xs hover:bg-muted transition-colors">
              <BrainCircuit className="w-3.5 h-3.5 text-primary" />
              Advanced AI Models
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60 text-foreground text-[11px] sm:text-xs font-bold border border-border/80 shadow-2xs hover:bg-muted transition-colors">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
              14-Day Money Back Guarantee
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60 text-foreground text-[11px] sm:text-xs font-bold border border-border/80 shadow-2xs hover:bg-muted transition-colors">
              <CircleX className="w-3.5 h-3.5 text-indigo-500" />
              Cancel Anytime
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
