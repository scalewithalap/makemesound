"use client";

import React, { useState, useEffect } from "react";
import {
  Heart,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from "lucide-react";
import { useToast } from "../../ui/toast";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MessageDetails {
  id: string;
  raw_text: string;
  polite_text: string;
  tone_setting: string;
  created_at: string;
}

interface Favorite {
  id: string;
  message_id: string;
  note: string | null;
  created_at: string;
  messages: MessageDetails;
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

export default function FavoritesTab() {
  const { showToast } = useToast();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    async function loadFavorites() {
      try {
        const res = await fetch("/api/favorites");
        if (!res.ok) throw new Error("Failed to load favorites");
        const data = await res.json();
        const validFavorites = data.filter((f: Favorite) => f.messages);
        setFavorites(validFavorites);
      } catch (err) {
        console.error(err);
        showToast("Failed to load favorites.", "error");
      } finally {
        setLoading(false);
      }
    }
    loadFavorites();
  }, [showToast]);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
      showToast("Copied to clipboard!", "success", 2000);
    } catch (err) {
      console.error(err);
      showToast("Failed to copy.", "error");
    }
  };

  const handleRemove = async (favoriteId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch("/api/favorites", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favoriteId }),
      });

      if (!res.ok) throw new Error("Failed to remove favorite");

      setFavorites((prev) => prev.filter((f) => f.id !== favoriteId));
      showToast("Removed from favorites", "info");
    } catch (err) {
      console.error(err);
      showToast("Failed to remove favorite.", "error");
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const formatToneLabel = (tone: string) => {
    return tone.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  if (loading) {
    return (
      <div className="flex-1 overflow-hidden px-4 py-3 space-y-4 bg-background">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-card/90 dark:bg-card/65 border border-border/30 rounded-2xl p-4 flex flex-col gap-3.5 animate-pulse"
          >
            <div className="flex justify-between items-center border-b border-border/10 pb-2">
              <div className="h-4 w-28 bg-muted/60 dark:bg-muted/30 rounded-full" />
              <div className="h-4 w-4 bg-muted/60 dark:bg-muted/30 rounded" />
            </div>
            <div className="space-y-2">
              <div className="h-3.5 w-full bg-muted/60 dark:bg-muted/30 rounded" />
              <div className="h-3.5 w-5/6 bg-muted/60 dark:bg-muted/30 rounded" />
            </div>
            <div className="h-10 w-full bg-muted/20 dark:bg-muted/10 rounded-xl" />
            <div className="flex justify-end pt-1">
              <div className="h-8 w-16 bg-muted/60 dark:bg-muted/30 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center py-12 px-4 text-center select-none bg-background">
        <div className="p-4 bg-card/90 dark:bg-card/85 border border-border/85 dark:border-border/50 rounded-full mb-3 text-rose-600 shadow-md shadow-rose-500/5">
          <Heart className="w-8 h-8 fill-rose-600" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">
          No favorites yet!
        </h3>
        <p className="text-sm text-muted-foreground max-w-[250px] leading-snug font-semibold tracking-tight">
          Click ❤️ to save threads here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-background">
      {favorites.map((fav, index) => {
        const msg = fav.messages;
        const isExpanded = !!expandedIds[fav.id];
        const delayClass = DELAY_CLASSES[index % DELAY_CLASSES.length];
        return (
          <div
            key={fav.id}
            className={cn(
              "group/fav bg-card/90 dark:bg-card/65 backdrop-blur-md border border-border/40 p-4 shadow-lg flex flex-col gap-2.5 rounded-2xl hover:shadow-xl hover:border-border/60 hover:scale-[1.005] transition-all duration-300 animate-fade-in-up",
              delayClass,
            )}
          >
            {/* Tone Header & Unfavorite */}
            <div className="flex items-center justify-between border-b border-border/10 pb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[9px] font-black uppercase tracking-wide">
                <Sparkles className="w-2.5 h-2.5 text-primary fill-primary" />
                {formatToneLabel(msg.tone_setting)}
              </span>
              <Button
                type="button"
                onClick={(e) => handleRemove(fav.id, e)}
                variant="ghost"
                size="icon-xs"
                className="text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 rounded-md shrink-0 p-0 transition-all duration-200"
                title="Remove Favorite"
              >
                <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              </Button>
            </div>

            {/* Polished Output Text */}
            <p className="text-foreground text-xs leading-relaxed font-semibold whitespace-pre-wrap wrap-break-word">
              {msg.polite_text}
            </p>

            {/* Original Draft Expandable */}
            <div className="border border-border/20 rounded-xl overflow-hidden bg-muted/10">
              <button
                type="button"
                onClick={() => toggleExpand(fav.id)}
                className="w-full px-3 py-2 flex items-center justify-between text-[10px] text-muted-foreground hover:bg-muted/30 transition-colors font-bold uppercase tracking-wider"
              >
                <span>Original Draft</span>
                {isExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5 text-primary" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              <div
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out",
                  isExpanded
                    ? "grid-rows-[1fr] opacity-100 border-t border-border/15"
                    : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden min-h-0">
                  <div className="px-3 pb-3 pt-2 text-[11px] text-foreground/85 leading-relaxed wrap-break-word font-mono bg-card/45 dark:bg-card/25">
                    {msg.raw_text}
                  </div>
                </div>
              </div>
            </div>

            {/* Copy CTA Button */}
            <div className="flex justify-end pt-1">
              <Button
                onClick={() => handleCopy(msg.polite_text, fav.id)}
                variant="outline"
                size="sm"
                className="h-8 text-[10px] font-bold px-3 rounded-lg shadow-sm hover:scale-105 active:scale-95 transition-all"
              >
                {copiedId === fav.id ? (
                  <>
                    <Check className="w-3 h-3 text-success mr-1 shrink-0" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-muted-foreground mr-1 shrink-0" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
