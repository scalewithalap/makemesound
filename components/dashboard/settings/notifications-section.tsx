"use client";

import React, { useState } from "react";
import { Mail, Loader2 } from "lucide-react";
import { useToast } from "../toast";

interface NotificationsSectionProps {
  initialWeeklyDigest: boolean;
  initialMarketingEmails: boolean;
}

export default function NotificationsSection({
  initialWeeklyDigest,
  initialMarketingEmails,
}: NotificationsSectionProps) {
  const { showToast } = useToast();
  const [weeklyDigest, setWeeklyDigest] = useState(initialWeeklyDigest);
  const [marketingEmails, setMarketingEmails] = useState(
    initialMarketingEmails,
  );
  const [saving, setSaving] = useState(false);

  const savePreferences = async (weekly: boolean, marketing: boolean) => {
    setSaving(true);
    try {
      const res = await fetch("/api/user/email-preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weeklyDigest: weekly,
          marketingEmails: marketing,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      showToast("Notification preferences updated! ✉️", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to save changes.", "error");
      // Revert local state on error
      setWeeklyDigest(weeklyDigest);
      setMarketingEmails(marketingEmails);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleWeekly = async () => {
    if (saving) return;
    const nextVal = !weeklyDigest;
    setWeeklyDigest(nextVal);
    await savePreferences(nextVal, marketingEmails);
  };

  const handleToggleMarketing = async () => {
    if (saving) return;
    const nextVal = !marketingEmails;
    setMarketingEmails(nextVal);
    await savePreferences(weeklyDigest, nextVal);
  };

  return (
    <div className="space-y-6">
      <div className="border-b-2 border-border pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-foreground uppercase tracking-wide">
              Notification Settings
            </h3>
            <p className="text-xs text-muted-foreground font-semibold">
              Manage how and when we send notifications to your inbox.
            </p>
          </div>
          {saving && (
            <span className="text-violet-650 font-black text-[10px] uppercase tracking-wider flex items-center gap-1.5 animate-pulse bg-violet-50 border border-violet-200 px-2.5 py-1 rounded-lg">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Saving...
            </span>
          )}
        </div>
      </div>

      <div className="max-w-lg space-y-5">
        {/* Toggle 1: Weekly Recap */}
        <div className="flex items-start justify-between gap-4 p-4 border-2 border-border rounded-xl bg-white shadow-neo hover:bg-neutral-50/20 transition-colors">
          <div className="space-y-1">
            <span className="block text-xs font-black text-foreground uppercase tracking-wider">
              Weekly Stats Digest
            </span>
            <span className="block text-[11px] text-muted-foreground font-bold leading-normal max-w-[340px]">
              Recap your translations count, favorite tones, templates, and
              streak freeze protections. Sent every Monday.
            </span>
          </div>
          <button
            onClick={handleToggleWeekly}
            disabled={saving}
            className={`w-11 h-6.5 flex items-center rounded-full p-0.5 border border-border transition-colors duration-200 cursor-pointer shrink-0 ${
              weeklyDigest ? "bg-violet-650" : "bg-zinc-200"
            }`}
          >
            <div
              className={`bg-white w-5.5 h-5.5 rounded-full border border-border/20 shadow-md transform transition-transform duration-200 ${
                weeklyDigest ? "translate-x-4.5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Toggle 2: Marketing Emails */}
        <div className="flex items-start justify-between gap-4 p-4 border-2 border-border rounded-xl bg-white shadow-neo hover:bg-neutral-50/20 transition-colors">
          <div className="space-y-1">
            <span className="block text-xs font-black text-foreground uppercase tracking-wider">
              Product Updates & Marketing
            </span>
            <span className="block text-[11px] text-muted-foreground font-bold leading-normal max-w-[340px]">
              Receive updates about new tone settings, product features, and
              promotional discounts.
            </span>
          </div>
          <button
            onClick={handleToggleMarketing}
            disabled={saving}
            className={`w-11 h-6.5 flex items-center rounded-full p-0.5 border border-border transition-colors duration-200 cursor-pointer shrink-0 ${
              marketingEmails ? "bg-violet-650" : "bg-zinc-200"
            }`}
          >
            <div
              className={`bg-white w-5.5 h-5.5 rounded-full border border-border/20 shadow-md transform transition-transform duration-200 ${
                marketingEmails ? "translate-x-4.5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Unsubscribe Notice */}
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-semibold bg-muted border border-border/40 p-3 rounded-xl">
          <Mail className="w-4 h-4 text-muted-foreground/60 shrink-0" />
          <span>
            Every email sent includes a direct unsubscribe link. We never sell
            or share your contact details.
          </span>
        </div>
      </div>
    </div>
  );
}
