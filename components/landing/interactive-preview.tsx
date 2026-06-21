"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Check, Copy } from "lucide-react";

const PREVIEW_TONES = [
  {
    id: "cool",
    label: "Cool",
    color:
      "bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-900/50",
    text: "Let's sync up on those open items so we can get this launch across the finish line. Let me know what you need on your end.",
  },
  {
    id: "polite",
    label: "Polite",
    color:
      "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/50",
    text: "Could you please double-check the latest updates? We want to make sure everything is in place so we can launch successfully.",
  },
  {
    id: "flirty",
    label: "Flirty",
    color:
      "bg-pink-100 dark:bg-pink-950/40 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-900/50",
    text: "Are we still on for launching this? Can't wait to see what you've cooked up... 😉",
  },
  {
    id: "romantic",
    label: "Romantic",
    color:
      "bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900/50",
    text: "I appreciate the dedication you put into this, and I'm really looking forward to celebrating our launch together.",
  },
  {
    id: "professional",
    label: "Diplomatic",
    color:
      "bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900/50",
    text: "To ensure a successful launch, let's align on these outstanding tasks as soon as possible. Thank you for your support.",
  },
];

const DRAFT_TEXT = "I've told you three times already. I'm not going to keep repeating myself. Do your job so we can launch this.";

export default function InteractivePreview() {
  const [activeTone, setActiveTone] = useState("cool");
  const [copied, setCopied] = useState(false);
  
  const [displayedInput, setDisplayedInput] = useState("");
  const [displayedOutput, setDisplayedOutput] = useState("");
  const [isInputTypingComplete, setIsInputTypingComplete] = useState(false);
  const [userOverridden, setUserOverridden] = useState(false);

  const inputIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const outputIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const cycleTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const activeData =
    PREVIEW_TONES.find((t) => t.id === activeTone) || PREVIEW_TONES[0];

  // 1. Auto-type the raw draft input on mount
  useEffect(() => {
    let index = 0;
    setDisplayedInput("");
    setIsInputTypingComplete(false);

    inputIntervalRef.current = setInterval(() => {
      if (index < DRAFT_TEXT.length) {
        setDisplayedInput((prev) => prev + DRAFT_TEXT.charAt(index));
        index++;
      } else {
        if (inputIntervalRef.current) clearInterval(inputIntervalRef.current);
        setIsInputTypingComplete(true);
      }
    }, 25); // Speed of typing draft

    return () => {
      if (inputIntervalRef.current) clearInterval(inputIntervalRef.current);
    };
  }, []);

  // 2. Type out the active tone output after input finishes OR when activeTone changes
  useEffect(() => {
    if (!isInputTypingComplete) return;

    if (outputIntervalRef.current) clearInterval(outputIntervalRef.current);
    setDisplayedOutput("");

    let index = 0;
    const targetText = activeData.text;

    outputIntervalRef.current = setInterval(() => {
      if (index < targetText.length) {
        setDisplayedOutput((prev) => prev + targetText.charAt(index));
        index++;
      } else {
        if (outputIntervalRef.current) clearInterval(outputIntervalRef.current);
        
        // After typing completes, start the auto-cycle timeout (if not overridden by user)
        if (!userOverridden) {
          if (cycleTimeoutRef.current) clearTimeout(cycleTimeoutRef.current);
          cycleTimeoutRef.current = setTimeout(() => {
            setActiveTone((prevTone) => {
              const currentIndex = PREVIEW_TONES.findIndex((t) => t.id === prevTone);
              const nextIndex = (currentIndex + 1) % PREVIEW_TONES.length;
              return PREVIEW_TONES[nextIndex].id;
            });
          }, 4000); // Wait 4 seconds on complete output before switching
        }
      }
    }, 15); // Speed of typing output

    return () => {
      if (outputIntervalRef.current) clearInterval(outputIntervalRef.current);
      if (cycleTimeoutRef.current) clearTimeout(cycleTimeoutRef.current);
    };
  }, [isInputTypingComplete, activeTone, userOverridden, activeData.text]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeData.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToneClick = (toneId: string) => {
    setUserOverridden(true);
    if (cycleTimeoutRef.current) clearTimeout(cycleTimeoutRef.current);
    setActiveTone(toneId);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-8 px-4">
      {/* Tone Switcher Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
        {PREVIEW_TONES.map((tone) => (
          <button
            key={tone.id}
            onClick={() => handleToneClick(tone.id)}
            className={cn(
              "px-4.5 py-2 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer border",
              activeTone === tone.id
                ? "bg-primary text-primary-foreground border-transparent shadow-md shadow-primary/20 scale-105"
                : "bg-card/60 backdrop-blur-sm text-muted-foreground border-border/60 hover:text-foreground hover:bg-card/90 hover:scale-[1.02]",
            )}
          >
            {tone.label}
          </button>
        ))}
      </div>

      {/* Floating Cards Workspace Stack */}
      <div className="relative min-h-[440px] md:min-h-[340px] flex flex-col items-center">
        {/* Card 1: Input Card (Floats on Top) */}
        <div className="w-full max-w-2xl bg-card/80 dark:bg-card/50 backdrop-blur-md border border-border/50 rounded-2xl p-6 shadow-neo z-10 transition-all duration-300 hover:scale-[1.005]">
          <div className="flex items-center justify-between border-b border-border/10 pb-3 mb-4">
            <span className="px-2.5 py-0.5 rounded-full bg-destructive/10 border border-destructive/20 text-destructive text-[10px] font-bold uppercase tracking-wider">
              Raw Draft Input
            </span>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
            </div>
          </div>
          <p className="text-foreground/90 text-sm sm:text-base leading-relaxed font-medium italic min-h-[48px]">
            "{displayedInput}"
            {!isInputTypingComplete && (
              <span className="inline-block w-[2px] h-[15px] ml-0.5 animate-pulse align-middle bg-rose-500" />
            )}
          </p>
        </div>

        {/* Overlapping Deck: Output Cards */}
        <div className="relative w-full max-w-2xl mt-6">
          {PREVIEW_TONES.map((tone, idx) => {
            const isActive = activeTone === tone.id;
            // Visual offset for non-active cards to create stacked 3D look
            const offsetIdx =
              (PREVIEW_TONES.findIndex((t) => t.id === activeTone) -
                idx +
                PREVIEW_TONES.length) %
              PREVIEW_TONES.length;

            return (
              <div
                key={tone.id}
                style={{
                  transform: isActive
                    ? "translateY(0px) scale(1) rotate(0deg)"
                    : `translateY(${12 + offsetIdx * 6}px) scale(${1 - offsetIdx * 0.025}) rotate(${offsetIdx * 0.5 - 0.25}deg)`,
                  zIndex: isActive ? 5 : 4 - offsetIdx,
                  opacity: isActive ? 1 : 0.35 - offsetIdx * 0.15,
                }}
                className={cn(
                  "absolute top-0 left-0 w-full bg-card/90 dark:bg-card/65 backdrop-blur-md border border-border/50 rounded-2xl p-6 shadow-neo-lg transition-all duration-500 ease-out pointer-events-auto",
                  !isActive && "pointer-events-none select-none",
                )}
              >
                <div className="flex items-center justify-between border-b border-border/10 pb-3 mb-4">
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider",
                      tone.color,
                    )}
                  >
                    Transformed Output · {tone.label}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopy}
                      className="text-muted-foreground hover:text-foreground p-1 rounded-md transition-colors"
                      title="Copy transformation"
                    >
                      {copied && isActive ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  </div>
                </div>

                <p className="text-foreground text-sm sm:text-base leading-relaxed font-semibold min-h-[48px]">
                  {isActive ? displayedOutput : tone.text}
                  {isActive && displayedOutput.length < tone.text.length && (
                    <span className="inline-block w-[2px] h-[15px] ml-0.5 animate-pulse align-middle bg-primary" />
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
