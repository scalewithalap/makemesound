"use client";

import React from "react";
import { AlertCircle, Sparkles } from "lucide-react";
import { WorkspaceInputForm } from "./input-box";

const SUGGESTIONS = [
  {
    prompt:
      "I am sick of doing three people's jobs while getting paid for one. If I don't get a raise this week, I'm quitting. Have a good day!",
  },
  {
    prompt:
      "Fix the broken heater in my apartment today or I am withholding rent. I am not paying to freeze in this dump.",
  },
  {
    prompt:
      "Your service has been a complete disaster. Cancel my subscription immediately and refund my money before I report you.",
  },
];

interface WorkspaceWelcomeProps {
  userName: string;
  rawText: string;
  setRawText: (text: string) => void;
  toneSetting: string;
  setToneSetting: (tone: string) => void;
  parentTone: string;
  isStreaming: boolean;
  isPending: boolean;
  currentMaxChars: number;
  onSubmit: (e: React.SyntheticEvent) => void;
  error: string | null;
}

export function WorkspaceWelcome({
  userName,
  rawText,
  setRawText,
  toneSetting,
  setToneSetting,
  parentTone,
  isStreaming,
  isPending,
  currentMaxChars,
  onSubmit,
  error,
}: WorkspaceWelcomeProps) {
  const getGreetingConfig = () => {
    const hours = new Date().getHours();
    if (hours < 12) {
      return {
        greeting: "Good morning",
        emoji: "🌅",
      };
    }
    if (hours < 17) {
      return {
        greeting: "Good afternoon",
        emoji: "🌞",
      };
    }
    return {
      greeting: "Good evening",
      emoji: "🌚",
    };
  };

  const { greeting, emoji } = getGreetingConfig();

  return (
    <div className="max-w-4xl w-full mx-auto px-6 sm:px-8 py-0 flex-1 flex flex-col items-center justify-center">
      {/* Greeting */}
      <div className="flex items-center gap-2 mb-6 animate-fade-in-up delay-75">
        <span
          className="text-3xl sm:text-4xl select-none leading-none shrink-0"
          role="img"
          aria-label="greeting emoji"
        >
          {emoji}
        </span>
        <h2 className="text-3xl sm:text-5xl font-bold text-foreground select-none">
          {greeting},{" "}
          <span className="underline underline-offset-3 decoration-primary">
            {userName}
          </span>
          .
        </h2>
      </div>

      {/* Input Card */}
      <div className="w-full bg-card/65 dark:bg-card/30 backdrop-blur-md border border-border/40 shadow-lg rounded-2xl p-6 transition-all duration-300 hover:shadow-xl focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20 animate-fade-in-up delay-150">
        <WorkspaceInputForm
          onSubmit={onSubmit}
          rawText={rawText}
          setRawText={setRawText}
          toneSetting={toneSetting}
          setToneSetting={setToneSetting}
          parentTone={parentTone}
          isStreaming={isStreaming}
          isPending={isPending}
          currentMaxChars={currentMaxChars}
        />
      </div>

      {error && (
        <div className="mt-4 w-full p-3 bg-error/10 border-2 border-destructive text-destructive text-xs rounded-xl flex items-center gap-2 font-semibold shadow-neo animate-fade-in-up delay-500">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Suggestion Quick Actions */}
      <div className="flex flex-col mt-6 w-full max-w-3xl mx-auto">
        {SUGGESTIONS.map((item, index) => {
          const delays = ["delay-200", "delay-300", "delay-500"];
          const delayClass = delays[index] || "delay-1000";
          return (
            <React.Fragment key={item.prompt}>
              <button
                type="button"
                onClick={() => setRawText(item.prompt)}
                className={`w-full py-2 cursor-pointer transition-colors flex items-center select-none animate-fade-in-up ${delayClass}`}
              >
                <p className="text-md text-muted-foreground hover:text-primary text-left leading-tight font-medium hover:font-semibold flex items-center justify-center gap-2.5">
                  <Sparkles className="w-4.5 h-4.5" />
                  {item.prompt}
                </p>
              </button>
              {index < SUGGESTIONS.length - 1 && (
                <div
                  className={`border-b border-border/90 my-1 animate-fade-in-up ${delayClass}`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
