"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ShieldAlert } from "lucide-react";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface UpgradeModalContext {
  error: "daily_limit" | "character_limit" | "rate_limit";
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
  if (!context) return null;

  const getErrorMessageAndTitle = () => {
    switch (context.error) {
      case "daily_limit":
        return {
          title: "Daily Limit Reached",
          icon: <ShieldAlert className="w-8 h-8 text-amber-500" />,
          description: `You've used all ${context.limit} daily transformations on the ${TIER_LIMITS[context.tier].label} tier today. Upgrade your plan to keep creating without interruption.`,
        };
      case "character_limit":
        return {
          title: "Message Too Long",
          icon: <ShieldAlert className="w-8 h-8 text-primary" />,
          description: `Your draft is ${context.inputLength || 0} characters. The ${TIER_LIMITS[context.tier].label} plan supports a maximum of ${context.limit} characters per message. Upgrade for longer transformations.`,
        };
      case "rate_limit":
        return {
          title: "Translating Too Fast",
          icon: <ShieldAlert className="w-8 h-8 text-rose-500" />,
          description: `You've exceeded the rate limit of ${context.limit} transformations per minute for the ${TIER_LIMITS[context.tier].label} tier. Wait a moment or upgrade to a higher tier.`,
        };
      default:
        return {
          title: "Upgrade Your Plan",
          icon: <Sparkles className="w-8 h-8 text-primary" />,
          description:
            context.message ||
            "You have reached a limit on your current plan. Upgrade to unlock higher limits.",
        };
    }
  };

  const info = getErrorMessageAndTitle();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg p-6 bg-card border-2 border-border shadow-neo-lg rounded-xl flex flex-col items-center text-center">
        {/* Dynamic Header Icon */}
        <div className="mb-4 p-3 bg-muted border-2 border-border rounded-xl shadow-neo w-fit">
          {info.icon}
        </div>

        {/* Title & Description */}
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-xl sm:text-2xl font-black text-foreground">
            {info.title}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm leading-relaxed max-w-md font-semibold mt-1">
            {info.description}
          </DialogDescription>
        </DialogHeader>

        {/* Interactive Features Matrix */}
        <div className="w-full bg-muted border-2 border-border rounded-xl p-4 my-5 text-left shadow-sm">
          <h4 className="text-[10px] font-black text-muted-foreground mb-3">
            Plan Limits Comparison
          </h4>
          <div className="space-y-3.5">
            {/* Free Tier */}
            <div className="flex items-center justify-between text-xs border-b border-border/10 pb-2">
              <span className="font-bold text-foreground">Free</span>
              <span className="text-muted-foreground font-mono text-[10px] font-semibold">
                3 trans/day · 500 chars · 3/min
              </span>
            </div>
            {/* Silver Tier */}
            <div className="flex items-center justify-between text-xs border-b border-border/10 pb-2 bg-primary/10 rounded-md -mx-2 px-2 py-1 font-bold border-2">
              <span className="text-primary flex items-center gap-1">
                Silver{" "}
                <Sparkles className="w-3 h-3 fill-primary text-primary" />
              </span>
              <span className="text-primary font-mono text-[10px]">
                30 trans/day · 2,000 chars · 10/min
              </span>
            </div>
            {/* Gold Tier */}
            <div className="flex items-center justify-between text-xs pb-1 font-bold">
              <span className="text-accent">Gold</span>
              <span className="text-accent font-mono text-[10px]">
                Unlimited · 10,000 chars · 30/min
              </span>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="w-full flex flex-col gap-3.5">
          <Link
            href="/pricing"
            onClick={onClose}
            className={cn(
              buttonVariants({ variant: "default" }),
              "w-full text-center py-6 font-bold text-base",
            )}
          >
            Upgrade to Silver
          </Link>

          <div className="flex items-center justify-between gap-4 w-full">
            <Button
              variant="ghost"
              onClick={onClose}
              className="text-xs text-muted-foreground hover:text-foreground font-bold"
            >
              Maybe later
            </Button>
            <Link
              href="/pricing"
              onClick={onClose}
              className={cn(
                buttonVariants({ variant: "link" }),
                "text-xs font-black text-primary hover:text-primary/95 flex items-center gap-1",
              )}
            >
              View Gold Plan &rarr;
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
