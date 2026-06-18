"use client";

import React from "react";
import {
  Plus as PlusIcon,
  Save,
  Mic,
  Loader2,
  ChevronDown,
  Check,
  SendHorizonal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TONE_PRESETS } from "@/lib/config/tones";
import { cn } from "@/lib/utils";

interface WorkspaceInputFormProps {
  onSubmit: (e: React.SyntheticEvent) => void;
  rawText: string;
  setRawText: (text: string) => void;
  toneSetting: string;
  setToneSetting: (tone: string) => void;
  parentTone: string;
  isStreaming: boolean;
  isPending: boolean;
  currentMaxChars: number;
  onSaveTemplateClick: () => void;
  textareaClassName?: string;
}

export function WorkspaceInputForm({
  onSubmit,
  rawText,
  setRawText,
  toneSetting,
  setToneSetting,
  parentTone,
  isStreaming,
  isPending,
  currentMaxChars,
  onSaveTemplateClick,
}: WorkspaceInputFormProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Textarea
        required
        disabled={isStreaming || isPending}
        placeholder="Type or paste content you want to transform or improve..."
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            onSubmit(e);
          }
        }}
        className={cn(
          "w-full text-base md:text-lg border-0 bg-transparent p-0 focus-visible:ring-0 focus-visible:border-transparent leading-tight text-foreground min-h-[75px] max-h-[200px] resize-none",
        )}
      />

      <div className="flex items-center justify-between gap-4">
        {/* Left: Input Helpers [attachment/volume] & Character Count */}
        <div className="flex items-center gap-2 select-none">
          {/* Attachment button */}
          <div className="relative group/tooltip">
            <Button
              type="button"
              disabled={isStreaming || isPending}
              variant="outline"
              size="icon-sm"
              className="rounded-full cursor-pointer shrink-0 hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <PlusIcon className="w-4 h-4" />
            </Button>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 bg-zinc-900 dark:bg-zinc-800 text-white text-sm font-medium rounded-md shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
              Upload File
            </div>
          </div>

          {rawText.length > 0 && (
            <span
              className={cn(
                "text-xs font-body font-semibold ml-2",
                rawText.length > currentMaxChars
                  ? "text-rose-500 font-extrabold animate-pulse"
                  : rawText.length > currentMaxChars * 0.8
                    ? "text-amber-500"
                    : "text-muted-foreground",
              )}
            >
              {rawText.length} / {currentMaxChars}
            </span>
          )}
        </div>

        {/* Right: Actions [save, submit] */}
        <div className="flex items-center gap-2">
          {/* Tone Selector Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              disabled={isStreaming || isPending}
              onClick={() => setIsOpen((prev) => !prev)}
              className={cn(
                "flex items-center justify-between gap-2 appearance-none px-4 border border-border/70 bg-transparent text-foreground font-medium text-sm py-1.5 rounded-lg transition-all focus:bg-transparent cursor-pointer shadow-none disabled:opacity-50",
                isOpen && "border-border/60 relative z-50",
              )}
            >
              <span className="cursor-pointer tracking-wide">
                {TONE_PRESETS.find((g) => g.group === parentTone)?.options.find(
                  (opt) => opt.value === toneSetting,
                )?.label || toneSetting}
              </span>
              <ChevronDown
                className="w-3.5 h-3.5 text-muted-foreground transition-transform duration-200"
                style={{ transform: isOpen ? "rotate(180deg)" : "none" }}
              />
            </button>

            {isOpen && (
              <div className="absolute bottom-full mb-2 right-0 min-w-[220px] bg-background backdrop-blur-xl border border-border shadow-2xl rounded-lg p-1.5 pt-2.5 z-50 animate-in fade-in zoom-in-95 duration-200 select-none">
                <div className="text-xs text-muted-foreground/80 font-medium px-2.5 pb-1">
                  Select Tone Style
                </div>
                {TONE_PRESETS.find((g) => g.group === parentTone)?.options.map(
                  (opt) => {
                    const isSelected = opt.value === toneSetting;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setToneSetting(opt.value);
                          setIsOpen(false);
                        }}
                        className={cn(
                          "w-full text-left px-2.5 py-1.75 text-sm transition-all rounded-md cursor-pointer flex items-center justify-between gap-2 mt-0.5",
                          isSelected
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-foreground/80 hover:bg-muted hover:text-foreground font-medium",
                        )}
                      >
                        <span className="truncate">{opt.label}</span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-primary shrink-0" />
                        )}
                      </button>
                    );
                  },
                )}
              </div>
            )}
          </div>

          {/* Save Template Button */}
          {rawText.trim().length > 0 && (
            <div className="relative group/tooltip">
              <Button
                type="button"
                onClick={onSaveTemplateClick}
                variant="ghost"
                size="icon-sm"
                className="cursor-pointer text-muted-foreground hover:text-foreground rounded-lg hover:scale-105 active:scale-95 transition-all duration-200"
                title="Save as Template"
              >
                <Save className="w-4 h-4" />
              </Button>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 bg-zinc-900 dark:bg-zinc-800 text-white text-sm font-medium rounded-md shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
                Save as Template
              </div>
            </div>
          )}

          {/* Submit / Speech to Text Dynamic Button */}
          {/* New Voice Record Button (only when Send button is showing, i.e., rawText.trim() is true) */}
          {rawText.trim().length > 0 && (
            <div className="relative group/tooltip">
              <Button
                type="button"
                disabled={isStreaming || isPending}
                variant="ghost"
                size="icon-sm"
                className="cursor-pointer text-muted-foreground hover:text-foreground rounded-full hover:scale-105 active:scale-95 transition-all duration-200"
                title="Press or hold to record"
                onClick={() => console.log("Press or hold to record clicked")}
              >
                <Mic className="w-4 h-4" />
              </Button>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 bg-zinc-900 dark:bg-zinc-800 text-white text-sm font-medium rounded-md shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
                Press or hold to record
              </div>
            </div>
          )}

          <div className="relative group/tooltip">
            <Button
              type={rawText.trim() ? "submit" : "button"}
              disabled={
                isStreaming ||
                isPending ||
                (rawText.trim().length > 0 && rawText.length > currentMaxChars)
              }
              variant="default"
              size="icon-sm"
              className="cursor-pointer rounded-full shrink-0 hover:scale-105 active:scale-95 transition-all duration-200"
              title={rawText.trim() ? "Send" : "Use Voice Mode"}
              onClick={(e) => {
                if (!rawText.trim()) {
                  e.preventDefault();
                  console.log("Speech to text clicked");
                }
              }}
            >
              {isStreaming || isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : rawText.trim() ? (
                <SendHorizonal className="w-3.5 h-3.5" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </Button>
            <div className="absolute bottom-full right-0 mb-2 px-2.5 py-1 bg-zinc-900 dark:bg-zinc-800 text-white text-sm font-medium rounded-md shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
              {rawText.trim() ? "Send (Ctrl + Enter)" : "Use Voice Mode"}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
