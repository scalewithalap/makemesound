"use client";

import React, { useState, useEffect } from "react";
import { Copy, Plus, Trash2, Play, Loader2, X } from "lucide-react";
import { useToast } from "./toast";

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
    { value: "polite_positive", label: "Positive Politeness", parent: "Polite" },
    { value: "polite_negative", label: "Negative Politeness", parent: "Polite" },
    { value: "polite_diplomatic", label: "Diplomatic Buffering", parent: "Polite" },
    { value: "flirty_banter", label: "Playful Banter", parent: "Flirty" },
    { value: "cool_casual", label: "Effortlessly Casual", parent: "Cool" },
    { value: "romantic_vulnerable", label: "Deep Vulnerability", parent: "Romantic" },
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
        })
      );

      // 2. Call API to increment use count
      await fetch("/api/templates", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: temp.id, incrementUseCount: true }),
      });

      // Optimistically update count
      setTemplates((prev) =>
        prev.map((t) => (t.id === temp.id ? { ...t, use_count: t.use_count + 1 } : t))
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

  const handleCreate = async (e: React.FormEvent) => {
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
    return tone
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-zinc-400">
        <Loader2 className="w-6 h-6 animate-spin text-zinc-450 mb-2" />
        <span className="text-xs">Loading templates...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-between min-h-0 bg-[#f9f9f8]">
      {/* Scrollable Templates List / Form */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {isCreating ? (
          /* Inline Creation Form */
          <form onSubmit={handleCreate} className="bg-white border border-zinc-200/90 shadow-sm rounded-xl p-4 space-y-3 animate-scale-up">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-2 mb-1">
              <span className="text-xs font-bold text-zinc-800 flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" />
                Create Template
              </span>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="p-1 hover:bg-zinc-100 rounded text-zinc-450 hover:text-zinc-650 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Icon & Name */}
            <div className="flex gap-2.5">
              <div className="relative w-10 shrink-0">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Icon</label>
                <select
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  className="w-full h-8 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-lg text-center text-sm cursor-pointer focus:outline-none"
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
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Follow-Up Draft"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-8 px-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-850 focus:outline-none focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>
            </div>

            {/* Tone Selector */}
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Tone Setting</label>
              <select
                value={toneSetting}
                onChange={(e) => handleToneChange(e.target.value)}
                className="w-full h-8 px-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-700 cursor-pointer focus:outline-none"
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
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block mb-1">Draft Text</label>
              <textarea
                required
                placeholder="Paste the raw text you want as template prompt..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full min-h-[70px] p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-800 placeholder-zinc-450 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 resize-none leading-relaxed"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-8 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-1 shadow-xs cursor-pointer disabled:opacity-50 transition-colors"
            >
              {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save Template"}
            </button>
          </form>
        ) : templates.length === 0 ? (
          /* Empty List View */
          <div className="h-full flex flex-col items-center justify-center py-12 text-center select-none">
            <div className="p-3 bg-zinc-50 border border-zinc-150/40 rounded-2xl mb-4 text-zinc-350">
              <Copy className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-zinc-800 mb-1">No templates saved</h3>
            <p className="text-[11px] text-zinc-450 max-w-[200px] leading-relaxed mb-4">
              Save reusable drafts and presets as templates for one-click loading.
            </p>
            <button
              onClick={() => setIsCreating(true)}
              className="px-4 py-1.5 bg-white border border-zinc-200 hover:border-zinc-300 text-zinc-750 text-xs font-semibold rounded-xl shadow-2xs flex items-center gap-1 cursor-pointer transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Template
            </button>
          </div>
        ) : (
          /* List of Templates */
          <div className="space-y-2.5">
            {templates.map((temp) => (
              <div
                key={temp.id}
                onClick={() => handleUse(temp)}
                className="group/temp bg-white border border-zinc-200/60 hover:border-indigo-400/50 hover:bg-indigo-50/10 rounded-xl p-3 shadow-3xs cursor-pointer transition-all duration-300 flex items-start justify-between gap-3"
              >
                <div className="flex gap-2.5 min-w-0">
                  {/* Icon */}
                  <span className="text-lg bg-zinc-50 border border-zinc-150/40 rounded-lg w-8.5 h-8.5 flex items-center justify-center shrink-0">
                    {temp.icon}
                  </span>
                  {/* Details */}
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span className="text-xs font-bold text-zinc-800 truncate">
                      {temp.name}
                    </span>
                    <span className="text-[9px] font-bold text-indigo-750 uppercase tracking-wide">
                      {formatToneLabel(temp.tone_setting)}
                    </span>
                    <span className="text-[9px] text-zinc-400 font-mono">
                      Used {temp.use_count} times
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 opacity-0 group-hover/temp:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUse(temp);
                    }}
                    className="p-1 hover:bg-indigo-50 hover:text-indigo-600 rounded text-zinc-400 transition-colors"
                    title="Load Template"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                  <button
                    onClick={(e) => handleDelete(temp.id, e)}
                    className="p-1 hover:bg-red-50 hover:text-red-500 rounded text-zinc-400 transition-colors"
                    title="Delete Template"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Create CTA Button at Bottom */}
      {!isCreating && templates.length > 0 && (
        <div className="p-4 border-t border-zinc-200/60 bg-white/40">
          <button
            onClick={() => setIsCreating(true)}
            className="w-full py-2 bg-white border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 text-zinc-700 rounded-xl text-xs font-semibold shadow-2xs flex items-center justify-center gap-1 cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4 text-zinc-500" />
            Create Template
          </button>
        </div>
      )}
    </div>
  );
}
