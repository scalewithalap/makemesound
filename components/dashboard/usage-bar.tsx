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
    <div className="flex flex-row items-center gap-2.5 sm:gap-6 bg-card border border-border rounded-xl px-2.5 py-1.5 sm:px-4 sm:py-2.5 text-[10px] sm:text-xs text-foreground shadow-neo-sm sm:shadow-neo transition-all duration-200">
      {/* Daily Usage Progress */}
      <div className="flex items-center gap-2" title={`${tier.charAt(0).toUpperCase() + tier.slice(1)} plan daily translations usage`}>
        <span className="font-extrabold text-foreground tracking-wider uppercase text-[9px] sm:text-[10px]">
          Today:
        </span>
        <div className="flex items-center gap-1.5">
          {!isInfinite && (
            <div className="hidden sm:block relative w-24 sm:w-28 h-3.5 bg-muted rounded-full overflow-hidden border border-border">
              <div
                className={`h-full rounded-r-xs transition-all duration-500 ease-out ${barColor}`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          )}
          <span className={`font-mono leading-none text-[10px] sm:text-[11px] ${textColor}`}>
            {limitLabel}
          </span>
        </div>
      </div>

      {/* Separator (visible on desktop) */}
      <div className="hidden sm:block w-0.5 h-5 bg-border/20" />

      {/* Character Limit Info */}
      <div className="flex items-center gap-1 text-foreground/80 font-bold shrink-0">
        <Info className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-foreground/75" />
        <span>
          {charLabel}<span className="hidden sm:inline"> char limit</span>
        </span>
      </div>

      {/* Separator (visible on desktop) */}
      <div className="hidden sm:block w-0.5 h-5 bg-border/20" />

      {/* Real StreakBadge component */}
      <div className="shrink-0">
        <StreakBadge initialStreakData={streakData} />
      </div>
    </div>
  );
}
