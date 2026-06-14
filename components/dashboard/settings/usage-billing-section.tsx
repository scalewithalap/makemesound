"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Zap,
  CreditCard,
  ChevronRight,
  Info,
  ShieldAlert,
  Award,
} from "lucide-react";
import { type StreakData } from "../streak-badge";
import CancelFlow from "../cancel-flow";

interface UsageBillingSectionProps {
  subscriptionTier: string;
  dailyUsed: number;
  dailyLimit: number;
  maxChars: number;
  streakData: StreakData | null;
}

export default function UsageBillingSection({
  subscriptionTier,
  dailyUsed,
  dailyLimit,
  maxChars,
  streakData,
}: UsageBillingSectionProps) {
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [resetTime, setResetTime] = useState("");

  const isInfinite = dailyLimit === Infinity;
  const percentage = isInfinite
    ? 0
    : Math.min(100, Math.max(0, (dailyUsed / dailyLimit) * 100));

  // Resets at UTC Midnight, format for user's local time
  useEffect(() => {
    const nextReset = new Date();
    nextReset.setUTCHours(24, 0, 0, 0); // next UTC midnight
    setResetTime(
      nextReset.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        timeZoneName: "short",
      }),
    );
  }, []);

  const features = {
    free: [
      "10 translations daily",
      "500 character limit",
      "Standard AI voice models",
      "Email Support",
    ],
    silver: [
      "50 translations daily",
      "2,000 character limit",
      "Advanced AI voice models",
      "Priority Support",
      "1 Streak Freeze protection",
    ],
    gold: [
      "Unlimited translations daily",
      "10,000 character limit",
      "Premium AI voice models",
      "Dedicated support channel",
      "3 Streak Freeze protections",
      "Early access features",
    ],
  };

  const tierName = subscriptionTier.toLowerCase();
  const currentFeatures =
    features[tierName as keyof typeof features] || features.free;

  return (
    <div className="space-y-6">
      <div className="border-b-2 border-border pb-4">
        <h3 className="text-lg font-black text-foreground uppercase tracking-wide">
          Usage & Billing
        </h3>
        <p className="text-xs text-muted-foreground font-semibold">
          Monitor your translations quotas, view streak performance, and manage
          your billing settings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Plan & Features Card */}
        <div className="border-2 border-border rounded-xl bg-white shadow-neo p-5 space-y-4">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
                Current Subscription
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase border-2 border-border shadow-3xs ${
                  tierName === "gold"
                    ? "bg-amber-400 text-foreground"
                    : tierName === "silver"
                      ? "bg-zinc-350 text-foreground"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 fill-current shrink-0" />
                {subscriptionTier} Plan
              </span>
            </div>

            {tierName === "free" ? (
              <a
                href="/pricing"
                className="inline-flex items-center gap-1 py-1.5 px-3.5 rounded-lg bg-violet-650 hover:bg-violet-750 text-white font-black text-[10px] tracking-wide uppercase transition-all border-2 border-border shadow-3xs hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0"
              >
                Upgrade Plan
                <ChevronRight className="w-3 h-3" />
              </a>
            ) : (
              <div className="flex flex-col items-end gap-1.5">
                <a
                  href="/api/customer-portal"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-white hover:bg-neutral-50 text-foreground font-black text-[10px] tracking-wide uppercase border-2 border-border shadow-3xs"
                >
                  <CreditCard className="w-3.5 h-3.5 text-muted-foreground" />
                  Billing Portal
                </a>
                <button
                  onClick={() => setIsCancelOpen(true)}
                  className="text-[9px] text-rose-600 hover:text-rose-750 hover:underline font-bold text-right cursor-pointer"
                >
                  Cancel Subscription
                </button>
              </div>
            )}
          </div>

          <div className="border-t-2 border-border/10 pt-4 space-y-2.5">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
              What&apos;s Included:
            </span>
            <ul className="space-y-2">
              {currentFeatures.map((feat, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-2 text-[11px] font-bold text-foreground"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-650 shrink-0" />
                  {feat}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Quota & Reset Card */}
        <div className="border-2 border-border rounded-xl bg-white shadow-neo p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
              Usage Limits
            </span>
            <div className="space-y-1.5">
              <div className="flex justify-between items-baseline text-xs font-black uppercase text-foreground">
                <span>Daily Translations</span>
                <span className="font-mono text-sm">
                  {isInfinite ? "Unlimited" : `${dailyUsed} / ${dailyLimit}`}
                </span>
              </div>
              {!isInfinite && (
                <div className="w-full h-4 bg-muted border-2 border-border rounded-full overflow-hidden relative">
                  <div
                    className={`h-full rounded-r-xs transition-all duration-500 ease-out ${
                      percentage > 80
                        ? "bg-rose-500"
                        : percentage > 60
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold bg-muted p-2 rounded-lg border border-border/25">
              <Info className="w-3.5 h-3.5 shrink-0 text-muted-foreground/60" />
              <span>
                {isInfinite
                  ? "You have unlimited translations on the Gold plan."
                  : `Limit resets daily at midnight UTC (${resetTime || "UTC 00:00"}).`}
              </span>
            </div>
          </div>

          <div className="border-t-2 border-border/10 pt-4 grid grid-cols-2 gap-4">
            <div>
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block">
                Character Limit
              </span>
              <span className="text-sm font-black text-foreground">
                {maxChars.toLocaleString()} chars
              </span>
            </div>
            <div>
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block">
                Voice Quality
              </span>
              <span className="text-sm font-black text-foreground">
                {tierName === "gold"
                  ? "Premium (Lossless)"
                  : tierName === "silver"
                    ? "High Quality"
                    : "Standard"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Streak Dashboard Summary Card */}
      {streakData && (
        <div className="border-2 border-border rounded-xl bg-white shadow-neo p-5 space-y-4">
          <div className="border-b-2 border-border/10 pb-3 mb-2 flex items-center gap-2">
            <div className="p-1.5 bg-amber-100 border-2 border-border rounded-xl text-amber-600 shadow-3xs">
              <Zap className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h4 className="text-xs font-black text-foreground uppercase tracking-wide">
                Streak Analytics
              </h4>
              <p className="text-[10px] text-muted-foreground font-bold">
                Consistency is key to mastering your translations.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-card border-2 border-border p-3 rounded-xl shadow-3xs text-center">
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-0.5">
                Current Streak
              </span>
              <span className="text-lg font-black text-foreground font-mono">
                🔥 {streakData.currentStreak}d
              </span>
            </div>
            <div className="bg-card border-2 border-border p-3 rounded-xl shadow-3xs text-center">
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-0.5">
                Longest Streak
              </span>
              <span className="text-lg font-black text-foreground font-mono">
                🏆 {streakData.longestStreak}d
              </span>
            </div>
            <div className="bg-card border-2 border-border p-3 rounded-xl shadow-3xs text-center">
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-0.5">
                Streak Freezes
              </span>
              <span className="text-lg font-black text-foreground font-mono flex items-center justify-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-indigo-500" />
                {streakData.freezeCount}/{streakData.maxFreezes}
              </span>
            </div>
            <div className="bg-card border-2 border-border p-3 rounded-xl shadow-3xs text-center">
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-0.5">
                Total Active Days
              </span>
              <span className="text-lg font-black text-foreground font-mono">
                <Award className="w-4.5 h-4.5 text-violet-650 inline mr-1" />
                {streakData.totalActiveDays}d
              </span>
            </div>
          </div>

          {streakData.translationsThisWeek !== undefined && (
            <div className="bg-muted/30 border border-border/40 p-3 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="text-[11px] font-bold text-muted-foreground">
                Translations this week (rolling 7d):{" "}
                <span className="text-foreground font-black font-mono">
                  {streakData.translationsThisWeek}
                </span>
              </div>
              <div className="text-[11px] font-bold text-muted-foreground">
                Daily translation average:{" "}
                <span className="text-foreground font-black font-mono">
                  {streakData.avgTranslationsPerDay}/day
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subscription cancellation trigger */}
      <CancelFlow
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        tier={subscriptionTier}
      />
    </div>
  );
}
