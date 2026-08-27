"use client";

import { Info } from "lucide-react";
import StreakBadge, { type StreakData } from "../shared/streak-badge";
import { cn } from "@/lib/utils";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";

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

  // Determine status coloring
  const isCritical = !isInfinite && percentage >= 85;
  const isWarning = !isInfinite && percentage >= 60 && percentage < 85;

  let barColor = "bg-emerald-500 dark:bg-emerald-400";
  let countColor = "text-foreground font-bold";

  if (isCritical) {
    barColor = "bg-rose-500 dark:bg-rose-400 animate-pulse";
    countColor = "text-rose-600 dark:text-rose-400 font-black";
  } else if (isWarning) {
    barColor = "bg-amber-500 dark:bg-amber-400";
    countColor = "text-amber-600 dark:text-amber-400 font-bold";
  }

  // Format limits
  const limitLabel = isInfinite ? "Unlimited" : `${dailyUsed}/${dailyLimit}`;
  const charLabel = maxChars >= 1000 ? `${maxChars / 1000}k` : `${maxChars}`;

  // Tier badge styling matching the app's tokens
  const normalizedTier = (tier.toLowerCase() || "free") as TierName;
  const tierBadges: Record<TierName, { label: string; className: string }> = {
    gold: {
      label: TIER_LIMITS.gold.label,
      className:
        "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 font-bold",
    },
    silver: {
      label: TIER_LIMITS.silver.label,
      className:
        "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/30 font-bold",
    },
    free: {
      label: TIER_LIMITS.free.label,
      className:
        "bg-muted/80 text-muted-foreground border-border/80 font-semibold",
    },
  };

  const currentTierBadge = tierBadges[normalizedTier] || {
    label: TIER_LIMITS[normalizedTier]?.label || tier,
    className:
      "bg-muted/80 text-muted-foreground border-border/80 font-semibold",
  };

  return (
    <div className="bg-card dark:bg-card/70 border border-border/85 dark:border-border/60 rounded-lg p-3.5 text-xs text-foreground shadow-neo-sm hover:shadow-neo transition-all duration-200 flex flex-col gap-2.5">
      {/* Top Row: Today Usage Label & Streak Badge */}
      <div className="flex items-center justify-between gap-2">
        <div
          className="flex items-center gap-1.5 text-xs font-bold leading-none"
          title={`${tier.charAt(0).toUpperCase() + tier.slice(1)} plan daily transformations usage`}
        >
          <span className="text-muted-foreground tracking-wider uppercase text-[11px] font-bold">
            Today:
          </span>
          <span className={cn("text-xs tabular-nums", countColor)}>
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
        <div className="w-full h-2 bg-muted/80 dark:bg-muted/50 rounded-full overflow-hidden border border-border/60 p-px">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500 ease-out",
              barColor,
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}

      {/* Bottom Row: Info & Plan Tier */}
      <div className="flex items-center justify-between text-xs text-muted-foreground font-semibold pt-2.5 border-t border-border/40">
        <div className="flex items-center gap-1.5 leading-0">
          <Info className="w-3.5 h-3.5 text-muted-foreground/80 shrink-0" />
          <span>
            {charLabel} characters limit for {currentTierBadge.label} plan.
          </span>
        </div>
      </div>
    </div>
  );
}
