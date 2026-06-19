"use client";

import React from "react";
import { AlertCircle, Sparkles } from "lucide-react";
import { WorkspaceInputForm } from "./workspace-input-form";

const SUGGESTIONS = [
  {
    prompt:
      "I don't care if it's Sunday. Get online right now and fix this, or don't bother coming in tomorrow.",
  },
  {
    prompt:
      "Per my last email, which you apparently chose to ignore, I am asking yet again for the status update.",
  },
  {
    prompt:
      "I'm not coming to your party. Your events are always incredibly boring and a total waste of my time.",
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
  onSaveTemplateClick: () => void;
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
  onSaveTemplateClick,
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
      <div className="w-full bg-card/65 dark:bg-card/30 backdrop-blur-md border border-border/40 shadow-lg rounded-2xl p-6 transition-all duration-300 hover:shadow-xl focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20 focus-within:shadow-[0_0_24px_rgba(139,92,246,0.18)] animate-fade-in-up delay-150">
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
          onSaveTemplateClick={onSaveTemplateClick}
        />
      </div>

      {error && (
        <div className="mt-4 w-full p-3 bg-red-50 border-2 border-destructive text-destructive text-xs rounded-xl flex items-center gap-2 font-semibold shadow-neo animate-fade-in-up delay-500">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Suggestion Quick Actions */}
      <div className="flex flex-col mt-6 w-full max-w-3xl mx-auto">
        {SUGGESTIONS.map((item, index) => {
          const delayClass =
            index === 0 ? "delay-200" : index === 1 ? "delay-300" : "delay-500";
          return (
            <React.Fragment key={item.prompt}>
              <button
                type="button"
                onClick={() => setRawText(item.prompt)}
                className={`w-full py-3 cursor-pointer transition-colors flex items-center select-none animate-fade-in-up ${delayClass}`}
              >
                <p className="text-[16px] text-muted-foreground hover:text-primary text-left leading-snug font-medium hover:font-semibold flex items-center justify-center gap-2.5">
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
