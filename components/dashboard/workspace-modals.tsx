"use client";

import React, { useState } from "react";
import { Sparkles, Save, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TONE_PRESETS } from "@/lib/config/tones";
import { cn } from "@/lib/utils";
import { useToast } from "./toast";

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
            Select a primary voice category to unlock tailored tone styles,
            from polite and professional to bold and flirty.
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
                <div className="text-xl mt-0.5 p-1.5 bg-muted/60 dark:bg-muted/20 rounded-lg shrink-0 leading-none">
                  {group.emoji}
                </div>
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
      <DialogContent className="max-w-md p-6 bg-card border-2 border-border shadow-neo-lg rounded-xl">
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
