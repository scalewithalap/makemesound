"use client";

import React from "react";
import { AlertCircle, Sparkles, Mail, Heart, Send } from "lucide-react";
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
  setParentTone?: (tone: string) => void;
  isStreaming: boolean;
  isPending: boolean;
  currentMaxChars: number;
  onSubmit: (e: React.SyntheticEvent) => void;
  error: string | null;
  totalConversations?: number;
}

export function WorkspaceWelcome({
  userName,
  rawText,
  setRawText,
  toneSetting,
  setToneSetting,
  parentTone,
  setParentTone,
  isStreaming,
  isPending,
  currentMaxChars,
  onSubmit,
  error,
  totalConversations = 0,
}: WorkspaceWelcomeProps) {
  const isFirstVisit = totalConversations === 0;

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

  const handleChipClick = (type: "work" | "flirt" | "linkedin") => {
    if (type === "work") {
      setRawText(
        "I told you three times already. Do your job so we can launch this.",
      );
      if (setParentTone) setParentTone("Polite");
      setToneSetting("polite_diplomatic");
    } else if (type === "flirt") {
      setRawText("Yeah that was fun. We should do it again sometime I guess.");
      if (setParentTone) setParentTone("Flirty");
      setToneSetting("flirty_banter");
    } else if (type === "linkedin") {
      setRawText("We just launched a new feature. Check it out.");
      if (setParentTone) setParentTone("Cool");
      setToneSetting("cool_casual");
    }
  };

  return (
    <div className="max-w-4xl w-full mx-auto px-6 md:px-8 md:mt-2 py-0 flex-1 flex flex-col items-center justify-center">
      {/* Welcome Header */}
      {isFirstVisit ? (
        <div className="text-center mb-8 animate-fade-in-up delay-75 flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-4 animate-bounce">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-foreground select-none tracking-tight">
            Welcome! Let's transform your first message.
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base font-semibold mt-3 max-w-xl leading-relaxed">
            Paste any text below, pick a tone, and see the magic happen. It
            takes 5 seconds.
          </p>
        </div>
      ) : (
        <div className="flex items-center gap-2 pb-6 mb-6 animate-fade-in-up delay-75">
          <span
            className="text-3xl sm:text-[40px] select-none leading-0 shrink-0 mt-1"
            role="img"
            aria-label="greeting emoji"
          >
            {emoji}
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold text-foreground select-none leading-0">
            {greeting},{" "}
            <span className="underline underline-offset-3 decoration-primary">
              {userName}.
            </span>
          </h2>
        </div>
      )}

      {/* Input Card */}
      <div className="w-full bg-card/65 dark:bg-card/30 backdrop-blur-md border border-border/40 shadow-lg rounded-xl px-5 pt-5 pb-3.5 transition-all duration-300 hover:shadow-xl focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20 animate-fade-in-up delay-150">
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

      {/* Suggestion Chips or List */}
      {isFirstVisit ? (
        <div className="mt-8 w-full max-w-3xl flex flex-col items-center animate-fade-in-up delay-200">
          <p className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-4">
            Or start with a quick template:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => handleChipClick("work")}
              className="flex items-center gap-2 px-4.5 py-3 rounded-xl border border-border/60 bg-card/45 hover:border-primary/45 hover:bg-primary/5 text-sm font-bold text-foreground transition-all duration-200 cursor-pointer shadow-sm hover:scale-102"
            >
              <Mail className="w-4 h-4 text-blue-500" />
              Rewrite a work email
            </button>
            <button
              type="button"
              onClick={() => handleChipClick("flirt")}
              className="flex items-center gap-2 px-4.5 py-3 rounded-xl border border-border/60 bg-card/45 hover:border-primary/45 hover:bg-primary/5 text-sm font-bold text-foreground transition-all duration-200 cursor-pointer shadow-sm hover:scale-102"
            >
              <Heart className="w-4 h-4 text-pink-500" />
              Make a text flirtier
            </button>
            <button
              type="button"
              onClick={() => handleChipClick("linkedin")}
              className="flex items-center gap-2 px-4.5 py-3 rounded-xl border border-border/60 bg-card/45 hover:border-primary/45 hover:bg-primary/5 text-sm font-bold text-foreground transition-all duration-200 cursor-pointer shadow-sm hover:scale-102"
            >
              <Send className="w-4 h-4 text-purple-500" />
              Polish a LinkedIn post
            </button>
          </div>
        </div>
      ) : (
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
      )}
    </div>
  );
}
