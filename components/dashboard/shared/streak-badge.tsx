"use client";

import React, { useState, useEffect } from "react";
import {
  Flame,
  Award,
  Trophy,
  Zap,
  Calendar,
  Snowflake,
  Sparkles,
  Lock,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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

const MILESTONES = [
  {
    days: 7,
    label: "7d Streaker",
    icon: Flame,
    unlockedBg:
      "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
    unlockedGlow: "shadow-amber-500/10",
    desc: "Maintain a 7-day daily sound streak.",
  },
  {
    days: 30,
    label: "30d Elite",
    icon: Zap,
    unlockedBg:
      "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
    unlockedGlow: "shadow-indigo-500/10",
    desc: "Consistent transformation master for a full month.",
  },
  {
    days: 100,
    label: "100d Centurion",
    icon: Award,
    unlockedBg:
      "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/30",
    unlockedGlow: "shadow-violet-500/10",
    desc: "Triple-digit powerhouse audio consistency.",
  },
  {
    days: 365,
    label: "365d Legend",
    icon: Trophy,
    unlockedBg:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    unlockedGlow: "shadow-emerald-500/10",
    desc: "A full year of continuous transformation mastery.",
  },
];

export default function StreakBadge({ initialStreakData }: StreakBadgeProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [streak, setStreak] = useState<StreakData | null>(initialStreakData);
  const [isFreezing, setIsFreezing] = useState(false);

  // Sync state with props
  useEffect(() => {
    setStreak(initialStreakData);
  }, [initialStreakData]);

  if (!streak) {
    return (
      <div
        className="flex items-center gap-1 bg-muted/65 border border-border/40 rounded-lg px-2.5 py-1 text-muted-foreground select-none"
        title="No active streak yet"
      >
        <Flame className="w-3.5 h-3.5 text-muted-foreground/60" />
        <span className="font-bold text-[11px] font-sans">0d</span>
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
    if (count >= 365) return { next: null, label: "Legendary", prev: 100 };
    if (count >= 100) return { next: 365, label: "Centurion", prev: 30 };
    if (count >= 30) return { next: 100, label: "Elite", prev: 7 };
    if (count >= 7) return { next: 30, label: "Streaker", prev: 0 };
    return { next: 7, label: "Novice", prev: 0 };
  };

  const milestone = getMilestoneProgress();
  const nextTarget = milestone.next;
  const progressPercent = nextTarget
    ? Math.min(
        100,
        Math.max(
          0,
          ((streak.currentStreak - milestone.prev) /
            (nextTarget - milestone.prev)) *
            100,
        ),
      )
    : 100;

  return (
    <>
      {/* Badge Pill Trigger */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-bold font-sans transition-all duration-300 border cursor-pointer select-none leading-none",
          streak.currentStreak > 0
            ? "bg-amber-400 border-amber-500/30 text-foreground shadow-sm hover:scale-[1.03] hover:shadow-md active:scale-[0.98]"
            : "bg-muted/65 text-muted-foreground border-border/40 hover:bg-muted active:scale-[0.98]",
        )}
        title="View Streak Details & Achievements"
        type="button"
      >
        <Flame
          className={cn(
            "w-3.5 h-3.5 transition-transform duration-300",
            streak.currentStreak > 0
              ? "text-amber-800 fill-current hover:scale-110"
              : "text-muted-foreground/60",
          )}
        />
        <span className="mt-0.5">{streak.currentStreak}d</span>
      </button>

      {/* High-End Large Streak Hub Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-2xl md:max-w-3xl p-0 overflow-hidden bg-card border-2 border-border shadow-neo-lg rounded-2xl select-none">
          {/* Top Header */}
          <div className="p-6 pb-4 border-b border-border bg-card">
            <DialogHeader className="gap-1 text-left">
              <div className="flex items-center gap-3.5">
                <div className="p-3 bg-amber-500/10 border-2 border-amber-500/25 rounded-2xl text-amber-500 shadow-xs shrink-0">
                  <Flame className="w-6 h-6 fill-amber-500 text-amber-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <DialogTitle className="text-xl font-bold text-foreground leading-none">
                      Streak & Activity Hub
                    </DialogTitle>
                    <span className="px-2.5 py-0.5 text-xs font-black bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 rounded-full">
                      {milestone.label} Tier
                    </span>
                  </div>
                  <DialogDescription className="text-sm text-muted-foreground font-normal mt-1 leading-normal">
                    Build daily momentum, unlock achievement badges, and
                    safeguard your active streak.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
          </div>

          {/* Modal Scrollable Body */}
          <div className="p-6 space-y-6 max-h-[68vh] overflow-y-auto">
            {/* 3-Column Bento Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Current Streak */}
              <div className="bg-muted/40 border border-border/80 rounded-xl p-4 flex flex-col justify-between shadow-xs relative overflow-hidden group hover:border-border transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Active Streak
                  </span>
                  <Flame className="size-4 text-amber-500 fill-amber-500 shrink-0" />
                </div>
                <div className="mt-3">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-foreground tabular-nums">
                      {streak.currentStreak}
                    </span>
                    <span className="text-xs font-bold text-muted-foreground">
                      days
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {streak.currentStreak > 0
                      ? "Keep it burning today!"
                      : "Start a transform today"}
                  </p>
                </div>
              </div>

              {/* Longest Streak */}
              <div className="bg-muted/40 border border-border/80 rounded-xl p-4 flex flex-col justify-between shadow-xs relative overflow-hidden group hover:border-border transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Best Streak
                  </span>
                  <Trophy className="size-4 text-amber-500 shrink-0" />
                </div>
                <div className="mt-3">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-foreground tabular-nums">
                      {streak.longestStreak}
                    </span>
                    <span className="text-xs font-bold text-muted-foreground">
                      days
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    All-time record streak
                  </p>
                </div>
              </div>

              {/* Total Active Days */}
              <div className="bg-muted/40 border border-border/80 rounded-xl p-4 flex flex-col justify-between shadow-xs relative overflow-hidden group hover:border-border transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Active Days
                  </span>
                  <Calendar className="size-4 text-indigo-500 shrink-0" />
                </div>
                <div className="mt-3">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-foreground tabular-nums">
                      {streak.totalActiveDays}
                    </span>
                    <span className="text-xs font-bold text-muted-foreground">
                      days
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Lifetime active days
                  </p>
                </div>
              </div>
            </div>

            {/* Weekly Activity Row (if available) */}
            {streak.transformationsThisWeek !== undefined && (
              <div className="bg-card border border-border/70 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 border border-primary/20 rounded-lg text-primary">
                    <TrendingUp className="size-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-foreground block">
                      Weekly Velocity
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {streak.transformationsThisWeek} transformations completed
                      this week
                    </span>
                  </div>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span className="text-xs font-bold text-foreground">
                    {streak.avgTransformationsPerDay}/day
                  </span>
                  <span className="text-[10px] text-muted-foreground block">
                    Daily Average
                  </span>
                </div>
              </div>
            )}

            {/* Next Milestone Target Progress */}
            {nextTarget && (
              <div className="bg-card border border-border rounded-xl p-4.5 space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="size-4 text-primary" />
                    <span className="text-xs font-bold text-foreground">
                      Next Milestone Target: {nextTarget} Days
                    </span>
                  </div>
                  <span className="text-xs font-bold text-primary font-sans tabular-nums">
                    {nextTarget - streak.currentStreak} days left
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2.5 bg-muted/80 dark:bg-muted/50 rounded-full overflow-hidden border border-border/60 p-0.5">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-amber-500 to-primary transition-all duration-500 ease-out shadow-xs"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Maintain your daily streak to unlock the upcoming{" "}
                  <strong className="text-foreground font-semibold">
                    {nextTarget}d Milestone Badge
                  </strong>
                  .
                </p>
              </div>
            )}

            {/* Streak Freeze Management Card */}
            <div className="bg-card border border-border rounded-xl p-4.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/25 rounded-xl text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5">
                  <Snowflake className="size-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground">
                      Streak Freeze Safeguard
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-black rounded-md bg-muted border border-border text-foreground font-sans">
                      {streak.freezeCount}/{streak.maxFreezes} Available
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                    Protect your active streak for 24 hours if you miss a day.
                  </p>
                </div>
              </div>

              {streak.freezeCount > 0 ? (
                <Button
                  onClick={handleUseFreeze}
                  disabled={isFreezing}
                  variant="default"
                  size="sm"
                  className="w-full sm:w-auto text-xs font-bold h-9 px-4 shrink-0 shadow-xs"
                >
                  {isFreezing ? "Applying..." : "Use Freeze"}
                </Button>
              ) : (
                <span className="text-[11px] font-bold text-muted-foreground/80 px-3 py-1.5 rounded-lg bg-muted border border-border shrink-0">
                  No Freezes Left
                </span>
              )}
            </div>

            {/* Milestone Achievement Badges */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-primary" />
                  Achievement Badges
                </span>
                <span className="text-[11px] font-medium text-muted-foreground">
                  {
                    MILESTONES.filter((m) => streak.currentStreak >= m.days)
                      .length
                  }{" "}
                  of {MILESTONES.length} unlocked
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MILESTONES.map((m) => {
                  const isUnlocked = streak.currentStreak >= m.days;
                  const Icon = m.icon;

                  return (
                    <div
                      key={m.days}
                      className={cn(
                        "p-3.5 rounded-xl border transition-all flex items-start gap-3 relative",
                        isUnlocked
                          ? cn("bg-card", m.unlockedBg, m.unlockedGlow)
                          : "bg-muted/30 border-border/50 text-muted-foreground opacity-60",
                      )}
                    >
                      <div
                        className={cn(
                          "p-2 rounded-lg border shrink-0 mt-0.5",
                          isUnlocked
                            ? "bg-card border-current/20 shadow-xs"
                            : "bg-muted border-border/60",
                        )}
                      >
                        <Icon className="size-4" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-foreground">
                            {m.label}
                          </span>
                          {isUnlocked ? (
                            <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0" />
                          ) : (
                            <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-sans">
                              <Lock className="size-3" />
                              {m.days}d
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 leading-normal">
                          {m.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
