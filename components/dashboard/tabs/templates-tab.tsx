"use client";

import React, { useState, useEffect } from "react";
import { Copy, Plus, Trash2, Play, Loader2, X } from "lucide-react";
import { useToast } from "../../ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Template {
  id: string;
  name: string;
  input_text: string;
  tone_setting: string;
  parent_tone: string;
  icon: string;
  use_count: number;
  created_at: string;
}

export default function TemplatesTab() {
  const { showToast } = useToast();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [inputText, setInputText] = useState("");
  const [toneSetting, setToneSetting] = useState("polite_positive");
  const [parentTone, setParentTone] = useState("Polite");
  const [icon, setIcon] = useState("📝");
  const [submitting, setSubmitting] = useState(false);

  const TONE_OPTIONS = [
    {
      value: "polite_positive",
      label: "Positive Politeness",
      parent: "Polite",
    },
    {
      value: "polite_negative",
      label: "Negative Politeness",
      parent: "Polite",
    },
    {
      value: "polite_diplomatic",
      label: "Diplomatic Buffering",
      parent: "Polite",
    },
    { value: "flirty_banter", label: "Playful Banter", parent: "Flirty" },
    { value: "cool_casual", label: "Effortlessly Casual", parent: "Cool" },
    {
      value: "romantic_vulnerable",
      label: "Deep Vulnerability",
      parent: "Romantic",
    },
    { value: "angry_urgent", label: "Urgent Dissatisfaction", parent: "Angry" },
    { value: "rude_honest", label: "Brutally Honest", parent: "Rude" },
  ];

  useEffect(() => {
    async function loadTemplates() {
      try {
        const res = await fetch("/api/templates");
        if (!res.ok) throw new Error("Failed to load templates");
        const data = await res.json();
        setTemplates(data);
      } catch (err) {
        console.error(err);
        showToast("Failed to load templates.", "error");
      } finally {
        setLoading(false);
      }
    }

    loadTemplates();

    // Listen for refresh event
    const handleRefresh = () => {
      loadTemplates();
    };
    window.addEventListener("refresh-templates", handleRefresh);
    return () => {
      window.removeEventListener("refresh-templates", handleRefresh);
    };
  }, [showToast]);

  const handleUse = async (temp: Template) => {
    try {
      // 1. Dispatch custom event to load template into workspace inputs
      window.dispatchEvent(
        new CustomEvent("load-template", {
          detail: {
            inputText: temp.input_text,
            toneSetting: temp.tone_setting,
            parentTone: temp.parent_tone,
          },
        }),
      );

      // 2. Call API to increment use count
      await fetch("/api/templates", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: temp.id, incrementUseCount: true }),
      });

      // Optimistically update count
      setTemplates((prev) =>
        prev.map((t) =>
          t.id === temp.id ? { ...t, use_count: t.use_count + 1 } : t,
        ),
      );

      showToast("Template loaded into workspace!", "success", 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this template?")) return;

    try {
      const res = await fetch(`/api/templates?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete template");

      setTemplates((prev) => prev.filter((t) => t.id !== id));
      showToast("Template deleted successfully.", "info");
    } catch (err) {
      console.error(err);
      showToast("Failed to delete template.", "error");
    }
  };

  const handleCreate = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!name.trim() || !inputText.trim()) {
      showToast("Please fill in name and input draft.", "warning");
      return;
    }
    setSubmitting(true);

    try {
      const selected = TONE_OPTIONS.find((t) => t.value === toneSetting);
      const parent = selected ? selected.parent : parentTone;

      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          inputText,
          toneSetting,
          parentTone: parent,
          icon,
        }),
      });

      if (!res.ok) throw new Error("Failed to create template");

      const data = await res.json();
      setTemplates((prev) => [data, ...prev]);

      // Reset form
      setName("");
      setInputText("");
      setIcon("📝");
      setIsCreating(false);
      showToast("Template created successfully!", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to create template.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToneChange = (val: string) => {
    setToneSetting(val);
    const selected = TONE_OPTIONS.find((t) => t.value === val);
    if (selected) {
      setParentTone(selected.parent);
    }
  };

  const formatToneLabel = (tone: string) => {
    return tone.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-muted-foreground bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-foreground mb-2" />
        <span className="text-xs font-bold uppercase tracking-wider">
          Loading templates...
        </span>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-between min-h-0 bg-background">
      {/* Scrollable Templates List / Form */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {isCreating ? (
          /* Inline Creation Form */
          <div className="max-w-md mx-auto w-full">
            <form
              onSubmit={handleCreate}
              className="bg-card border-2 border-border shadow-neo rounded-xl p-4 space-y-3.5 animate-scale-up"
            >
              <div className="flex items-center justify-between border-b-2 border-border/10 pb-2 mb-1">
                <span className="text-xs font-black text-foreground flex items-center gap-1.5 uppercase tracking-wider">
                  <Plus className="w-3.5 h-3.5" />
                  Create Template
                </span>
                <Button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  variant="ghost"
                  size="icon-xs"
                  className="text-muted-foreground hover:text-foreground shrink-0 rounded-md"
                >
                  <X className="w-3.5 h-3.5" />
                </Button>
              </div>

              {/* Icon & Name */}
              <div className="flex gap-2.5">
                <div className="relative w-14 shrink-0">
                  <label className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-1">
                    Icon
                  </label>
                  <select
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="w-full h-10 bg-card hover:bg-muted text-foreground border-2 border-border font-bold text-center text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring rounded-lg"
                  >
                    <option value="📝">📝</option>
                    <option value="💡">💡</option>
                    <option value="💬">💬</option>
                    <option value="🔥">🔥</option>
                    <option value="💌">💌</option>
                    <option value="💼">💼</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-1">
                    Name
                  </label>
                  <Input
                    type="text"
                    required
                    placeholder="e.g. Follow-Up Draft"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              {/* Tone Selector */}
              <div>
                <label className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-1">
                  Tone Setting
                </label>
                <select
                  value={toneSetting}
                  onChange={(e) => handleToneChange(e.target.value)}
                  className="w-full h-10 px-2.5 bg-card border-2 border-border rounded-lg text-xs font-bold text-foreground cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {TONE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      [{opt.parent}] {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Input text draft */}
              <div>
                <label className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-1">
                  Draft Text
                </label>
                <Textarea
                  required
                  placeholder="Paste the raw text you want as template prompt..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full min-h-[70px] resize-none"
                />
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={submitting}
                className="w-full font-bold text-xs"
              >
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  "Save Template"
                )}
              </Button>
            </form>
          </div>
        ) : templates.length === 0 ? (
          /* Empty List View */
          <div className="h-full flex flex-col items-center justify-center py-12 text-center select-none bg-background">
            <div className="p-3 bg-card border-2 border-border rounded-xl mb-4 text-muted-foreground shadow-neo w-fit">
              <Copy className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-black text-foreground mb-1">
              No templates saved
            </h3>
            <p className="text-[10px] text-muted-foreground max-w-[200px] leading-relaxed mb-4 font-semibold">
              Save reusable drafts and presets as templates for one-click
              loading.
            </p>
            <Button
              onClick={() => setIsCreating(true)}
              variant="outline"
              size="sm"
              className="font-bold flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Template
            </Button>
          </div>
        ) : (
          /* List of Templates */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((temp) => (
              <div
                key={temp.id}
                onClick={() => handleUse(temp)}
                className="group/temp bg-card border-2 border-border hover:border-primary/50 rounded-xl p-3 shadow-neo cursor-pointer transition-all duration-300 flex items-start justify-between gap-3 hover:-translate-x-px hover:-translate-y-px hover:shadow-[6px_6px_0px_0px_var(--border)]"
              >
                <div className="flex gap-2.5 min-w-0">
                  {/* Icon */}
                  <span className="text-lg bg-muted border-2 border-border rounded-lg w-9.5 h-9.5 flex items-center justify-center shrink-0 shadow-sm font-bold">
                    {temp.icon}
                  </span>
                  {/* Details */}
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span className="text-xs font-bold text-foreground truncate">
                      {temp.name}
                    </span>
                    <span className="text-[9px] font-black text-primary uppercase tracking-wide">
                      {formatToneLabel(temp.tone_setting)}
                    </span>
                    <span className="text-[9px] text-muted-foreground font-bold font-mono">
                      Used {temp.use_count} times
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 opacity-0 group-hover/temp:opacity-100 transition-opacity">
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUse(temp);
                    }}
                    variant="ghost"
                    size="icon-xs"
                    className="p-1 text-primary hover:text-primary rounded"
                    title="Load Template"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </Button>
                  <Button
                    onClick={(e) => handleDelete(temp.id, e)}
                    variant="ghost"
                    size="icon-xs"
                    className="p-1 text-muted-foreground hover:text-destructive rounded"
                    title="Delete Template"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Create CTA Button at Bottom */}
      {!isCreating && templates.length > 0 && (
        <div className="p-4 border-t-2 border-border bg-card">
          <Button
            onClick={() => setIsCreating(true)}
            variant="outline"
            className="w-full font-bold text-xs"
          >
            <Plus className="w-4 h-4" />
            Create Template
          </Button>
        </div>
      )}
    </div>
  );
}
