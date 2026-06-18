"use client";

import React from "react";
import {
  Plus as PlusIcon,
  Save,
  Mic,
  Volume2,
  Loader2,
  ArrowUp,
  ChevronDown,
  Check,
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
  textareaClassName,
}: WorkspaceInputFormProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <Textarea
        required
        disabled={isStreaming || isPending}
        placeholder="Paste something you're working on"
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            onSubmit(e);
          }
        }}
        className={cn(
          "w-full border-0 bg-transparent shadow-none px-0 py-0 focus-visible:ring-0 focus-visible:border-transparent resize-none leading-relaxed text-foreground",
          textareaClassName || "min-h-[70px] max-h-[160px] text-sm",
        )}
      />

      <div className="flex items-center justify-between pt-2 border-t border-border/30">
        {/* Left: Attachment Plus Button & Character Count */}
        <div className="flex items-center gap-3 select-none">
          <Button
            type="button"
            disabled={isStreaming || isPending}
            variant="outline"
            size="icon-xs"
            className="rounded-full cursor-pointer shadow-none shrink-0"
          >
            <PlusIcon className="w-4 h-4" />
          </Button>
          {rawText.length > 0 && (
            <span
              className={cn(
                "text-[11px] font-mono font-bold",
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

        {/* Right: Controls & Send */}
        <div className="flex items-center gap-3">
          {/* Tone Selector Dropdown */}
          <div className="relative flex items-center gap-2">
            <div className="text-xs text-muted-foreground font-semibold mt-0.25">
              Select Tone Style
            </div>
            <button
              type="button"
              disabled={isStreaming || isPending}
              onClick={() => setIsOpen((prev) => !prev)}
              className="appearance-none bg-card hover:bg-muted text-foreground border border-border font-bold text-[11px] py-1.5 px-3.5 rounded-lg transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring flex items-center gap-1.5 select-none shadow-neo-sm hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none"
            >
              <span>
                {TONE_PRESETS.find((g) => g.group === parentTone)?.options.find(
                  (opt) => opt.value === toneSetting,
                )?.label || toneSetting}
              </span>
              <ChevronDown
                className="w-3 h-3 text-muted-foreground transition-transform duration-200"
                style={{ transform: isOpen ? "rotate(180deg)" : "none" }}
              />
            </button>

            {isOpen && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-transparent"
                  onClick={() => setIsOpen(false)}
                />
                <div className="absolute bottom-full mb-2 right-0 min-w-[180px] max-w-[250px] bg-card border-2 border-border shadow-neo rounded-md py-1.5 z-50 animate-scale-up overflow-hidden select-none">
                  {TONE_PRESETS.find(
                    (g) => g.group === parentTone,
                  )?.options.map((opt) => {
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
                          "w-full text-left px-3 py-1.5 text-xs font-bold transition-all hover:bg-muted cursor-pointer flex items-center justify-between gap-3",
                          isSelected
                            ? "text-primary bg-primary/5"
                            : "text-foreground hover:text-foreground",
                        )}
                      >
                        <span className="truncate">{opt.label}</span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Save Template Button */}
          {rawText.trim().length > 0 && (
            <Button
              type="button"
              onClick={onSaveTemplateClick}
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-foreground rounded-lg"
              title="Save as Template"
            >
              <Save className="w-4 h-4" />
            </Button>
          )}

          {/* Audio Icons */}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-foreground rounded-lg"
            title="Speech to text"
          >
            <Mic className="w-4 h-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-foreground rounded-lg"
            title="Voice output"
          >
            <Volume2 className="w-4 h-4" />
          </Button>

          {/* Submit Send Button */}
          <Button
            type="submit"
            disabled={
              isStreaming ||
              isPending ||
              !rawText.trim() ||
              rawText.length > currentMaxChars
            }
            variant="default"
            size="icon-sm"
            className="rounded-full shrink-0"
            title="Translate"
          >
            {isStreaming || isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ArrowUp className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
