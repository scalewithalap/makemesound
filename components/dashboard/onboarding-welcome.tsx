"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  FileText,
  ArrowRight,
  CornerDownRight,
  Volume2,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface OnboardingWelcomeProps {
  onSelectTone: (tone: string) => void;
  onTryExample: (text: string) => void;
}

export default function OnboardingWelcome({
  onSelectTone,
  onTryExample,
}: OnboardingWelcomeProps) {
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    // Only show if the onboarding seen flag doesn't exist
    const seen = localStorage.getItem("mms_onboarding_seen");
    if (!seen) {
      setShouldShow(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem("mms_onboarding_seen", "true");
    setShouldShow(false);
    // Reload page or force state update in workspace
    window.dispatchEvent(new CustomEvent("onboarding-dismissed"));
  };

  if (!shouldShow) return null;

  const quickStartTones = [
    {
      tone: "Professional",
      label: "Formal",
      color: "bg-blue-50 text-blue-600 border-blue-200",
    },
    {
      tone: "Casual",
      label: "Friendly",
      color: "bg-emerald-50 text-emerald-600 border-emerald-200",
    },
    {
      tone: "Direct",
      label: "Clear",
      color: "bg-amber-50 text-amber-600 border-amber-200",
    },
    {
      tone: "Empathetic",
      label: "Polite",
      color: "bg-violet-50 text-violet-600 border-violet-200",
    },
  ];

  const sampleExample =
    "Hey, I need that report by tomorrow. You said you'd have it done yesterday and I'm waiting on it. Don't be late.";

  return (
    <div className="max-w-2xl w-full mx-auto px-6 py-8 sm:py-12 flex flex-col items-center justify-center animate-scale-up text-center select-none bg-white border-2 border-border shadow-neo rounded-2xl p-6 sm:p-8">
      {/* Title */}
      <div className="w-12 h-12 rounded-xl bg-primary border-2 border-border flex items-center justify-center shadow-neo mb-4 animate-bounce">
        <Sparkles className="w-6 h-6 text-primary-foreground" />
      </div>
      <h2 className="text-xl sm:text-2xl font-black text-foreground uppercase tracking-wide">
        Welcome to Make Me Sound! 🎉
      </h2>
      <p className="text-xs sm:text-sm text-muted-foreground font-semibold mt-1 max-w-md">
        Transform your rough drafts into beautifully sounded emails, messages,
        and posts in seconds.
      </p>

      {/* 3-Step Visual Process */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full my-8 text-left">
        <div className="border-2 border-border rounded-xl p-4 bg-muted/20 relative shadow-3xs">
          <div className="absolute top-3 right-3 text-[10px] font-black text-muted-foreground font-mono">
            1
          </div>
          <FileText className="w-5 h-5 text-violet-650 mb-2" />
          <h4 className="text-xs font-black text-foreground uppercase tracking-wide">
            Paste Your Text
          </h4>
          <p className="text-[10px] text-muted-foreground font-semibold mt-1 leading-normal">
            Type or paste your raw draft in the input box. Be as blunt or messy
            as you want.
          </p>
        </div>

        <div className="border-2 border-border rounded-xl p-4 bg-muted/20 relative shadow-3xs">
          <div className="absolute top-3 right-3 text-[10px] font-black text-muted-foreground font-mono">
            2
          </div>
          <CornerDownRight className="w-5 h-5 text-amber-500 mb-2" />
          <h4 className="text-xs font-black text-foreground uppercase tracking-wide">
            Select a Tone
          </h4>
          <p className="text-[10px] text-muted-foreground font-semibold mt-1 leading-normal">
            Pick from our presets like polite, direct, friendly, or formal to
            adjust the tone.
          </p>
        </div>

        <div className="border-2 border-border rounded-xl p-4 bg-muted/20 relative shadow-3xs">
          <div className="absolute top-3 right-3 text-[10px] font-black text-muted-foreground font-mono">
            3
          </div>
          <Volume2 className="w-5 h-5 text-emerald-500 mb-2" />
          <h4 className="text-xs font-black text-foreground uppercase tracking-wide">
            Sound Perfect
          </h4>
          <p className="text-[10px] text-muted-foreground font-semibold mt-1 leading-normal">
            Instantly copy or share the rewritten text. Build streaks by
            translating daily!
          </p>
        </div>
      </div>

      {/* Quick Start Tone Pickers */}
      <div className="w-full space-y-3.5 mb-6 text-left border-t-2 border-border/10 pt-6">
        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
          Step 1: Pick a tone category
        </span>
        <div className="flex flex-wrap gap-2">
          {quickStartTones.map((t) => (
            <button
              key={t.tone}
              onClick={() => {
                onSelectTone(t.tone);
                showToast(`Selected ${t.tone} tone! 🎯`, "success");
              }}
              className={`px-3 py-1.5 rounded-lg border-2 border-border text-[10px] font-black uppercase tracking-wider shadow-3xs hover:-translate-y-0.5 active:translate-y-0 transition-transform cursor-pointer ${t.color}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Try Example Option */}
      <div className="w-full space-y-3 text-left mb-8">
        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
          Step 2: Try it now with our template
        </span>
        <div className="border-2 border-border border-dashed rounded-xl p-3.5 bg-card relative">
          <p className="text-[11px] text-muted-foreground italic font-semibold leading-relaxed">
            &ldquo;{sampleExample}&rdquo;
          </p>
          <button
            onClick={() => {
              onTryExample(sampleExample);
              showToast("Example loaded! Press Translate below. 🚀", "success");
            }}
            className="absolute bottom-2.5 right-2.5 py-1 px-2.5 rounded-lg bg-card hover:bg-neutral-50 text-foreground font-black text-[9px] uppercase tracking-wider border-2 border-border shadow-3xs"
          >
            Load Example
          </button>
        </div>
      </div>

      {/* Dismiss Button */}
      <div className="w-full border-t-2 border-border/10 pt-4 flex justify-between items-center text-[10px] text-muted-foreground font-bold">
        <span className="flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-muted-foreground/60" />
          You can open this guide anytime from the help menu.
        </span>
        <Button
          onClick={handleDismiss}
          className="font-black px-6 border-2 border-border shadow-neo uppercase tracking-wider text-[10px] h-8"
        >
          Got it, let&apos;s go!
          <ArrowRight className="w-3.5 h-3.5 ml-1" />
        </Button>
      </div>
    </div>
  );
}

// Simple internal toast helper inside onboarding
function showToast(msg: string, type: "success" | "info") {
  // Dispatches a simple toast if needed, or falls back to alert
  try {
    const event = new CustomEvent("push-toast", {
      detail: { message: msg, type },
    });
    window.dispatchEvent(event);
  } catch {
    console.log(msg);
  }
}
