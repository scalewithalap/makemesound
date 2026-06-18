"use client";

import React from "react";
import { Info } from "lucide-react";
import StreakBadge, { type StreakData } from "../shared/streak-badge";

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
  let textColor = "text-emerald-600 dark:text-emerald-400";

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
    <div className="bg-card border border-border rounded-xl p-3 text-xs text-foreground shadow-neo-sm hover:shadow-neo transition-all duration-200 flex flex-col gap-2.5">
      {/* Top Row: Today Usage Label & Streak Badge */}
      <div className="flex items-center justify-between">
        <div
          className="flex items-center gap-1.5"
          title={`${tier.charAt(0).toUpperCase() + tier.slice(1)} plan daily transformations usage`}
        >
          <span className="font-extrabold text-foreground/80 tracking-wider uppercase text-[10px]">
            Today:
          </span>
          <span
            className={`font-mono font-bold leading-none text-[11px] ${textColor}`}
          >
            {limitLabel}
          </span>
        </div>

        {/* StreakBadge */}
        <div className="shrink-0">
          <StreakBadge initialStreakData={streakData} />
        </div>
      </div>

      {/* Middle Row: Progress Bar (full-width) */}
      {!isInfinite && (
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden border border-border">
          <div
            className={`h-full rounded-r-xs transition-all duration-500 ease-out ${barColor}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}

      {/* Bottom Row: Info & Plan Tier */}
      <div className="flex items-center justify-between text-[10px] text-muted-foreground font-semibold pt-1.5 border-t border-border/10">
        <div className="flex items-center gap-1">
          <Info className="w-3.5 h-3.5 text-muted-foreground/80 shrink-0" />
          <span>{charLabel} char limit</span>
        </div>
        <span className="capitalize text-[9px] font-black px-1.5 py-0.5 rounded-md bg-muted border border-border text-foreground tracking-wide">
          {tier}
        </span>
      </div>
    </div>
  );
}
