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

  // Determine indicator color using modern premium HSL palettes
  let barColor = "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.2)]";
  let textColor = "text-emerald-600";
  
  if (!isInfinite) {
    if (percentage > 80) {
      barColor = "bg-rose-500 shadow-[0_0_14px_rgba(244,63,94,0.4)] animate-pulse";
      textColor = "text-rose-600 font-semibold";
    } else if (percentage > 60) {
      barColor = "bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.3)]";
      textColor = "text-amber-600 font-medium";
    }
  }

  // Format limits nicely
  const limitLabel = isInfinite ? "Unlimited" : `${dailyUsed}/${dailyLimit}`;
  const charLabel = maxChars >= 1000 ? `${maxChars / 1000}k` : maxChars;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6 bg-white/70 backdrop-blur-xs border border-zinc-200/60 rounded-2xl px-4 py-2 text-xs text-zinc-500 shadow-xs transition-all duration-300 hover:border-zinc-300">
      {/* Daily Usage Progress */}
      <div className="flex items-center gap-3 w-full sm:w-auto" title={`${tier.charAt(0).toUpperCase() + tier.slice(1)} plan daily translations usage`}>
        <span className="font-semibold text-zinc-450 tracking-wide uppercase text-[10px]">
          Today:
        </span>
        <div className="flex items-center gap-2 flex-1 sm:flex-initial">
          {!isInfinite && (
            <div className="relative w-24 sm:w-28 h-2 bg-zinc-100 rounded-full overflow-hidden border border-zinc-200/30">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${barColor}`}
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
      <div className="hidden sm:block w-px h-4 bg-zinc-200" />

      {/* Character Limit Info */}
      <div className="flex items-center gap-1.5">
        <Info className="w-3.5 h-3.5 text-zinc-400" />
        <span className="font-medium text-zinc-650">
          {charLabel} char limit
        </span>
      </div>

      {/* Separator (visible on desktop) */}
      <div className="hidden sm:block w-px h-4 bg-zinc-200" />

      {/* Real StreakBadge component */}
      <StreakBadge initialStreakData={streakData} />
    </div>
  );
}
