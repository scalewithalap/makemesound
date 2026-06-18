"use client";

import React, { useState, useRef, useEffect } from "react";
import { Flame, ShieldAlert, Award } from "lucide-react";
import { useToast } from "../../ui/toast";
import { useRouter } from "next/navigation";

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  freezeCount: number;
  totalActiveDays: number;
  maxFreezes: number;
  transformationsThisWeek?: number;
  avgTransformationsPerDay?: number;
}

interface StreakBadgeProps {
  initialStreakData: StreakData | null;
}

export default function StreakBadge({ initialStreakData }: StreakBadgeProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [streak, setStreak] = useState<StreakData | null>(initialStreakData);
  const [isFreezing, setIsFreezing] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Sync state with props
  useEffect(() => {
    setStreak(initialStreakData);
  }, [initialStreakData]);

  // Click outside to close popover
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  if (!streak) {
    // Render inactive state
    return (
      <div
        className="flex items-center gap-1 bg-muted/65 border border-border/40 rounded-lg px-2.5 py-1 text-muted-foreground select-none"
        title="No active streak yet"
      >
        <Flame className="w-3.5 h-3.5 text-muted-foreground/60" />
        <span className="font-bold text-[11px] font-mono">0d</span>
      </div>
    );
  }

  const handleUseFreeze = async () => {
    if (isFreezing || streak.freezeCount <= 0) return;
    setIsFreezing(true);

    try {
      const res = await fetch("/api/streaks/freeze", { method: "POST" });
      if (!res.ok) {
        throw new Error("Failed to use freeze");
      }

      const data = await res.json();
      setStreak({
        currentStreak: data.newStreakCount,
        longestStreak: data.longestStreak,
        freezeCount: data.freezeCount,
        totalActiveDays: data.totalActiveDays,
        maxFreezes: streak.maxFreezes,
        transformationsThisWeek: streak.transformationsThisWeek,
        avgTransformationsPerDay: streak.avgTransformationsPerDay,
      });

      showToast("❄️ Streak freeze successfully applied!", "success");
      router.refresh();
    } catch (err) {
      console.error(err);
      showToast("Failed to use freeze.", "error");
    } finally {
      setIsFreezing(false);
    }
  };

  const getMilestoneProgress = () => {
    const count = streak.currentStreak;
    if (count >= 365) return { next: null, label: "Legendary" };
    if (count >= 100) return { next: 365, label: "Centurion" };
    if (count >= 30) return { next: 100, label: "Elite" };
    if (count >= 7) return { next: 30, label: "Streaker" };
    return { next: 7, label: "Novice" };
  };

  const milestone = getMilestoneProgress();

  return (
    <div className="relative" ref={popoverRef}>
      {/* Badge Pill */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold font-mono transition-all duration-300 border cursor-pointer select-none ${
          streak.currentStreak > 0
            ? "bg-amber-400 border-amber-500/30 text-foreground shadow-sm hover:scale-[1.02]"
            : "bg-muted/65 text-muted-foreground border-border/40 hover:bg-muted"
        }`}
      >
        <Flame
          className={`w-3.5 h-3.5 transition-transform duration-300 ${
            streak.currentStreak > 0
              ? "text-amber-700 fill-current hover:scale-110"
              : "text-muted-foreground/60"
          }`}
        />
        <span>{streak.currentStreak}d</span>
      </button>

      {/* Popover Detail Card */}
      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-64 bg-card/95 dark:bg-card/90 backdrop-blur-md border border-border/45 shadow-lg rounded-xl p-4 z-40 select-none animate-scale-up text-foreground">
          {/* Header */}
          <div className="flex items-center gap-2 border-b border-border/30 pb-2 mb-3">
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
            <div>
              <h4 className="text-xs font-bold text-foreground">
                Streak Status
              </h4>
              <p className="text-[10px] text-muted-foreground font-semibold">
                {milestone.label} Level
              </p>
            </div>
          </div>

          {/* Stats Rows */}
          <div className="space-y-2 text-[11px] text-muted-foreground mb-4">
            <div className="flex justify-between">
              <span>Current Streak</span>
              <span className="font-bold text-foreground font-mono">
                {streak.currentStreak} days
              </span>
            </div>
            <div className="flex justify-between">
              <span>Longest Streak</span>
              <span className="font-bold text-foreground font-mono">
                {streak.longestStreak} days
              </span>
            </div>
            <div className="flex justify-between">
              <span>Total Active Days</span>
              <span className="font-bold text-foreground font-mono">
                {streak.totalActiveDays} days
              </span>
            </div>
            <div className="flex justify-between items-center border-t border-border/30 pt-2 mt-1">
              <span className="flex items-center gap-1 font-bold">
                Streak Freezes
                <ShieldAlert className="w-3.5 h-3.5 text-muted-foreground" />
              </span>
              <span className="font-bold text-foreground font-mono">
                {streak.freezeCount}/{streak.maxFreezes}
              </span>
            </div>
            {streak.transformationsThisWeek !== undefined && (
              <div className="border-t border-border/30 pt-2 mt-1 space-y-2">
                <div className="flex justify-between">
                  <span>This Week</span>
                  <span className="font-bold text-foreground font-mono">
                    {streak.transformationsThisWeek} transformations
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Daily Average</span>
                  <span className="font-bold text-foreground font-mono">
                    {streak.avgTransformationsPerDay}/day
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Milestone Badges */}
          {streak.currentStreak >= 7 && (
            <div className="mt-3 pt-2.5 border-t border-border/30 mb-3">
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
                Earned Badges
              </span>
              <div className="flex flex-wrap gap-1.5">
                {streak.currentStreak >= 7 && (
                  <span
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 text-foreground text-[9px] font-bold"
                    title="7-day streak milestone badge"
                  >
                    🔥 7d Streaker
                  </span>
                )}
                {streak.currentStreak >= 30 && (
                  <span
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-indigo-100 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/50 text-foreground text-[9px] font-bold"
                    title="30-day streak milestone badge"
                  >
                    👑 30d Elite
                  </span>
                )}
                {streak.currentStreak >= 100 && (
                  <span
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-violet-100 dark:bg-violet-950/20 border border-violet-200 dark:border-violet-900/50 text-foreground text-[9px] font-bold"
                    title="100-day streak milestone badge"
                  >
                    🎖️ 100d Centurion
                  </span>
                )}
                {streak.currentStreak >= 365 && (
                  <span
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 text-foreground text-[9px] font-bold"
                    title="365-day streak milestone badge"
                  >
                    🌌 365d Legend
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Milestone Target */}
          {milestone.next && (
            <div className="bg-muted/40 border border-border/40 rounded-xl p-2.5 mb-3.5 flex items-start gap-2">
              <Award className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div className="text-[10px] leading-relaxed text-foreground/90 font-medium">
                <span className="font-bold text-primary uppercase block">
                  Next Milestone
                </span>
                Reach{" "}
                <span className="font-bold font-mono">
                  {milestone.next} days
                </span>{" "}
                for a special badge. Only{" "}
                {milestone.next - streak.currentStreak} days left!
              </div>
            </div>
          )}

          {/* Freeze CTA Button */}
          {streak.freezeCount > 0 && (
            <button
              onClick={handleUseFreeze}
              disabled={isFreezing}
              className="w-full py-1.5 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground border border-transparent font-bold text-[10px] tracking-wide uppercase transition-all duration-300 cursor-pointer shadow-sm disabled:opacity-50"
            >
              {isFreezing ? "Applying..." : "Use Streak Freeze"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
