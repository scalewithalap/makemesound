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
  if (!context) return null;

  const getErrorMessageAndTitle = () => {
    switch (context.error) {
      case "daily_limit":
        return {
          title: "Daily Limit Reached",
          icon: <ShieldAlert className="w-6 h-6 text-amber-500" />,
          description: `You've used all ${context.limit} daily transformations on the ${TIER_LIMITS[context.tier].label} tier today. Upgrade your plan to keep creating without interruption.`,
          iconContainer: "bg-amber-500/10 border-amber-500/20 text-amber-500",
        };
      case "character_limit":
        return {
          title: "Message Too Long",
          icon: <ShieldAlert className="w-6 h-6 text-primary" />,
          description: `Your draft is ${context.inputLength || 0} characters. The ${TIER_LIMITS[context.tier].label} plan supports a maximum of ${context.limit} characters per message. Upgrade for longer transformations.`,
          iconContainer: "bg-primary/10 border-primary/20 text-primary",
        };
      case "rate_limit":
        return {
          title: "Translating Too Fast",
          icon: <ShieldAlert className="w-6 h-6 text-rose-500" />,
          description: `You've exceeded the rate limit of ${context.limit} transformations per minute for the ${TIER_LIMITS[context.tier].label} tier. Wait a moment or upgrade to a higher tier.`,
          iconContainer: "bg-rose-500/10 border-rose-500/20 text-rose-500",
        };
      case "upgrade_prompt":
      default:
        return {
          title: "Upgrade Your Plan",
          icon: <Sparkles className="w-6 h-6 text-primary" />,
          description:
            context.message ||
            "You have reached a limit on your current plan. Upgrade to unlock higher limits.",
          iconContainer: "bg-primary/10 border-primary/20 text-primary",
        };
    }
  };

  const info = getErrorMessageAndTitle();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl p-6 bg-card border-2 border-border shadow-neo-lg rounded-xl">
        <DialogHeader className="items-center text-center">
          <div
            className={cn(
              "mb-2 p-3 border-2 rounded-xl shadow-neo w-fit",
              info.iconContainer,
            )}
          >
            {info.icon}
          </div>
          <DialogTitle className="text-xl font-black text-foreground">
            {info.title}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {info.description}
          </DialogDescription>
        </DialogHeader>

        {/* Interactive Features Matrix */}
        <div className="w-full bg-muted border-2 border-border rounded-xl p-4 my-5 text-left shadow-sm">
          <h4 className="text-[10px] font-black text-muted-foreground mb-3 uppercase tracking-wider">
            Plan Limits Comparison
          </h4>
          <div className="space-y-3.5">
            {/* Free Tier */}
            <div className="flex items-center justify-between text-xs border-b border-border/10 pb-2">
              <span className="font-bold text-foreground">Free</span>
              <span className="text-muted-foreground font-sans text-[10px] font-semibold">
                3 trans/day · 500 chars · 3/min
              </span>
            </div>
            {/* Silver Tier */}
            <div className="flex items-center justify-between text-xs border-b border-border/10 pb-2 bg-primary/10 rounded-md -mx-2 px-2 py-1 font-bold border-2">
              <span className="text-primary flex items-center gap-1">
                Silver{" "}
                <Sparkles className="w-3 h-3 fill-primary text-primary" />
              </span>
              <span className="text-primary font-sans text-[10px]">
                30 trans/day · 2,000 chars · 10/min
              </span>
            </div>
            {/* Gold Tier */}
            <div className="flex items-center justify-between text-xs pb-1 font-bold">
              <span className="text-accent">Gold</span>
              <span className="text-accent font-sans text-[10px]">
                Unlimited · 10,000 chars · 30/min
              </span>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="w-full flex flex-col gap-3">
          <Link
            href="/pricing"
            onClick={onClose}
            className={cn(
              buttonVariants({ variant: "default" }),
              "w-full font-bold cursor-pointer text-sm h-10",
            )}
          >
            Upgrade to Silver
          </Link>

          <div className="flex items-center justify-between gap-4 w-full mt-2">
            <Button
              variant="ghost"
              onClick={onClose}
              className="text-xs text-muted-foreground hover:text-foreground font-bold cursor-pointer p-0 h-auto hover:bg-transparent"
            >
              Maybe later
            </Button>
            <Link
              href="/pricing"
              onClick={onClose}
              className={cn(
                buttonVariants({ variant: "link" }),
                "text-xs font-black text-primary hover:text-primary/95 flex items-center gap-1 cursor-pointer p-0 h-auto hover:no-underline",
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
