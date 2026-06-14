"use client";

import React from "react";
import { Info } from "lucide-react";
import StreakBadge, { type StreakData } from "./streak-badge";

interface UsageBarProps {
  tier: string;
  dailyUsed: number;
  dailyLimit: number;
  maxChars: number;
  streakData: StreakData | null;
}

export default function UsageBar({
  tier,
  dailyUsed,
  dailyLimit,
  maxChars,
  streakData,
}: UsageBarProps) {
  const isInfinite = dailyLimit === Infinity;
  const percentage = isInfinite
    ? 0
    : Math.min(100, Math.max(0, (dailyUsed / dailyLimit) * 100));

  // Determine indicator color using solid Neo-Brutalist colors
  let barColor = "bg-emerald-500";
  let textColor = "text-emerald-600 dark:text-emerald-450";
  
  if (!isInfinite) {
    if (percentage > 80) {
      barColor = "bg-rose-500 animate-pulse";
      textColor = "text-rose-600 dark:text-rose-450 font-black";
    } else if (percentage > 60) {
      barColor = "bg-amber-500";
      textColor = "text-amber-600 dark:text-amber-450 font-extrabold";
    }
  }

  // Format limits nicely
  const limitLabel = isInfinite ? "Unlimited" : `${dailyUsed}/${dailyLimit}`;
  const charLabel = maxChars >= 1000 ? `${maxChars / 1000}k` : maxChars;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6 bg-card border-2 border-border rounded-xl px-4 py-2.5 text-xs text-foreground shadow-neo transition-all">
      {/* Daily Usage Progress */}
      <div className="flex items-center gap-3 w-full sm:w-auto" title={`${tier.charAt(0).toUpperCase() + tier.slice(1)} plan daily translations usage`}>
        <span className="font-extrabold text-foreground tracking-wider uppercase text-[10px]">
          Today:
        </span>
        <div className="flex items-center gap-2 flex-1 sm:flex-initial">
          {!isInfinite && (
            <div className="relative w-24 sm:w-28 h-3.5 bg-muted rounded-md overflow-hidden border-2 border-border">
              <div
                className={`h-full rounded-r-xs transition-all duration-500 ease-out ${barColor}`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          )}
          <span className={`text-[11px] font-mono leading-none ${textColor}`}>
            {limitLabel}
          </span>
        </div>
      </div>

      {/* Separator (visible on desktop) */}
      <div className="hidden sm:block w-0.5 h-5 bg-border/20" />

      {/* Character Limit Info */}
      <div className="flex items-center gap-1.5 text-foreground/80 font-bold">
        <Info className="w-3.5 h-3.5 text-foreground/75" />
        <span>
          {charLabel} char limit
        </span>
      </div>

      {/* Separator (visible on desktop) */}
      <div className="hidden sm:block w-0.5 h-5 bg-border/20" />

      {/* Real StreakBadge component */}
      <StreakBadge initialStreakData={streakData} />
    </div>
  );
}
