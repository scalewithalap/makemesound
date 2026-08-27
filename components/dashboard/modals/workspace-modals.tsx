"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Loader2,
  BookA,
  Tag,
  User,
  Briefcase,
  Cpu,
  Flame,
  Type,
  SpellCheck,
  Layers,
  ChevronDown,
} from "lucide-react";
import { invalidateDictionaryCache } from "@/lib/cache/dictionary";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TONE_PRESETS } from "@/lib/config/tones";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";
import { cn } from "@/lib/utils";
import { useToast } from "../../ui/toast";
import {
  TONE_ICONS,
  TONE_ICON_COLORS,
  TONE_CONTAINER_COLORS,
} from "@/components/dashboard/shared/tone-styles";

interface ToneModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  parentTone: string;
  onSelectTone: (toneGroup: string) => void;
}

export function ToneModal({
  isOpen,
  onOpenChange,
  parentTone,
  onSelectTone,
}: ToneModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-7xl p-6 bg-card border-2 border-border shadow-neo rounded-xl overflow-y-auto max-h-[95vh]">
        <DialogHeader className="mb-2">
          <DialogTitle className="text-2xl font-black text-foreground flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-amber-500 fill-amber-400 shrink-0 leading-none" />
            Choose Your Vibe
          </DialogTitle>
          <DialogDescription className="text-base font-semibold text-muted-foreground -mt-1.5">
            Select a primary voice category to unlock tailored tone styles, from
            polite or professional to bold or flirty.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pb-2">
          {TONE_PRESETS.map((group) => {
            const isSelected = group.group === parentTone;
            return (
              <button
                key={group.group}
                type="button"
                onClick={() => {
                  onSelectTone(group.group);
                  onOpenChange(false);
                }}
                className={cn(
                  "w-full text-left p-3 rounded-xl border-2 transition-all cursor-pointer flex gap-3 items-start",
                  isSelected
                    ? "border-primary bg-primary/5 shadow-neo-sm"
                    : "border-border bg-card hover:bg-muted/40 hover:border-border/80 shadow-neo-sm hover:-translate-y-0.5 hover:shadow-neo active:translate-y-0",
                )}
              >
                {(() => {
                  const iconKey = group.emoji.toLowerCase();
                  const IconComponent = TONE_ICONS[iconKey];
                  const iconColor =
                    TONE_ICON_COLORS[iconKey] || "text-muted-foreground";
                  const containerColor =
                    TONE_CONTAINER_COLORS[iconKey] ||
                    "bg-muted/60 dark:bg-muted/20 border-transparent";

                  return (
                    <div
                      className={cn(
                        "p-2 border-2 rounded-xl shrink-0 flex items-center justify-center shadow-neo-sm mt-0.5",
                        containerColor,
                      )}
                    >
                      {IconComponent ? (
                        <IconComponent className={cn("w-5 h-5", iconColor)} />
                      ) : (
                        <span className="text-lg">🎨</span>
                      )}
                    </div>
                  );
                })()}
                <div className="flex-1 min-w-0">
                  <span className="text-lg font-black text-foreground block">
                    {group.group}
                  </span>
                  <p className="text-sm text-muted-foreground font-semibold mt-0.5 leading-snug">
                    {group.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

const DICTIONARY_CATEGORIES: {
  id: "general" | "name" | "brand" | "technical" | "slang";
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "general", label: "General", icon: Tag },
  { id: "brand", label: "Brand", icon: Briefcase },
  { id: "name", label: "Name", icon: User },
  { id: "technical", label: "Technical", icon: Cpu },
  { id: "slang", label: "Slang", icon: Flame },
];

const PRESERVATION_PRESETS = [
  {
    label: "Do not translate",
    text: "Do not translate or alter, keep as exact text.",
  },
  { label: "Keep casing", text: "Preserve exact capitalization." },
  { label: "Brand name", text: "Treat as brand name, never modify." },
  { label: "Keep acronym", text: "Keep as uppercase acronym." },
  { label: "Phonetic", text: "Preserve phonetic spelling." },
];

interface AddDictionaryModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialWord: string;
}

export function AddDictionaryModal({
  isOpen,
  onOpenChange,
  initialWord,
}: AddDictionaryModalProps) {
  const { showToast } = useToast();
  const [word, setWord] = useState("");
  const [category, setCategory] = useState<
    "name" | "brand" | "technical" | "slang" | "general"
  >("general");
  const [preservationNote, setPreservationNote] = useState("");
  const [correctSpelling, setCorrectSpelling] = useState("");
  const [alternativesText, setAlternativesText] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Sync initialWord only when modal opens (isOpen transitions to true)
  const prevOpenRef = React.useRef(isOpen);
  React.useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      setWord(initialWord || "");
      setCategory("general");
      setPreservationNote("");
      setCorrectSpelling("");
      setAlternativesText("");
      setShowAdvanced(false);
    }
    prevOpenRef.current = isOpen;
  }, [isOpen, initialWord]);

  const handleSubmit = async (e?: React.SyntheticEvent) => {
    if (e) e.preventDefault();
    if (!word.trim()) {
      showToast("Word or phrase is required.", "warning");
      return;
    }
    if (word.trim().length > 60) {
      showToast("Word must be 60 characters or less.", "warning");
      return;
    }
    setSubmitting(true);

    const alternatives = alternativesText
      ? alternativesText
          .split(",")
          .map((a) => a.trim())
          .filter((a) => a.length > 0)
      : null;

    try {
      const payload = {
        word: word.trim(),
        category,
        preservation_note: preservationNote.trim() || null,
        correct_spelling: correctSpelling.trim() || null,
        alternatives,
      };

      const res = await fetch("/api/dictionary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        if (res.status === 403 && errData.error === "dictionary_limit") {
          window.dispatchEvent(
            new CustomEvent("open-upgrade-modal", {
              detail: {
                error: "daily_limit",
                limit: errData.limit,
                used: errData.used,
                tier: errData.tier,
                message: `You've used all ${errData.limit} dictionary words on the ${TIER_LIMITS[errData.tier as TierName].label} tier. Upgrade your plan to add more.`,
              },
            }),
          );
          throw new Error("Limit reached. Please upgrade.");
        }
        throw new Error(errData.error || "Failed to save dictionary entry.");
      }

      showToast(`"${word.trim()}" added to dictionary!`, "success");

      // Refresh dictionary entries in the tab and sync counts
      invalidateDictionaryCache();
      window.dispatchEvent(new CustomEvent("refresh-dictionary"));
      window.dispatchEvent(new CustomEvent("refresh-dictionary-count"));

      onOpenChange(false);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : String(err);
      showToast(errorMessage || "Failed to save entry.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-2xl p-6 sm:p-7 bg-card border-2 border-border shadow-2xl rounded-2xl text-foreground"
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        <DialogHeader className="p-0 text-left">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 border-2 border-primary/20 rounded-xl text-primary shadow-xs shrink-0">
              <BookA className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-black text-foreground leading-none">
                Add to Dictionary
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground font-semibold leading-tight mt-1">
                Save person names, brand names, and personalized terminologies
                so the AI preserves them accurately.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Word/Phrase Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-black text-foreground uppercase tracking-wider flex items-center gap-1">
                Word or Phrase <span className="text-rose-500">*</span>
              </label>
              <span
                className={cn(
                  "text-[10px] font-bold",
                  word.length > 50
                    ? "text-amber-500 font-black"
                    : "text-muted-foreground",
                )}
              >
                {word.length}/60
              </span>
            </div>
            <div className="relative">
              <Type className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                required
                maxLength={60}
                autoFocus
                placeholder="e.g. Sayani, Make Me Sound, Apple Inc."
                value={word}
                onChange={(e) => setWord(e.target.value)}
                className="pl-9 h-10 font-bold text-sm bg-card border-2 border-border/80 rounded-xl focus-visible:ring-2 focus-visible:ring-primary shadow-2xs"
              />
            </div>
          </div>

          {/* Category Selector with Visual Pills */}
          <div>
            <label className="text-[11px] font-black text-foreground uppercase tracking-wider block mb-1.5">
              Category
            </label>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {DICTIONARY_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer border-2",
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary shadow-xs scale-[1.02]"
                        : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border-border/70",
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-3.25 h-3.25",
                        isSelected
                          ? "text-primary-foreground"
                          : "text-muted-foreground",
                      )}
                    />
                    <span className="leading-0">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preservation Note & Quick Preset Chips */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-black text-foreground uppercase tracking-wider">
                Preservation Note / AI Instructions{" "}
                <span className="text-muted-foreground text-[10px] font-normal">
                  (Optional)
                </span>
              </label>
            </div>
            <Textarea
              placeholder="Instructions (e.g., 'Do not translate, keep as proprietary brand name')"
              value={preservationNote}
              onChange={(e) => setPreservationNote(e.target.value)}
              className="w-full min-h-17.5 max-h-32 resize-none text-xs font-medium bg-card border-2 border-border/80 rounded-xl focus-visible:ring-2 focus-visible:ring-primary shadow-2xs leading-normal"
            />
            {/* Quick Suggestion Chips */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mr-0.5">
                Quick rules:
              </span>
              {PRESERVATION_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (preservationNote.includes(preset.text)) return;
                    setPreservationNote((prev) =>
                      prev ? `${prev} ${preset.text}` : preset.text,
                    );
                  }}
                  className="px-2 py-0.5 rounded-md bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground text-[10px] font-bold border border-border/60 transition-colors cursor-pointer"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Advanced Rules Accordion */}
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none group"
            >
              <ChevronDown
                className={cn(
                  "w-3.5 h-3.5 transition-transform duration-200 text-muted-foreground group-hover:text-foreground",
                  showAdvanced && "rotate-180",
                )}
              />
              <span>Advanced rules (Spelling & Synonyms)</span>
              {!showAdvanced &&
                (correctSpelling.trim() || alternativesText.trim()) && (
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse ml-0.5" />
                )}
            </button>

            {showAdvanced && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2.5 animate-scale-up">
                <div>
                  <label className="text-[11px] font-black text-foreground uppercase tracking-wider flex items-center gap-1 mb-1.5">
                    <SpellCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Spelling Correction{" "}
                    <span className="text-muted-foreground text-[9px] font-normal">
                      (Optional)
                    </span>
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. Correct typo if mistyped"
                    value={correctSpelling}
                    onChange={(e) => setCorrectSpelling(e.target.value)}
                    className="h-9 text-xs font-medium bg-card border-2 border-border/80 rounded-xl shadow-2xs"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black text-foreground uppercase tracking-wider flex items-center gap-1 mb-1.5">
                    <Layers className="w-3.5 h-3.5 text-primary" />
                    Synonyms / Aliases{" "}
                    <span className="text-muted-foreground text-[9px] font-normal">
                      (Comma-separated)
                    </span>
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. Artificial Intelligence"
                    value={alternativesText}
                    onChange={(e) => setAlternativesText(e.target.value)}
                    className="h-9 text-xs font-medium bg-card border-2 border-border/80 rounded-xl shadow-2xs"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer Action Bar */}
          <div className="pt-3 border-t-2 border-border/40 flex items-center justify-between gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-muted-foreground font-semibold">
              <span className="px-1.5 py-0.5 rounded bg-muted border border-border text-[10px] font-mono font-bold">
                ⌘/Ctrl + ↵
              </span>
              <span>to save</span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="px-4 font-bold rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting || !word.trim()}
                className="px-5 font-black shadow-neo rounded-xl"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                    Saving...
                  </>
                ) : (
                  "Add to Dictionary"
                )}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface InsertTextConfirmModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  pendingText: string | null;
  setPendingText: (text: string | null) => void;
  rawText: string;
  setRawText: (text: string) => void;
  currentMaxChars: number;
}

export function InsertTextConfirmModal({
  isOpen,
  onOpenChange,
  pendingText,
  setPendingText,
  rawText,
  setRawText,
  currentMaxChars,
}: InsertTextConfirmModalProps) {
  const { showToast } = useToast();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-6 bg-card border-2 border-border shadow-neo-lg rounded-xl">
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-xl font-black">
            Insert Extracted Text?
          </DialogTitle>
          <DialogDescription className="text-xs">
            You already have text in the workspace. Would you like to append the
            new text or replace your current content?
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 flex flex-col gap-3">
          <Button
            type="button"
            onClick={() => {
              if (pendingText) {
                setRawText(pendingText);
                showToast("Content replaced with extracted text.", "success");
              }
              onOpenChange(false);
              setPendingText(null);
            }}
            variant="default"
            className="w-full font-bold"
          >
            Replace Current Text
          </Button>
          <Button
            type="button"
            onClick={() => {
              if (pendingText) {
                const space = rawText.trim() ? "\n\n" : "";
                const combined = rawText + space + pendingText;

                if (combined.length > currentMaxChars) {
                  setRawText(combined.substring(0, currentMaxChars));
                  showToast(
                    "Combined text exceeded character limit and was truncated.",
                    "warning",
                  );
                } else {
                  setRawText(combined);
                  showToast(
                    "Extracted text appended to current content.",
                    "success",
                  );
                }
              }
              onOpenChange(false);
              setPendingText(null);
            }}
            variant="secondary"
            className="w-full font-bold"
          >
            Append below
          </Button>
          <Button
            type="button"
            onClick={() => {
              onOpenChange(false);
              setPendingText(null);
            }}
            variant="outline"
            className="w-full font-bold"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
