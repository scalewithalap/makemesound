"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Copy,
  Trash2,
  RotateCcw,
  Check,
  Search,
  X,
  ChevronDown,
  CircleAlert,
} from "lucide-react";
import { useToast } from "../../ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TONE_PRESETS } from "@/lib/config/tones";
import { cn } from "@/lib/utils";
import {
  getLibraryCache,
  setLibraryCache,
  invalidateLibraryCache,
} from "@/lib/cache/library";

interface LibraryEntry {
  id: string;
  raw_input: string;
  generated_text: string;
  parent_tone: string;
  sub_tone: string;
  created_at: string;
}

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

export default function LibraryTab() {
  const { showToast } = useToast();
  const [entries, setEntries] = useState<LibraryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedInputId, setCopiedInputId] = useState<string | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedToneGroup, setSelectedToneGroup] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");
  const [isSortOpen, setIsSortOpen] = useState(false);

  const loadLibrary = useCallback(
    async (force = false) => {
      if (!force) {
        const cached = getLibraryCache();
        if (cached !== null) {
          setEntries(cached);
          setLoading(false);
          return;
        }
      }

      try {
        const res = await fetch("/api/library");
        if (!res.ok) throw new Error("Failed to load library");
        const data = await res.json();
        setEntries(data);
        setLibraryCache(data);
      } catch (err) {
        console.error(err);
        showToast("Failed to load library.", "error");
      } finally {
        setLoading(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    loadLibrary();

    const handleRefresh = () => {
      loadLibrary(true);
    };

    window.addEventListener("refresh-library", handleRefresh);
    return () => {
      window.removeEventListener("refresh-library", handleRefresh);
    };
  }, [loadLibrary]);

  // Extract tone groups for filter pills
  const toneGroups = ["all", ...TONE_PRESETS.map((g) => g.group)];

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleCopyText = async (text: string, id: string, isInput = false) => {
    try {
      await navigator.clipboard.writeText(text);
      if (isInput) {
        setCopiedInputId(id);
        setTimeout(() => setCopiedInputId(null), 2000);
        showToast("Copied raw input!", "success", 1500);
      } else {
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
        showToast("Copied generated text!", "success", 1500);
      }
    } catch (err) {
      console.error("Failed to copy:", err);
      showToast("Failed to copy text.", "error");
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this library entry?")) return;

    try {
      const res = await fetch(`/api/library?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete entry");

      setEntries((prev) => prev.filter((item) => item.id !== id));
      invalidateLibraryCache();
      showToast("Entry removed from Library.", "info");
      window.dispatchEvent(new CustomEvent("refresh-library-status"));
    } catch (err) {
      console.error(err);
      showToast("Failed to delete entry.", "error");
    }
  };

  const handleReTransform = (entry: LibraryEntry, e: React.MouseEvent) => {
    e.stopPropagation();

    window.dispatchEvent(
      new CustomEvent("load-template", {
        detail: {
          inputText: entry.raw_input,
          toneSetting: entry.sub_tone,
          parentTone: entry.parent_tone,
        },
      }),
    );

    window.dispatchEvent(
      new CustomEvent("change-sidebar-tab", { detail: "transform" }),
    );
    showToast("Loaded into workspace! Ready to transform ✨", "success", 2000);
  };

  const getToneLabel = (subTone: string, parentTone: string) => {
    const group = TONE_PRESETS.find(
      (g) =>
        g.group.toLowerCase() === parentTone.toLowerCase() ||
        g.group === parentTone,
    );
    const option = group?.options.find(
      (opt) => opt.value === subTone.toLowerCase() || opt.value === subTone,
    );
    if (option) {
      return `${group?.group} · ${option.label}`;
    }
    const cleanSub = subTone
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    return `${parentTone} · ${cleanSub}`;
  };

  const formatTimestamp = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  // Filter and Sort entries
  const filteredEntries = entries
    .filter((entry) => {
      const matchesSearch =
        entry.raw_input.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.generated_text.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesToneGroup =
        selectedToneGroup === "all" ||
        entry.parent_tone.toLowerCase() === selectedToneGroup.toLowerCase();

      return matchesSearch && matchesToneGroup;
    })
    .sort((a, b) => {
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      if (sortBy === "newest") {
        return timeB - timeA;
      } else {
        return timeA - timeB;
      }
    });

  if (loading) {
    return (
      <div className="flex-1 flex flex-col justify-between min-h-0 bg-background overflow-hidden">
        <div className="flex-1 overflow-hidden px-4 py-3 space-y-4">
          {/* Skeleton filters */}
          <div className="flex gap-2 items-center">
            <div className="flex-1 h-10 rounded-xl bg-card/60 dark:bg-card/30 border border-border/40 animate-pulse" />
            <div className="w-24 h-10 rounded-xl bg-card/60 dark:bg-card/30 border border-border/40 animate-pulse" />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-8 w-20 rounded-full bg-card/60 dark:bg-card/30 border border-border/40 animate-pulse shrink-0"
              />
            ))}
          </div>
          {/* Skeleton cards */}
          <div className="space-y-4 w-full">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-card/90 dark:bg-card/65 border border-border/30 rounded-2xl p-4 flex flex-col gap-3 animate-pulse"
              >
                <div className="flex justify-between items-center border-b border-border/10 pb-2">
                  <div className="h-4.5 w-28 bg-muted/60 dark:bg-muted/30 rounded-full" />
                  <div className="h-4 w-16 bg-muted/60 dark:bg-muted/30 rounded" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-full bg-muted/60 dark:bg-muted/30 rounded" />
                  <div className="h-4 w-5/6 bg-muted/60 dark:bg-muted/30 rounded" />
                </div>
                <div className="flex justify-between items-center border-t border-border/10 pt-3 mt-1">
                  <div className="h-8 w-24 bg-muted/60 dark:bg-muted/30 rounded-lg" />
                  <div className="flex gap-1.5">
                    <div className="h-8 w-8 bg-muted/60 dark:bg-muted/30 rounded-lg" />
                    <div className="h-8 w-8 bg-muted/60 dark:bg-muted/30 rounded-lg" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-between min-h-0 bg-background select-none">
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {/* Search & Sort Row */}
        <div className="flex gap-2.5 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search library..."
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
              <span>{sortBy === "newest" ? "Newest" : "Oldest"}</span>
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
                    { value: "newest", label: "Newest First" },
                    { value: "oldest", label: "Oldest Oldest" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setSortBy(opt.value as "newest" | "oldest");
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
        </div>

        {/* Tone Filter Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-2 p-1 scrollbar-sleek">
          {toneGroups.map((group) => (
            <button
              key={group}
              onClick={() => setSelectedToneGroup(group)}
              className={`px-3 py-1 text-sm font-semibold tracking-wide rounded-full border transition-all cursor-pointer capitalize shrink-0 ${
                selectedToneGroup.toLowerCase() === group.toLowerCase()
                  ? "bg-primary text-primary-foreground border-transparent scale-105"
                  : "bg-card/50 dark:bg-card/30 backdrop-blur-sm text-muted-foreground border-border/85 dark:border-border/50 hover:text-foreground hover:bg-card/85"
              }`}
            >
              {group}
            </button>
          ))}
        </div>

        {/* Entries list */}
        {filteredEntries.length === 0 ? (
          <div className="py-12 px-6 flex flex-col items-center justify-center text-center bg-card/50 dark:bg-card/30 backdrop-blur-sm border border-border/85 dark:border-border/50 rounded-2xl shadow-sm animate-fade-in-up delay-75 w-full">
            <div className="p-4 bg-card/95 dark:bg-card/80 border border-border/85 dark:border-border/50 rounded-full mb-3 text-primary shadow-md shadow-primary/5">
              <CircleAlert className="w-10 h-10" />
            </div>
            <h3
              className={`text-2xl font-semibold text-foreground ${
                searchQuery || selectedToneGroup !== "all" ? "mb-0" : "mb-1.5"
              }`}
            >
              {searchQuery || selectedToneGroup !== "all"
                ? "No matches found! Try again."
                : "Library is empty! Add your favorites now."}
            </h3>
            <p className="text-md text-muted-foreground max-w-xl leading-tight mb-4 font-semibold">
              {searchQuery || selectedToneGroup !== "all"
                ? "Try adjusting your search query or tone group filters."
                : 'Transform any text or message, then click "Add to Library" below the output to save your favorite results.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4 w-full">
            {filteredEntries.map((item, index) => {
              const isExpanded = expandedIds.has(item.id);
              const delayClass = DELAY_CLASSES[index % DELAY_CLASSES.length];
              return (
                <div
                  key={item.id}
                  onClick={() => toggleExpand(item.id)}
                  className={cn(
                    "group/card bg-card/90 dark:bg-card/65 backdrop-blur-md border border-border/85 dark:border-border/50 rounded-2xl p-4.5 shadow-lg hover:shadow-xl hover:border-border/60 transition-all duration-300 cursor-pointer flex flex-col gap-3.5 animate-fade-in-up",
                    delayClass,
                    isExpanded &&
                      "border-primary/40 shadow-xl ring-1 ring-primary/10",
                  )}
                >
                  {/* Header: Tone badges & Timestamp */}
                  <div className="flex items-center justify-between border-b border-border/10 pb-2">
                    <span className="text-[10px] font-semibold tracking-wide px-2.5 py-0.5 rounded-full border bg-primary/10 text-primary border-primary/20">
                      {getToneLabel(item.sub_tone, item.parent_tone)}
                    </span>
                    <span className="text-xs text-muted-foreground font-semibold">
                      {formatTimestamp(item.created_at)}
                    </span>
                  </div>

                  {/* Content Area */}
                  <div className="space-y-3">
                    {/* Generated text (output) */}
                    <div className="space-y-1">
                      {isExpanded && (
                        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide block">
                          Generated Output
                        </span>
                      )}
                      <p
                        className={cn(
                          "text-foreground text-[15px] font-semibold leading-[1.7] whitespace-pre-wrap",
                          !isExpanded && "line-clamp-3",
                        )}
                      >
                        {item.generated_text}
                      </p>
                    </div>

                    {/* Raw input (only visible when expanded, smoothly transitioned) */}
                    <div
                      className={cn(
                        "grid transition-[grid-template-rows,margin,opacity] duration-300 ease-in-out",
                        isExpanded
                          ? "grid-rows-[1fr] opacity-100 mt-2"
                          : "grid-rows-[0fr] opacity-0 pointer-events-none",
                      )}
                    >
                      <div className="overflow-hidden min-h-0">
                        <div className="bg-muted/20 backdrop-blur-sm border border-border/20 rounded-xl p-3.5 space-y-1.5 mt-1">
                          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide block">
                            Raw Input
                          </span>
                          <p className="text-foreground/90 text-[13px] font-semibold leading-[1.6] whitespace-pre-wrap">
                            {item.raw_input}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer / Actions: Visible on hover or when expanded */}
                  <div
                    className={cn(
                      "flex items-center justify-between border-t border-border/10 pt-3 mt-1",
                      !isExpanded &&
                        "opacity-0 group-hover/card:opacity-100 transition-opacity duration-200",
                    )}
                    onClick={(e) => e.stopPropagation()} // Prevent card collapse/expand when clicking action buttons
                  >
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={(e) => handleReTransform(item, e)}
                        variant="outline"
                        size="xs"
                        className="font-bold flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs"
                        title="Load into workspace to re-transform"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Re-transform</span>
                      </Button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isExpanded && (
                        <Button
                          onClick={() =>
                            handleCopyText(item.raw_input, item.id, true)
                          }
                          variant="ghost"
                          size="icon-xs"
                          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card/60 shrink-0 border border-border/30"
                          title="Copy Raw Input"
                        >
                          {copiedInputId === item.id ? (
                            <Check className="w-3.5 h-3.5 text-success animate-scale-up" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </Button>
                      )}

                      <Button
                        onClick={() =>
                          handleCopyText(item.generated_text, item.id, false)
                        }
                        variant="ghost"
                        size="icon-xs"
                        className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card/60 shrink-0 border border-border/30"
                        title="Copy Generated Text"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-3.5 h-3.5 text-success animate-scale-up" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </Button>

                      <Button
                        onClick={(e) => handleDelete(item.id, e)}
                        variant="ghost"
                        size="icon-xs"
                        className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-rose-500/10 shrink-0 border border-border/30"
                        title="Delete Entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
