"use client";

import React, { useState, useEffect } from "react";
import { X, Mail, Loader2, Settings } from "lucide-react";
import { useToast } from "@/components/ui/toast";

interface EmailPreferencesProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function EmailPreferencesModal({
  isOpen,
  onClose,
}: EmailPreferencesProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Opt-in states
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Load current preferences from backend
      setLoading(true);
      fetch("/api/user/email-preferences")
        .then((res) => res.json())
        .then((data) => {
          if (!data.error) {
            setWeeklyDigest(data.weeklyDigest);
            setMarketingEmails(data.marketingEmails);
          }
        })
        .catch((err) => {
          console.error("Failed to fetch preferences:", err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleToggleWeekly = async () => {
    const nextVal = !weeklyDigest;
    setWeeklyDigest(nextVal);
    await savePreferences(nextVal, marketingEmails);
  };

  const handleToggleMarketing = async () => {
    const nextVal = !marketingEmails;
    setMarketingEmails(nextVal);
    await savePreferences(weeklyDigest, nextVal);
  };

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
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-fade-in select-none">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-zinc-950/45 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-md overflow-hidden bg-white/90 backdrop-blur-xl border border-zinc-200/80 shadow-2xl rounded-3xl p-6 sm:p-8 flex flex-col transform scale-100 transition-all duration-300 ease-out animate-scale-up text-zinc-800">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-zinc-650 hover:bg-zinc-150/50 rounded-full transition-all duration-200 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <div className="p-2.5 bg-violet-50 border border-violet-100 text-violet-600 rounded-2xl">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-heading font-bold text-zinc-900">
              Email Preferences
            </h3>
            <p className="text-zinc-400 text-xs">
              Manage how and when we send notifications.
            </p>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-10 space-y-3">
            <Loader2 className="w-8 h-8 text-violet-600 animate-spin" />
            <span className="text-xs text-zinc-400">Loading settings...</span>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Toggle 1: Weekly Recap */}
            <div className="flex items-start justify-between gap-4 p-3 hover:bg-zinc-50/50 rounded-2xl transition-colors">
              <div className="space-y-1">
                <span className="block text-xs font-bold text-zinc-900 leading-tight">
                  Weekly Stats Digest
                </span>
                <span className="block text-[11px] text-zinc-400 leading-normal max-w-[240px]">
                  Recap your transformations count, favorite tones, templates,
                  and streak freeze protections.
                </span>
              </div>
              <button
                onClick={handleToggleWeekly}
                disabled={saving}
                className={`w-10 h-6 flex items-center rounded-full p-0.5 transition-colors duration-250 cursor-pointer shrink-0 ${
                  weeklyDigest ? "bg-violet-600" : "bg-zinc-250"
                }`}
              >
                <div
                  className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-250 ${
                    weeklyDigest ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Toggle 2: Marketing Emails */}
            <div className="flex items-start justify-between gap-4 p-3 hover:bg-zinc-50/50 rounded-2xl transition-colors">
              <div className="space-y-1">
                <span className="block text-xs font-bold text-zinc-900 leading-tight">
                  Product Updates & Marketing
                </span>
                <span className="block text-[11px] text-zinc-400 leading-normal max-w-[240px]">
                  Receive updates about new tone settings, product features, and
                  promotional discounts.
                </span>
              </div>
              <button
                onClick={handleToggleMarketing}
                disabled={saving}
                className={`w-10 h-6 flex items-center rounded-full p-0.5 transition-colors duration-250 cursor-pointer shrink-0 ${
                  marketingEmails ? "bg-violet-600" : "bg-zinc-250"
                }`}
              >
                <div
                  className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-250 ${
                    marketingEmails ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-zinc-100 flex justify-between items-center text-[10px] text-zinc-400 leading-none">
          <span className="flex items-center gap-1">
            <Mail className="w-3.5 h-3.5 text-zinc-450" />
            Unsubscribe links are in every email
          </span>
          {saving && (
            <span className="text-violet-600 font-semibold flex items-center gap-1.5 animate-pulse">
              <Loader2 className="w-3 h-3 animate-spin" />
              Saving...
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
