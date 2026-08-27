"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Star,
  Plus,
  Trash2,
  Edit3,
  Loader2,
  X,
  ChevronDown,
  BookOpen,
  BookA,
  Tag,
  User,
  Briefcase,
  Cpu,
  Flame,
  Type,
  SpellCheck,
  Layers,
} from "lucide-react";
import { useToast } from "../../ui/toast";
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
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";
import { cn } from "@/lib/utils";
import {
  getDictionaryCache,
  setDictionaryCache,
  invalidateDictionaryCache,
} from "@/lib/cache/dictionary";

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
  name: "bg-violet-100/80 text-violet-700 dark:bg-violet-950/30 dark:text-violet-300 border-violet-500/20",
  brand:
    "bg-warning/10 text-warning dark:bg-warning/20 dark:text-warning border-warning/20",
  technical:
    "bg-blue-100/80 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300 border-blue-500/20",
  slang:
    "bg-success/10 text-success dark:bg-success/20 dark:text-success border-success/20",
  general:
    "bg-slate-100/80 text-slate-700 dark:bg-slate-950/30 dark:text-slate-300 border-slate-500/20",
};

const CATEGORIES = [
  { value: "general", label: "General" },
  { value: "name", label: "Name" },
  { value: "brand", label: "Brand" },
  { value: "technical", label: "Technical" },
  { value: "slang", label: "Slang" },
] as const;

const DELAY_CLASSES = [
  "delay-75",
  "delay-100",
  "delay-150",
  "delay-200",
  "delay-300",
  "delay-400",
  "delay-500",
  "delay-600",
];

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
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] =
    useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "starred" | "newest" | "oldest" | "alpha" | "alphaDesc"
  >("starred");
  const [isSortOpen, setIsSortOpen] = useState(false);

  // User limits details
  const [userTier, setUserTier] = useState<TierName>("free");
  const [usedCount, setUsedCount] = useState(0);

  // Load entries — cache-first, network on miss or force
  const loadEntries = useCallback(
    async (force = false) => {
      if (!force) {
        const cached = getDictionaryCache();
        if (cached !== null) {
          setEntries(cached);
          setUsedCount(cached.length);
          setLoading(false);
          return;
        }
      }

      try {
        const res = await fetch("/api/dictionary");
        if (!res.ok) throw new Error("Failed to load dictionary entries");
        const data = await res.json();
        setEntries(data);
        setUsedCount(data.length);
        setDictionaryCache(data);

        // extract tier from same response — kills the duplicate fetch
        const tierHeader = res.headers.get("x-user-tier");
        if (tierHeader) {
          setUserTier(tierHeader as TierName);
        }
      } catch (err) {
        console.error(err);
        showToast("Failed to load dictionary entries.", "error");
      } finally {
        setLoading(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    loadEntries();

    const handleRefresh = () => {
      loadEntries(true);
    };
    window.addEventListener("refresh-dictionary", handleRefresh);
    return () => {
      window.removeEventListener("refresh-dictionary", handleRefresh);
    };
  }, [loadEntries]);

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
      setShowAdvanced(
        Boolean(
          entry.correct_spelling ||
          (entry.alternatives && entry.alternatives.length > 0),
        ),
      );
    } else {
      // Check limits before opening form for creating new words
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
      setShowAdvanced(false);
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
    setShowAdvanced(false);
  };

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
        showToast("Entry updated successfully.", "success");
      } else {
        setEntries((prev) => [savedEntry, ...prev]);
        setUsedCount((c) => c + 1);
        showToast("Entry added to dictionary.", "success");
      }

      invalidateDictionaryCache();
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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (
      !confirm(
        "Are you sure you want to delete this entry from your dictionary?",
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
      invalidateDictionaryCache();
      showToast("Entry removed from dictionary.", "info");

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

      if (!res.ok) throw new Error("Failed to toggle star status.");

      invalidateDictionaryCache();
      const updated = await res.json();
      setEntries((prev) => prev.map((t) => (t.id === entry.id ? updated : t)));
    } catch (err) {
      console.error(err);
      showToast("Failed to update status.", "error");
      setEntries((prev) =>
        prev.map((t) =>
          t.id === entry.id ? { ...t, is_starred: !newStarred } : t,
        ),
      );
    }
  };

  useEffect(() => {
    const handleQuickAdd = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.word) {
        const selectedWord = customEvent.detail.word;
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
      } else if (sortBy === "oldest") {
        return (
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      } else if (sortBy === "alpha") {
        return a.word.localeCompare(b.word);
      } else {
        return b.word.localeCompare(a.word);
      }
    });

  if (loading) {
    return (
      <div className="flex-1 flex flex-col justify-between min-h-0 bg-background overflow-hidden">
        <div className="flex-1 overflow-hidden px-4 py-3 space-y-4">
          <div className="flex gap-2 items-center">
            <div className="flex-1 h-10 rounded-xl bg-card/60 dark:bg-card/30 border border-border/40 animate-pulse" />
            <div className="w-28 h-10 rounded-xl bg-card/60 dark:bg-card/30 border border-border/40 animate-pulse" />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-8 w-20 rounded-full bg-card/60 dark:bg-card/30 border border-border/40 animate-pulse shrink-0"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-card/90 dark:bg-card/65 border border-border/30 rounded-2xl p-4.5 flex flex-col gap-3 animate-pulse"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="h-4.5 w-24 bg-muted/60 dark:bg-muted/30 rounded" />
                    <div className="h-4 w-12 bg-muted/60 dark:bg-muted/30 rounded-full" />
                  </div>
                  <div className="h-4.5 w-4.5 bg-muted/60 dark:bg-muted/30 rounded" />
                </div>
                <div className="h-3.5 w-5/6 bg-muted/60 dark:bg-muted/30 rounded" />
                <div className="h-10 w-full bg-muted/30 dark:bg-muted/10 rounded-xl" />
              </div>
            ))}
          </div>
        </div>
        <div className="p-4 border-t border-border/40 bg-card/80 backdrop-blur-md h-24 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-between min-h-0 bg-background select-none">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        <>
          {/* Search & Sort Row */}
          <div className="flex gap-2.5 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search dictionary..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 text-sm bg-card/50 dark:bg-card/30 border-border/85 dark:border-border/50 rounded-xl focus-visible:ring-1"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsSortOpen(!isSortOpen)}
                className={cn(
                  "h-10 px-4 bg-card/50 dark:bg-card/30 backdrop-blur-sm border border-border/85 dark:border-border/50 rounded-xl text-sm font-semibold tracking-wide text-foreground hover:bg-card/85 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-ring select-none",
                  isSortOpen && "relative z-40",
                )}
              >
                <span>
                  {sortBy === "starred"
                    ? "Starred"
                    : sortBy === "newest"
                      ? "Newest"
                      : sortBy === "oldest"
                        ? "Oldest"
                        : sortBy === "alpha"
                          ? "A-Z"
                          : "Z-A"}
                </span>
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 text-muted-foreground transition-transform duration-200",
                    isSortOpen && "rotate-180",
                  )}
                />
              </button>

              {isSortOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setIsSortOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-42 bg-card/95 dark:bg-card/90 backdrop-blur-md border border-border/85 dark:border-border/50 rounded-xl shadow-xl z-40 py-1.5 animate-scale-up">
                    <div className="text-xs text-muted-foreground/80 font-medium px-3.5 pt-1 pb-0.5">
                      Sort By
                    </div>
                    {[
                      { value: "starred", label: "Starred First" },
                      { value: "newest", label: "Newest First" },
                      { value: "oldest", label: "Oldest First" },
                      { value: "alpha", label: "Alphabetical (A-Z)" },
                      { value: "alphaDesc", label: "Alphabetical (Z-A)" },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setSortBy(
                            opt.value as
                              | "starred"
                              | "newest"
                              | "oldest"
                              | "alpha"
                              | "alphaDesc",
                          );
                          setIsSortOpen(false);
                        }}
                        className={cn(
                          "w-full cursor-pointer text-left px-4 py-2 text-sm font-medium hover:font-semibold tracking-wide transition-colors hover:text-primary hover:scale-105",
                          sortBy === opt.value
                            ? "text-primary font-semibold"
                            : "text-foreground",
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Add Word Button with Inline Usage Count */}
            <Button
              onClick={() => handleOpenForm(null)}
              variant="outline"
              className="h-10 px-3.5 cursor-pointer font-semibold text-sm rounded-xl shrink-0 gap-2 hover:scale-105 active:scale-95 transition-all shadow-sm flex items-center"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline cursor-pointer">
                Add Word or Phrase
              </span>
              <span className="text-xs bg-muted/80 dark:bg-muted/20 px-2 py-0.75 rounded-md text-warning border border-border/85 dark:border-border/50">
                {limit !== Infinity ? `${usedCount}/${limit}` : usedCount}
              </span>
            </Button>
          </div>

          {/* Category Filter Chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-2 p-1 scrollbar-sleek">
            <button
              onClick={() => setSelectedCategoryFilter("all")}
              className={`px-3 py-1 text-sm font-semibold tracking-wide rounded-full border transition-all cursor-pointer ${
                selectedCategoryFilter === "all"
                  ? "bg-primary text-primary-foreground border-transparent scale-105"
                  : "bg-card/50 dark:bg-card/30 backdrop-blur-sm text-muted-foreground border-border/85 dark:border-border/50 hover:text-foreground hover:bg-card/85"
              }`}
            >
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategoryFilter(cat.value)}
                className={`px-3 py-1 text-sm font-semibold tracking-wide rounded-full border transition-all cursor-pointer ${
                  selectedCategoryFilter === cat.value
                    ? "bg-primary text-primary-foreground border-transparent scale-105"
                    : "bg-card/50 dark:bg-card/30 backdrop-blur-sm text-muted-foreground border-border/85 dark:border-border/50 hover:text-foreground hover:bg-card/85"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Word List */}
          {filteredEntries.length === 0 ? (
            <div className="py-12 px-6 flex flex-col items-center justify-center text-center bg-card/50 dark:bg-card/30 backdrop-blur-sm border border-border/85 dark:border-border/50 rounded-2xl shadow-sm animate-fade-in-up delay-75 w-full">
              <div className="p-4 bg-card/95 dark:bg-card/80 border border-border/85 dark:border-border/50 rounded-full mb-3 text-primary shadow-md shadow-primary/5">
                <BookOpen className="w-10 h-10" />
              </div>
              <h3
                className={`text-2xl font-semibold text-foreground ${
                  searchQuery || selectedCategoryFilter !== "all"
                    ? "mb-0"
                    : "mb-1.5"
                }`}
              >
                {searchQuery || selectedCategoryFilter !== "all"
                  ? "No matches found!"
                  : "Teach Sammie how you speak."}
              </h3>
              <p className="text-md text-muted-foreground max-w-md leading-tight mb-4 font-semibold">
                {searchQuery || selectedCategoryFilter !== "all"
                  ? "Try adjusting your search query or category filter."
                  : "Add names, acronyms, brand terms, or slang to preserve them in tone transformations."}
              </p>
              {!searchQuery && selectedCategoryFilter === "all" && (
                <Button
                  onClick={() => handleOpenForm(null)}
                  variant="outline"
                  size="sm"
                  className="font-semibold cursor-pointer flex items-center gap-1.5 shrink-0 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-sm text-sm px-4 h-9"
                >
                  <Plus className="w-4 h-4" />
                  Add to Dictionary
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredEntries.map((entry, index) => {
                const delayClass = DELAY_CLASSES[index % DELAY_CLASSES.length];
                return (
                  <div
                    key={entry.id}
                    className={`group/entry bg-card/90 dark:bg-card/65 backdrop-blur-md border border-border/40 rounded-2xl p-4 shadow-lg hover:shadow-xl hover:border-border/60 transition-all duration-300 flex flex-col gap-3 animate-fade-in-up ${delayClass}`}
                  >
                    {/* Header: Word & Category Badges, Action Buttons */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[15px] font-semibold text-foreground truncate max-w-40">
                          {entry.word}
                        </span>
                        <span
                          className={`text-[10px] font-semibold tracking-wide capitalize px-2.5 py-0.5 rounded-full border ${
                            CATEGORY_COLORS[entry.category]
                          }`}
                        >
                          {entry.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          onClick={() => handleOpenForm(entry)}
                          className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
                          title="Edit Entry"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(entry.id, e)}
                          className="p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="Delete Entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleToggleStar(entry, e)}
                          className="p-1 rounded-md text-muted-foreground hover:text-warning transition-colors cursor-pointer hover:scale-110 active:scale-95 duration-200"
                          title={entry.is_starred ? "Unstar" : "Star"}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              entry.is_starred
                                ? "fill-warning text-warning"
                                : ""
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Preservation Note */}
                    {entry.preservation_note && (
                      <p className="text-[13px] text-muted-foreground leading-relaxed font-medium">
                        <span className="mr-1">💡</span>
                        {entry.preservation_note}
                      </p>
                    )}

                    {/* Meta Section: Semantic Micro-Pills for Spell & Synonyms */}
                    {(entry.correct_spelling ||
                      (entry.alternatives &&
                        entry.alternatives.length > 0)) && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {entry.correct_spelling && (
                          <div
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 shadow-2xs"
                            title="Spelling Correction"
                          >
                            <SpellCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-600/70 dark:text-emerald-400/70">
                              Spell:
                            </span>
                            <span className="truncate max-w-36">
                              {entry.correct_spelling}
                            </span>
                          </div>
                        )}

                        {entry.alternatives &&
                          entry.alternatives.map((alt, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium bg-muted/60 hover:bg-muted text-foreground/85 border border-border/60 transition-colors shadow-2xs"
                              title="Synonym / Alternative"
                            >
                              <Layers className="w-2.5 h-2.5 text-muted-foreground shrink-0" />
                              <span className="truncate max-w-32">{alt}</span>
                            </span>
                          ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      </div>

      {/* Add / Edit Dictionary Modal */}
      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => !open && handleCloseForm()}
      >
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
                  {editingEntry ? "Edit Dictionary Entry" : "Add to Dictionary"}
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
                <span className="px-1.5 py-0.75 rounded bg-muted border border-border text-[10px] font-mono font-bold">
                  ⌘/Ctrl + ↵
                </span>
                <span>to save the changes.</span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseForm}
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
                  ) : editingEntry ? (
                    "Save Changes"
                  ) : (
                    "Add to Dictionary"
                  )}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
