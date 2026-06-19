"use client";

import React, { useState } from "react";
import { Sparkles, Save, Loader2, BookA } from "lucide-react";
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
} from "@/components/dashboard/common/tone-styles";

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
      <DialogContent className="sm:max-w-7xl p-6 bg-card border-2 border-border shadow-neo rounded-2xl overflow-y-auto max-h-[95vh]">
        <DialogHeader className="mb-2">
          <DialogTitle className="text-2xl font-black text-foreground flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-amber-500 fill-amber-400 shrink-0" />
            Choose Your Vibe
          </DialogTitle>
          <DialogDescription className="text-base font-semibold text-muted-foreground -mt-1.5">
            Select a primary voice category to unlock tailored tone styles, from
            polite and professional to bold and flirty.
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
                  "w-full text-left p-3 rounded-xl border-2 transition-all cursor-pointer select-none flex gap-3 items-start",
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

interface SaveTemplateModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  rawText: string;
  toneSetting: string;
  parentTone: string;
}

export function SaveTemplateModal({
  isOpen,
  onOpenChange,
  rawText,
  toneSetting,
  parentTone,
}: SaveTemplateModalProps) {
  const { showToast } = useToast();
  const [templateName, setTemplateName] = useState("");
  const [templateIcon, setTemplateIcon] = useState("📝");
  const [savingTemplate, setSavingTemplate] = useState(false);

  const getToneLabel = (val: string) => {
    for (const group of TONE_PRESETS) {
      const option = group.options.find((o) => o.value === val.toLowerCase());
      if (option) return option.label;
    }
    return val;
  };

  const handleSaveTemplate = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!templateName.trim() || !rawText.trim()) {
      showToast("Please enter a name for the template.", "warning");
      return;
    }
    setSavingTemplate(true);

    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: templateName,
          inputText: rawText.trim(),
          toneSetting,
          parentTone,
          icon: templateIcon,
        }),
      });

      if (!res.ok) throw new Error("Failed to save template");

      showToast("Template saved successfully! 📝", "success");
      setTemplateName("");
      setTemplateIcon("📝");
      onOpenChange(false);
      window.dispatchEvent(new CustomEvent("refresh-templates"));
    } catch (err) {
      console.error(err);
      showToast("Failed to save template.", "error");
    } finally {
      setSavingTemplate(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl p-6 bg-card border-2 border-border shadow-neo-lg rounded-xl">
        <DialogHeader className="items-center text-center">
          <div className="mb-2 p-3 bg-primary/10 border-2 border-border rounded-xl text-primary shadow-neo w-fit">
            <Save className="w-6 h-6" />
          </div>
          <DialogTitle className="text-xl font-black">
            Save as Template
          </DialogTitle>
          <DialogDescription className="text-xs">
            Create a reusable preset from your current draft and active voice.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSaveTemplate} className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
              Template Name
            </label>
            <Input
              type="text"
              required
              placeholder="e.g., Request Extension, Urgent Follow-Up"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
              Select Icon
            </label>
            <div className="flex flex-wrap gap-2 justify-center">
              {["📝", "💡", "💬", "🔥", "💌", "💼", "✨", "📌", "📣"].map(
                (emoji) => (
                  <Button
                    key={emoji}
                    type="button"
                    onClick={() => setTemplateIcon(emoji)}
                    variant={templateIcon === emoji ? "default" : "outline"}
                    size="sm"
                    className="w-10 h-10 rounded-lg text-lg flex items-center justify-center p-0"
                  >
                    {emoji}
                  </Button>
                ),
              )}
            </div>
          </div>

          {/* Preset Preview Box */}
          <div className="bg-muted border-2 border-border rounded-xl p-4 text-left space-y-2.5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
                Voice Preset Settings
              </span>
              <span className="px-2 py-0.5 bg-primary/15 border-2 border-border text-primary text-[9px] font-black rounded uppercase tracking-wide">
                {getToneLabel(toneSetting)}
              </span>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">
                Saved Text Preview
              </span>
              <p className="text-foreground/80 text-xs whitespace-pre-wrap line-clamp-3 leading-relaxed font-semibold">
                {rawText}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-3">
            <Button
              type="submit"
              disabled={savingTemplate || !templateName.trim()}
              variant="secondary"
              className="w-full font-bold"
            >
              {savingTemplate ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                "Create Template"
              )}
            </Button>
            <Button
              type="button"
              onClick={() => onOpenChange(false)}
              variant="outline"
              className="w-full font-bold"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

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
  const [submitting, setSubmitting] = useState(false);

  // Sync initialWord when it changes/modal opens
  React.useEffect(() => {
    if (isOpen) {
      setWord(initialWord || "");
      setCategory("general");
      setPreservationNote("");
      setCorrectSpelling("");
      setAlternativesText("");
    }
  }, [isOpen, initialWord]);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!word.trim()) {
      showToast("Word is required.", "warning");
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

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl p-6 bg-card border-2 border-border shadow-neo-lg rounded-xl">
        <DialogHeader className="items-center text-center">
          <div className="mb-2 p-3 bg-primary/10 border-2 border-border rounded-xl text-primary shadow-neo w-fit">
            <BookA className="w-6 h-6" />
          </div>
          <DialogTitle className="text-xl font-black">
            Add to Dictionary
          </DialogTitle>
          <DialogDescription className="text-xs">
            Save custom names, brand terms, and terminology so the AI knows how
            to preserve them.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Word & Category */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
                Word/Phrase <span className="text-rose-500">*</span>
              </label>
              <Input
                type="text"
                required
                maxLength={60}
                placeholder="e.g., Makemesound"
                value={word}
                onChange={(e) => setWord(e.target.value)}
              />
            </div>
            <div className="w-36 shrink-0 relative">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as typeof category)}
                className="w-full h-10 px-3 bg-card hover:bg-muted text-foreground border-2 border-border font-bold text-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring rounded-lg"
              >
                <option value="general">General</option>
                <option value="name">Name</option>
                <option value="brand">Brand</option>
                <option value="technical">Technical</option>
                <option value="slang">Slang</option>
              </select>
            </div>
          </div>

          {/* Preservation Note */}
          <div>
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
              Preservation Note / Instructions
            </label>
            <Textarea
              placeholder="Instructions (e.g., 'Do not translate, keep as brand name')"
              value={preservationNote}
              onChange={(e) => setPreservationNote(e.target.value)}
              className="w-full min-h-[60px] resize-none text-xs"
            />
          </div>

          {/* Spelling Correction */}
          <div>
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
              Spelling Correction (Optional)
            </label>
            <Input
              type="text"
              placeholder="e.g. Correct spelling if written poorly"
              value={correctSpelling}
              onChange={(e) => setCorrectSpelling(e.target.value)}
              className="text-xs"
            />
          </div>

          {/* Alternatives */}
          <div>
            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
              Synonyms / Alternatives (Optional, comma-separated)
            </label>
            <Input
              type="text"
              placeholder="e.g. MMS, Make Me Sound"
              value={alternativesText}
              onChange={(e) => setAlternativesText(e.target.value)}
              className="text-xs"
            />
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-3">
            <Button
              type="submit"
              disabled={submitting}
              className="w-full font-bold"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                "Add Word"
              )}
            </Button>
            <Button
              type="button"
              onClick={() => onOpenChange(false)}
              variant="outline"
              className="w-full font-bold"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
