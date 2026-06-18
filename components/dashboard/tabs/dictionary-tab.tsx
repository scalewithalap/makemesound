"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  BookA,
  Search,
  Star,
  Plus,
  Trash2,
  Edit3,
  Loader2,
  X,
} from "lucide-react";
import { useToast } from "../../ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";

interface DictionaryEntry {
  id: string;
  word: string;
  category: "name" | "brand" | "technical" | "slang" | "general";
  preservation_note: string | null;
  correct_spelling: string | null;
  alternatives: string[] | null;
  is_starred: boolean;
  created_at: string;
}

const CATEGORY_COLORS = {
  name: "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300 border-violet-700/20",
  brand:
    "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-700/20",
  technical:
    "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border-blue-700/20",
  slang:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-700/20",
  general:
    "bg-slate-100 text-slate-700 dark:bg-slate-950/40 dark:text-slate-300 border-slate-700/20",
};

const CATEGORIES = [
  { value: "general", label: "General" },
  { value: "name", label: "Name" },
  { value: "brand", label: "Brand" },
  { value: "technical", label: "Technical" },
  { value: "slang", label: "Slang" },
] as const;

export default function DictionaryTab() {
  const { showToast } = useToast();
  const [entries, setEntries] = useState<DictionaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DictionaryEntry | null>(
    null,
  );

  // Form State
  const [word, setWord] = useState("");
  const [category, setCategory] =
    useState<DictionaryEntry["category"]>("general");
  const [preservationNote, setPreservationNote] = useState("");
  const [correctSpelling, setCorrectSpelling] = useState("");
  const [alternativesText, setAlternativesText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] =
    useState<string>("all");
  const [sortBy, setSortBy] = useState<"starred" | "newest" | "alpha">(
    "starred",
  );

  // User limits details
  const [userTier, setUserTier] = useState<TierName>("free");
  const [usedCount, setUsedCount] = useState(0);

  // Load entries
  const loadEntries = useCallback(async () => {
    try {
      const res = await fetch("/api/dictionary");
      if (!res.ok) throw new Error("Failed to load dictionary entries");
      const data = await res.json();
      setEntries(data);
      setUsedCount(data.length);
    } catch (err) {
      console.error(err);
      showToast("Failed to load dictionary entries.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // Fetch profiles for tier limit indicator
  useEffect(() => {
    loadEntries();

    // Listen for refresh events
    const handleRefresh = () => {
      loadEntries();
    };
    window.addEventListener("refresh-dictionary", handleRefresh);
    return () => {
      window.removeEventListener("refresh-dictionary", handleRefresh);
    };
  }, [loadEntries]);

  // Try to deduce user's tier from database profile or metadata
  // We can fetch from database by doing a quick fetch to templates or conversations to check tier if available
  useEffect(() => {
    async function fetchUserTier() {
      try {
        const profileRes = await fetch("/api/dictionary");
        // We can check if there's any settings or profiles. Let's look up how layouts fetch user tier.
        // In `app/dashboard/layout.tsx`, it fetches the profile. Let's fetch it if there's an API, or we can just expose it in `/api/dictionary` as a header or a wrapper if needed.
        // Actually, let's modify `/api/dictionary` route to include headers: `x-user-tier` and `x-max-entries`!
        // That is super clean and does not break the json array body structure!
        if (profileRes.ok) {
          const tierHeader = profileRes.headers.get("x-user-tier");
          if (tierHeader) {
            setUserTier(tierHeader as TierName);
          }
        }
      } catch (err) {
        console.error("Failed to deduce user tier:", err);
      }
    }
    fetchUserTier();
  }, []);

  const limit = TIER_LIMITS[userTier].maxDictionaryEntries;

  const handleOpenForm = (entry: DictionaryEntry | null = null) => {
    if (entry) {
      setEditingEntry(entry);
      setWord(entry.word);
      setCategory(entry.category);
      setPreservationNote(entry.preservation_note || "");
      setCorrectSpelling(entry.correct_spelling || "");
      setAlternativesText(
        entry.alternatives ? entry.alternatives.join(", ") : "",
      );
    } else {
      // Check limits before opening form for creating new words
      if (limit !== Infinity && usedCount >= limit) {
        // Dispatch upgrade event
        window.dispatchEvent(
          new CustomEvent("open-upgrade-modal", {
            detail: {
              error: "daily_limit", // use default styling in modal
              limit,
              used: usedCount,
              tier: userTier,
              message: `You've used all ${limit} dictionary words on the ${TIER_LIMITS[userTier].label} tier. Upgrade your plan to add more.`,
            },
          }),
        );
        showToast(
          `Dictionary limit reached (${usedCount}/${limit}). Upgrade to add more!`,
          "warning",
        );
        return;
      }

      setEditingEntry(null);
      setWord("");
      setCategory("general");
      setPreservationNote("");
      setCorrectSpelling("");
      setAlternativesText("");
    }
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingEntry(null);
    setWord("");
    setCategory("general");
    setPreservationNote("");
    setCorrectSpelling("");
    setAlternativesText("");
  };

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
      const isEdit = !!editingEntry;
      const url = "/api/dictionary";
      const method = isEdit ? "PUT" : "POST";
      const payload = {
        id: editingEntry?.id,
        word: word.trim(),
        category,
        preservation_note: preservationNote.trim() || null,
        correct_spelling: correctSpelling.trim() || null,
        alternatives,
      };

      const res = await fetch(url, {
        method,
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

      const savedEntry = await res.json();

      if (isEdit) {
        setEntries((prev) =>
          prev.map((t) => (t.id === savedEntry.id ? savedEntry : t)),
        );
        showToast("Word updated successfully!", "success");
      } else {
        setEntries((prev) => [savedEntry, ...prev]);
        setUsedCount((c) => c + 1);
        showToast("Word added to dictionary!", "success");
      }

      // Sync counts
      window.dispatchEvent(new CustomEvent("refresh-dictionary-count"));

      handleCloseForm();
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : String(err);
      showToast(errorMessage || "Failed to save entry.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (
      !confirm(
        "Are you sure you want to delete this word from your dictionary?",
      )
    )
      return;

    try {
      const res = await fetch("/api/dictionary", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) throw new Error("Failed to delete entry");

      setEntries((prev) => prev.filter((t) => t.id !== id));
      setUsedCount((c) => Math.max(0, c - 1));
      showToast("Word removed from dictionary.", "info");

      // Sync counts
      window.dispatchEvent(new CustomEvent("refresh-dictionary-count"));
    } catch (err) {
      console.error(err);
      showToast("Failed to delete entry.", "error");
    }
  };

  const handleToggleStar = async (
    entry: DictionaryEntry,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation();
    const newStarred = !entry.is_starred;

    // Optimistic UI update
    setEntries((prev) =>
      prev.map((t) =>
        t.id === entry.id ? { ...t, is_starred: newStarred } : t,
      ),
    );

    try {
      const res = await fetch("/api/dictionary", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: entry.id, is_starred: newStarred }),
      });

      if (!res.ok) throw new Error("Failed to toggle star status");

      const updated = await res.json();
      setEntries((prev) => prev.map((t) => (t.id === entry.id ? updated : t)));
    } catch (err) {
      console.error(err);
      showToast("Failed to update status.", "error");
      // Revert optimistic update
      setEntries((prev) =>
        prev.map((t) =>
          t.id === entry.id ? { ...t, is_starred: !newStarred } : t,
        ),
      );
    }
  };

  // Quick Add Event Listener
  useEffect(() => {
    const handleQuickAdd = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.word) {
        const selectedWord = customEvent.detail.word;
        // Check limit
        if (limit !== Infinity && usedCount >= limit) {
          window.dispatchEvent(
            new CustomEvent("open-upgrade-modal", {
              detail: {
                error: "daily_limit",
                limit,
                used: usedCount,
                tier: userTier,
                message: `You've used all ${limit} dictionary words on the ${TIER_LIMITS[userTier].label} tier. Upgrade your plan to add more.`,
              },
            }),
          );
          showToast(
            `Limit reached. Upgrade to add "${selectedWord}"`,
            "warning",
          );
          return;
        }

        // Pre-fill form and open it
        setEditingEntry(null);
        setWord(selectedWord);
        setCategory("general");
        setPreservationNote("");
        setCorrectSpelling("");
        setAlternativesText("");
        setIsFormOpen(true);
      }
    };

    window.addEventListener("quick-add-dictionary", handleQuickAdd);
    return () => {
      window.removeEventListener("quick-add-dictionary", handleQuickAdd);
    };
  }, [usedCount, limit, userTier, showToast]);

  // Filter and Sort entries
  const filteredEntries = entries
    .filter((entry) => {
      const matchesSearch =
        entry.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (entry.preservation_note &&
          entry.preservation_note
            .toLowerCase()
            .includes(searchQuery.toLowerCase())) ||
        (entry.correct_spelling &&
          entry.correct_spelling
            .toLowerCase()
            .includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategoryFilter === "all" ||
        entry.category === selectedCategoryFilter;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "starred") {
        if (a.is_starred && !b.is_starred) return -1;
        if (!a.is_starred && b.is_starred) return 1;
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      } else if (sortBy === "newest") {
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      } else {
        return a.word.localeCompare(b.word);
      }
    });

  const triggerUpgrade = () => {
    window.dispatchEvent(
      new CustomEvent("open-upgrade-modal", {
        detail: {
          error: "daily_limit",
          limit,
          used: usedCount,
          tier: userTier,
          message: `Unlock unlimited dictionary capacity. Teach the AI all your names, brand terminology, and phrases!`,
        },
      }),
    );
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-muted-foreground bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-foreground mb-2" />
        <span className="text-xs font-bold uppercase tracking-wider">
          Loading dictionary...
        </span>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-between min-h-0 bg-background select-none">
      {/* Scrollable Dictionary Content */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {isFormOpen ? (
          /* Inline Creation / Edit Form */
          <div className="max-w-lg mx-auto w-full">
            <form
              onSubmit={handleSubmit}
              className="bg-card border-2 border-border shadow-neo rounded-xl p-4 space-y-3.5 animate-scale-up"
            >
              <div className="flex items-center justify-between border-b-2 border-border/10 pb-2 mb-1">
                <span className="text-xs font-black text-foreground flex items-center gap-1.5 uppercase tracking-wider">
                  <BookA className="w-3.5 h-3.5" />
                  {editingEntry ? "Edit Word" : "Add Word to AI"}
                </span>
                <Button
                  type="button"
                  onClick={handleCloseForm}
                  variant="ghost"
                  size="icon-xs"
                  className="text-muted-foreground hover:text-foreground shrink-0 rounded-md"
                >
                  <X className="w-3.5 h-3.5" />
                </Button>
              </div>

              {/* Word & Category */}
              <div className="flex gap-2.5">
                <div className="flex-1">
                  <label className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-1">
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
                <div className="relative w-28 shrink-0">
                  <label className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as DictionaryEntry["category"])
                    }
                    className="w-full h-10 px-2.5 bg-card hover:bg-muted text-foreground border-2 border-border font-bold text-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring rounded-lg"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Preservation Note */}
              <div>
                <label className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-1">
                  Preservation Note / Instructions
                </label>
                <Textarea
                  placeholder="Instructions (e.g., 'Do not translate, keep as brand name')"
                  value={preservationNote}
                  onChange={(e) => setPreservationNote(e.target.value)}
                  className="w-full min-h-[50px] resize-none text-xs"
                />
              </div>

              {/* Spelling Correction */}
              <div>
                <label className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-1">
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
                <label className="text-[9px] font-black text-muted-foreground uppercase tracking-wider block mb-1">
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

              {/* Submit */}
              <Button
                type="submit"
                disabled={submitting}
                className="w-full font-bold text-xs"
              >
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  "Save Entry"
                )}
              </Button>
            </form>
          </div>
        ) : (
          /* Main Tab View */
          <>
            {/* Search & Sort Row */}
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search dictionary..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 h-9 text-xs"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "starred" | "newest" | "alpha")
                }
                className="h-9 px-2 bg-card border-2 border-border rounded-lg text-[10px] font-black uppercase tracking-wider text-foreground cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="starred">Starred</option>
                <option value="newest">Newest</option>
                <option value="alpha">A-Z</option>
              </select>
            </div>

            {/* Category Filter Chips */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setSelectedCategoryFilter("all")}
                className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md border-2 transition-all cursor-pointer ${
                  selectedCategoryFilter === "all"
                    ? "bg-foreground text-background border-foreground"
                    : "bg-card hover:bg-muted text-muted-foreground border-border"
                }`}
              >
                All
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setSelectedCategoryFilter(cat.value)}
                  className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md border-2 transition-all cursor-pointer ${
                    selectedCategoryFilter === cat.value
                      ? "bg-foreground text-background border-foreground"
                      : "bg-card hover:bg-muted text-muted-foreground border-border"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Word List */}
            {filteredEntries.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="p-3 bg-card border-2 border-border rounded-xl mb-4 text-muted-foreground shadow-neo w-fit">
                  <BookA className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-black text-foreground mb-1">
                  {searchQuery || selectedCategoryFilter !== "all"
                    ? "No matches found"
                    : "Teach AI your vocabulary"}
                </h3>
                <p className="text-[10px] text-muted-foreground max-w-[200px] leading-relaxed mb-4 font-semibold">
                  {searchQuery || selectedCategoryFilter !== "all"
                    ? "Try adjusting your search query or category filter."
                    : "Add names, acronyms, brand terms, or slang to preserve them in tone transformations."}
                </p>
                {!searchQuery && selectedCategoryFilter === "all" && (
                  <Button
                    onClick={() => handleOpenForm(null)}
                    variant="outline"
                    size="sm"
                    className="font-bold flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Word
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="group/entry bg-card border-2 border-border rounded-xl p-3 shadow-neo hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0px_0px_var(--border)] transition-all flex flex-col gap-2"
                  >
                    {/* Header: Word & Category Badges, Star */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-bold text-foreground truncate max-w-[140px]">
                          {entry.word}
                        </span>
                        <span
                          className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border ${
                            CATEGORY_COLORS[entry.category]
                          }`}
                        >
                          {entry.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={(e) => handleToggleStar(entry, e)}
                          className="p-1 rounded-md text-muted-foreground hover:text-amber-500 transition-colors cursor-pointer hover:scale-110 active:scale-95 duration-200"
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              entry.is_starred
                                ? "fill-amber-400 text-amber-400"
                                : ""
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Preservation Note */}
                    {entry.preservation_note && (
                      <p className="text-[11px] text-muted-foreground leading-relaxed font-semibold">
                        💡 {entry.preservation_note}
                      </p>
                    )}

                    {/* Meta Section: Spell & Alts */}
                    {(entry.correct_spelling ||
                      (entry.alternatives &&
                        entry.alternatives.length > 0)) && (
                      <div className="text-[9px] font-bold text-foreground/80 space-y-0.5 bg-muted/50 border border-border/10 rounded-md p-1.5">
                        {entry.correct_spelling && (
                          <div className="flex items-center gap-1 font-semibold">
                            <span className="text-muted-foreground uppercase text-[8px] font-black">
                              Spell As:
                            </span>
                            <span className="font-mono">
                              {entry.correct_spelling}
                            </span>
                          </div>
                        )}
                        {entry.alternatives &&
                          entry.alternatives.length > 0 && (
                            <div className="flex items-center gap-1 font-semibold">
                              <span className="text-muted-foreground uppercase text-[8px] font-black">
                                Synonyms:
                              </span>
                              <span className="font-mono">
                                {entry.alternatives.join(", ")}
                              </span>
                            </div>
                          )}
                      </div>
                    )}

                    {/* Actions panel */}
                    <div className="flex items-center justify-end gap-1.5 border-t border-border/10 pt-2 opacity-0 group-hover/entry:opacity-100 transition-opacity">
                      <Button
                        onClick={() => handleOpenForm(entry)}
                        variant="ghost"
                        size="icon-xs"
                        className="p-1 text-muted-foreground hover:text-foreground rounded"
                        title="Edit Entry"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        onClick={(e) => handleDelete(entry.id, e)}
                        variant="ghost"
                        size="icon-xs"
                        className="p-1 text-muted-foreground hover:text-destructive rounded"
                        title="Delete Entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer limit indicator & Create CTA */}
      {!isFormOpen && (
        <div className="p-4 border-t-2 border-border bg-card flex flex-col gap-3">
          {/* Progress limit bar */}
          {limit !== Infinity && (
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                <span>Usage Limit</span>
                <span className="font-mono">
                  {usedCount} / {limit} Words
                </span>
              </div>
              <div className="w-full bg-muted border border-border h-2.5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    usedCount >= limit
                      ? "bg-rose-500"
                      : usedCount >= limit * 0.8
                        ? "bg-amber-500"
                        : "bg-primary"
                  }`}
                  style={{
                    width: `${Math.min(100, (usedCount / limit) * 100)}%`,
                  }}
                />
              </div>
              {userTier !== "gold" && (
                <div className="flex justify-between items-center pt-0.5">
                  <span className="text-[9px] text-muted-foreground font-semibold">
                    Tier: {TIER_LIMITS[userTier].label} Plan
                  </span>
                  <button
                    onClick={triggerUpgrade}
                    className="text-[9px] font-black text-primary hover:underline uppercase tracking-wide cursor-pointer"
                  >
                    Upgrade Plan &rarr;
                  </button>
                </div>
              )}
            </div>
          )}

          {limit === Infinity && (
            <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              <span>Unlimited Dictionary</span>
              <span className="font-mono text-primary font-black uppercase">
                {TIER_LIMITS[userTier].label} Tier
              </span>
            </div>
          )}

          {/* Create Button */}
          <Button
            onClick={() => handleOpenForm(null)}
            variant="outline"
            className="w-full font-bold text-xs"
          >
            <Plus className="w-4 h-4" />
            Add Word to AI
          </Button>
        </div>
      )}
    </div>
  );
}
