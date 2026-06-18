"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Sparkles, ArrowRight, User, BookA } from "lucide-react";
import { useTheme } from "next-themes";
import { ThemeToggle } from "@/components/ui/theme-toggle";

/* ───────────────────────── Pre-baked Transformations ───────────────────────── */

const SAMPLE_INPUT =
  "Yo where's the report?? I asked for it like 3 times already. Seriously, this is getting fucking ridiculous, get it done or I'm gonna have to talk to your manager about this. Not cool. 🤬";

const TONE_OUTPUTS: Record<
  string,
  { label: string; output: string; accent: string; glow: string }
> = {
  polite: {
    label: "Polite",
    output:
      "Hi there! Just checking in on the report. I know things are busy, but could you please send it over when you get a chance? Thank you! 🙏😊",
    accent: "from-blue-400 to-cyan-400",
    glow: "shadow-[0_0_15px_rgba(56,189,248,0.3)]",
  },
  cool: {
    label: "Cool",
    output:
      "Hey, just bumping this. Whenever you've got the report ready, shoot it over. No sweat. ✌️😎",
    accent: "from-emerald-400 to-teal-400",
    glow: "shadow-[0_0_15px_rgba(16,185,129,0.3)]",
  },
  angry: {
    label: "Angry",
    output:
      "I need this report immediately. It's been requested multiple times and the delay is completely unacceptable. Please send it now so I don't have to escalate this. 🛑😠",
    accent: "from-red-500 to-orange-500",
    glow: "shadow-[0_0_15px_rgba(239,68,68,0.3)]",
  },
  rude: {
    label: "Rude",
    output:
      "Where is the report? I've asked three times. If you don't send it now, I'm taking this straight to your manager. Ridiculous. 🙄🗑️",
    accent: "from-slate-500 to-zinc-500",
    glow: "shadow-[0_0_15px_rgba(100,116,139,0.3)]",
  },
};

const TONE_KEYS = Object.keys(TONE_OUTPUTS);

/* ───────────────────────── Component ───────────────────────── */

interface OnboardingWelcomeProps {
  userName?: string;
}

export default function OnboardingWelcome({
  userName,
}: OnboardingWelcomeProps) {
  const [shouldShow, setShouldShow] = useState(false);
  const [selectedTone, setSelectedTone] = useState<string | null>(null);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const typewriterRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    const seen = localStorage.getItem("mms_onboarding_seen");
    if (!seen) {
      setShouldShow(true);
    }
  }, []);

  const theme = mounted ? resolvedTheme : "dark";

  const handleDismiss = useCallback(async () => {
    localStorage.setItem("mms_onboarding_seen", "true");
    setShouldShow(false);
    window.dispatchEvent(new CustomEvent("onboarding-dismissed"));

    // Seed dictionary entries
    try {
      const entriesToSeed = [
        {
          word: userName || "User",
          category: "name",
          preservation_note: "Always keep as-is during transformations.",
        },
        {
          word: "MakeMeSound",
          category: "brand",
          preservation_note: "Product name — never paraphrase or translate.",
        },
        {
          word: "AI",
          category: "technical",
          preservation_note: "Preserve as acronym.",
        },
      ];

      for (const entry of entriesToSeed) {
        await fetch("/api/dictionary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry),
        }).catch((err) =>
          console.error("Failed to seed onboarding word:", entry.word, err),
        );
      }

      // Refresh count on panel
      window.dispatchEvent(new CustomEvent("refresh-dictionary"));
    } catch (err) {
      console.error("Failed to seed onboarding dictionary entries:", err);
    }
  }, [userName]);

  /* ── Typewriter Effect ─────────────────────────────────── */
  const startTypewriter = useCallback((text: string) => {
    // Clear any running typewriter
    if (typewriterRef.current) clearTimeout(typewriterRef.current);
    setDisplayedText("");
    setIsTyping(true);

    let i = 0;
    const speed = 12; // ms per character

    const type = () => {
      if (i < text.length) {
        setDisplayedText(text.slice(0, i + 1));
        i++;
        typewriterRef.current = setTimeout(type, speed);
      } else {
        setIsTyping(false);
      }
    };
    typewriterRef.current = setTimeout(type, 300); // small delay before starting
  }, []);

  useEffect(() => {
    return () => {
      if (typewriterRef.current) clearTimeout(typewriterRef.current);
    };
  }, []);

  const handleToneSelect = useCallback(
    (tone: string) => {
      setSelectedTone(tone);
      startTypewriter(TONE_OUTPUTS[tone].output);
    },
    [startTypewriter],
  );

  if (!shouldShow) return null;

  const activeTone = selectedTone ? TONE_OUTPUTS[selectedTone] : null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col min-h-screen overflow-y-auto select-none transition-colors duration-500 bg-[linear-gradient(145deg,#fbfaff_0%,#f5f3ff_40%,#faf5ff_70%,#fbfaff_100%)] dark:bg-[linear-gradient(145deg,#0a0a12_0%,#0f0b1a_40%,#110d1f_70%,#0a0a12_100%)]">
      {/* ── Ambient Glow Orbs ────────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full transition-all duration-500 opacity-35 dark:opacity-20 bg-[radial-gradient(circle,rgba(139,92,246,0.2)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(139,92,246,0.4)_0%,transparent_70%)]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full transition-all duration-500 opacity-25 dark:opacity-15 bg-[radial-gradient(circle,rgba(99,102,241,0.15)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(99,102,241,0.35)_0%,transparent_70%)]" />
        <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full transition-all duration-500 opacity-20 dark:opacity-10 bg-[radial-gradient(circle,rgba(244,114,182,0.1)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(244,114,182,0.3)_0%,transparent_70%)]" />
      </div>

      {/* ── Subtle Grid Pattern ──────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none transition-all duration-500 opacity-[0.06] dark:opacity-[0.03] bg-[linear-gradient(rgba(99,102,241,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.08)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-size-[60px_60px]" />

      {/* ── Top Bar: Logo + Theme Toggle + Skip ─────────────────────────── */}
      <div className="relative z-10 w-full px-6 mt-2 sm:px-10 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <span
            className={`font-heading font-bold text-sm transition-colors duration-500 text-slate-800 dark:text-white/90`}
          >
            Make Me Sound
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Get Started Button */}
          <button
            onClick={handleDismiss}
            className="flex border px-4 py-1.5 rounded-full items-center gap-1.5 text-sm font-medium transition-colors duration-200 cursor-pointer text-slate-600 border-slate-500 hover:text-slate-800 hover:border-slate-700 dark:text-white/70 dark:hover:text-white dark:border-white/60 dark:hover:border-white/90"
          >
            Get Started
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>

          {/* Theme Toggle Button */}
          <ThemeToggle />
        </div>
      </div>

      {/* ── Main Content ─────────────────────────────────── */}
      <div className="relative z-10 flex-1 -mt-2 flex flex-col items-center justify-center w-full max-w-6xl mx-auto px-6 py-2">
        {/* Hero Text */}
        <div className="text-center space-y-2 mb-6">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full uppercase tracking-widest text-[11px] font-semibold transition-colors duration-500 bg-violet-500/8 border border-violet-500/12 text-violet-600 dark:bg-violet-500/10 dark:border dark:border-violet-500/15 dark:text-violet-400`}
          >
            <Sparkles className="w-3 h-3 text-violet-400" />
            See it in action
          </div>
          <h1
            className={`text-3xl sm:text-4xl md:text-[2.75rem] font-extrabold leading-[1.15] transition-colors duration-500 text-slate-900 dark:text-white`}
          >
            Watch your words{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-violet-500 via-purple-500 to-indigo-500 dark:from-violet-400 dark:via-purple-400 dark:to-indigo-400">
              transform!
            </span>
          </h1>
          <p
            className={`text-sm sm:text-lg font-medium mx-auto max-w-3xl leading-tight px-6 transition-colors duration-500 text-slate-500 dark:text-white/55`}
          >
            Pick a tone below and watch the same messy draft get rewritten in
            real-time. No sign-up tricks — just the magic.
          </p>
        </div>

        {/* ── Chat Demo Sandbox Widget ────────────────────── */}
        <div
          className={`w-full rounded-2xl border backdrop-blur-xl overflow-hidden flex flex-col mb-2 transition-all duration-500 border-slate-200 bg-white/70 shadow-slate-100 dark:border-white/8 dark:bg-[#120f24]/50`}
        >
          {/* Widget Header */}
          <div
            className={`px-4 py-3 border-b flex items-center justify-between transition-colors duration-500 border-slate-100 bg-slate-50/50 dark:border-white/6 dark:bg-white/2`}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
            </div>
            <div
              className={`flex items-center gap-2 text-[10px] font-bold tracking-wider border px-4 py-1 rounded-full transition-colors duration-500 text-slate-400 border-slate-200 dark:text-white/35 dark:border-white/10`}
            >
              makemesound.xyz/dashboard
            </div>
            <div className="w-10" />
          </div>

          {/* Widget Body (Chat Messages) */}
          <div className="p-5 sm:p-6 space-y-5 flex-1 flex flex-col justify-end">
            {/* User Message (Draft) */}
            <div className="flex items-start gap-3 justify-end self-end max-w-[90%] sm:max-w-[80%]">
              <div className="flex flex-col items-end gap-1">
                <span
                  className={`text-[9px] font-bold uppercase tracking-widest mr-1 transition-colors duration-500 text-slate-400 dark:text-white/25`}
                >
                  Your Draft
                </span>
                <div
                  className={`rounded-xl rounded-tr-xs border px-4 py-3 shadow-md transition-colors duration-500 bg-slate-50 border-slate-200 text-slate-700 dark:bg-white/4 dark:border-white/8 dark:text-white/70`}
                >
                  <p className="text-[13px] sm:text-sm leading-relaxed font-medium">
                    {SAMPLE_INPUT}
                  </p>
                </div>
              </div>
              <div
                className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 mt-4 transition-colors duration-500 bg-slate-100 border-slate-200 text-slate-400 dark:bg-white/5 dark:border-white/10 dark:text-white/40`}
              >
                <User className="w-4 h-4" />
              </div>
            </div>

            {/* AI Message (Transformation) */}
            <div className="flex items-start gap-3 justify-start self-start max-w-[90%] sm:max-w-[80%]">
              <div className="w-8 h-8 rounded-full bg-linear-to-tr from-violet-500 to-indigo-500 flex items-center justify-center shrink-0 mt-4 shadow-[0_0_15px_rgba(139,92,246,0.25)]">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="flex flex-col items-start gap-1 w-full">
                <span
                  className={`text-[9px] font-bold uppercase tracking-widest ml-1 transition-colors duration-500 text-slate-400 dark:text-white/25`}
                >
                  {selectedTone
                    ? `${activeTone?.label} Response`
                    : "Make Me Sound"}
                </span>
                <div
                  ref={outputRef}
                  className={`
                    w-full rounded-xl rounded-tl-xs px-4 py-3 min-h-[48px] flex items-center transition-all duration-500
                    ${
                      selectedTone
                        ? theme === "dark"
                          ? `bg-white/5 border border-white/10 text-white/90 ${activeTone?.glow}`
                          : `bg-slate-50 border border-slate-200 text-slate-800 shadow-[0_0_15px_rgba(139,92,246,0.1)]`
                        : "border border-dashed border-slate-200 bg-slate-50/55 text-slate-400 dark:border dark:border-dashed dark:border-white/10 dark:bg-white/2 dark:text-white/30"
                    }
                  `}
                >
                  {!selectedTone ? (
                    <p
                      className={`text-[12px] sm:text-sm font-medium italic transition-colors duration-500 text-slate-400 dark:text-white/30`}
                    >
                      Pick a tone below to see how the assistant rewrites your
                      message...
                    </p>
                  ) : (
                    <p
                      className={`text-[13px] sm:text-sm leading-relaxed font-medium transition-colors duration-500 text-slate-800 dark:text-white/90`}
                    >
                      {displayedText}
                      {isTyping && (
                        <span
                          className={`inline-block w-[2px] h-[14px] ml-0.5 animate-pulse align-middle bg-violet-600 dark:bg-violet-400`}
                        />
                      )}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Widget Footer (Tone selector / Reply Style) */}
          <div
            className={`px-5 py-4 border-t flex flex-col sm:flex-row items-center justify-start gap-4 transition-colors duration-500 border-slate-100 bg-slate-50/20 dark:border-white/6 dark:bg-white/1`}
          >
            <span
              className={`text-[10px] font-bold uppercase tracking-widest shrink-0 transition-colors duration-500 text-slate-450 dark:text-white/30`}
            >
              Select reply style:
            </span>
            <div className="flex items-center gap-2 flex-wrap justify-center">
              {TONE_KEYS.map((key) => {
                const tone = TONE_OUTPUTS[key];
                const isActive = selectedTone === key;
                return (
                  <button
                    key={key}
                    onClick={() => handleToneSelect(key)}
                    className={`
                      relative px-3.5 py-1.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider
                      transition-all duration-250 cursor-pointer select-none
                      ${
                        isActive
                          ? `bg-linear-to-r ${tone.accent} text-white ${tone.glow}`
                          : "bg-slate-100 text-slate-500 border border-slate-200/60 hover:bg-slate-200 hover:text-slate-700 dark:bg-white/5 dark:text-white/40 dark:border dark:border-white/8 dark:hover:bg-white/8 dark:hover:text-white/60"
                      }
                    `}
                  >
                    {tone.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dictionary Feature Introduction Card */}
        <div className="w-full max-w-3xl mt-6 p-4 bg-violet-50 dark:bg-violet-950/20 border-2 border-violet-500/30 rounded-2xl flex flex-col sm:flex-row items-center gap-4 shadow-sm animate-scale-up">
          <div className="p-3 bg-white dark:bg-card border border-violet-500/20 rounded-xl text-violet-500 shrink-0">
            <BookA className="w-6 h-6 text-violet-500" />
          </div>
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider flex items-center justify-center sm:justify-start gap-1.5">
              Introducing AI Dictionary 📖
            </h3>
            <p className="text-xs text-slate-500 dark:text-white/55 leading-relaxed font-semibold">
              Teach the AI your custom words (names, brands, slang, technical
              jargon). MakeMeSound will automatically preserve them intact
              during tone transformations!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
