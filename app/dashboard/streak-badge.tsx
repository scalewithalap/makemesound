"use client";

import React, { useState, useRef, useEffect } from "react";
import { Flame, ShieldAlert, Award } from "lucide-react";
import { useToast } from "./toast";
import { useRouter } from "next/navigation";

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  freezeCount: number;
  totalActiveDays: number;
  maxFreezes: number;
  translationsThisWeek?: number;
  avgTranslationsPerDay?: number;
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
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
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
      <div className="flex items-center gap-1 bg-zinc-50 border border-zinc-200/50 rounded-lg px-2 py-0.5 text-zinc-400 cursor-help" title="No active streak yet">
        <Flame className="w-3.5 h-3.5 text-zinc-300" />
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
        translationsThisWeek: streak.translationsThisWeek,
        avgTranslationsPerDay: streak.avgTranslationsPerDay,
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
        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-xs font-bold font-mono transition-all duration-300 border cursor-pointer select-none ${
          streak.currentStreak > 0
            ? "bg-amber-50/70 border-amber-200/60 text-amber-700 hover:bg-amber-100/70 hover:border-amber-300"
            : "bg-zinc-50 border-zinc-200/60 text-zinc-400 hover:bg-zinc-100"
        }`}
      >
        <Flame
          className={`w-3.5 h-3.5 transition-transform duration-300 ${
            streak.currentStreak > 0
              ? "text-amber-500 fill-amber-500 animate-pulse hover:scale-110"
              : "text-zinc-350"
          }`}
        />
        <span>{streak.currentStreak}d</span>
      </button>

      {/* Popover Detail Card */}
      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-64 bg-white/95 backdrop-blur-xl border border-zinc-200/80 shadow-xl rounded-2xl p-4 z-40 select-none animate-scale-up">
          {/* Header */}
          <div className="flex items-center gap-2 border-b border-zinc-100 pb-2 mb-3">
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
            <div>
              <h4 className="text-xs font-bold text-zinc-850">Streak Status</h4>
              <p className="text-[10px] text-zinc-400 font-medium">{milestone.label} Level</p>
            </div>
          </div>

          {/* Stats Rows */}
          <div className="space-y-2 text-[11px] text-zinc-500 mb-4">
            <div className="flex justify-between">
              <span>Current Streak</span>
              <span className="font-bold text-zinc-700 font-mono">{streak.currentStreak} days</span>
            </div>
            <div className="flex justify-between">
              <span>Longest Streak</span>
              <span className="font-bold text-zinc-700 font-mono">{streak.longestStreak} days</span>
            </div>
            <div className="flex justify-between">
              <span>Total Active Days</span>
              <span className="font-bold text-zinc-700 font-mono">{streak.totalActiveDays} days</span>
            </div>
            <div className="flex justify-between items-center border-t border-zinc-100 pt-2 mt-1">
              <span className="flex items-center gap-1">
                Streak Freezes
                <ShieldAlert className="w-3.5 h-3.5 text-zinc-400" />
              </span>
              <span className="font-bold text-zinc-700 font-mono">
                {streak.freezeCount}/{streak.maxFreezes}
              </span>
            </div>
            {streak.translationsThisWeek !== undefined && (
              <div className="border-t border-zinc-100 pt-2 mt-1 space-y-2">
                <div className="flex justify-between">
                  <span>This Week</span>
                  <span className="font-bold text-zinc-700 font-mono">{streak.translationsThisWeek} translations</span>
                </div>
                <div className="flex justify-between">
                  <span>Daily Average</span>
                  <span className="font-bold text-zinc-700 font-mono">{streak.avgTranslationsPerDay}/day</span>
                </div>
              </div>
            )}
          </div>

          {/* Milestone Badges */}
          {streak.currentStreak >= 7 && (
            <div className="mt-3 pt-2.5 border-t border-zinc-100 mb-3">
              <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                Earned Badges
              </span>
              <div className="flex flex-wrap gap-1.5">
                {streak.currentStreak >= 7 && (
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[9px] font-bold shadow-3xs" title="7-day streak milestone badge">
                    🔥 7d Streaker
                  </span>
                )}
                {streak.currentStreak >= 30 && (
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-750 text-[9px] font-bold shadow-3xs" title="30-day streak milestone badge">
                    👑 30d Elite
                  </span>
                )}
                {streak.currentStreak >= 100 && (
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-violet-50 border border-violet-200 text-violet-750 text-[9px] font-bold shadow-3xs" title="100-day streak milestone badge">
                    🎖️ 100d Centurion
                  </span>
                )}
                {streak.currentStreak >= 365 && (
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-250 text-emerald-700 text-[9px] font-bold shadow-3xs" title="365-day streak milestone badge">
                    🌌 365d Legend
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Milestone Target */}
          {milestone.next && (
            <div className="bg-zinc-50 border border-zinc-150/40 rounded-xl p-2.5 mb-3.5 flex items-start gap-2">
              <Award className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <div className="text-[10px] leading-relaxed text-zinc-500">
                <span className="font-bold text-indigo-600 block">Next Milestone</span>
                Reach <span className="font-bold font-mono text-zinc-700">{milestone.next} days</span> for a special badge. Only {milestone.next - streak.currentStreak} days left!
              </div>
            </div>
          )}

          {/* Freeze CTA Button */}
          {streak.freezeCount > 0 && (
            <button
              onClick={handleUseFreeze}
              disabled={isFreezing}
              className="w-full py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-100/50 text-indigo-700 font-bold text-[10px] tracking-wide uppercase transition-all duration-200 cursor-pointer disabled:opacity-50"
            >
              {isFreezing ? "Applying..." : "Use Streak Freeze"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
