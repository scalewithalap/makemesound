"use client";

import React, { useState, useEffect } from "react";
import {
  Heart,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useToast } from "../../ui/toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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
        // filter out favorites where messages was deleted or null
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
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-muted-foreground bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-foreground mb-2" />
        <span className="text-xs font-bold uppercase tracking-wider">
          Loading saved...
        </span>
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center select-none bg-background">
        <div className="p-3 bg-card border-2 border-border rounded-xl mb-4 text-muted-foreground shadow-neo w-fit">
          <Heart className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-black text-foreground mb-1">
          No favorites saved
        </h3>
        <p className="text-[10px] text-muted-foreground max-w-[200px] leading-relaxed font-semibold">
          Heart ❤️ any transformation output in the workspace to save it here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-background">
      {favorites.map((fav) => {
        const msg = fav.messages;
        const isExpanded = !!expandedIds[fav.id];
        return (
          <Card
            key={fav.id}
            className="group/fav bg-card border-2 border-border p-4 shadow-neo flex flex-col gap-2.5 hover:-translate-x-px hover:-translate-y-px hover:shadow-[6px_6px_0px_0px_var(--border)] transition-all"
          >
            {/* Tone Header & Unfavorite */}
            <div className="flex items-center justify-between border-b-2 border-border/10 pb-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/15 border-2 border-border text-primary text-[9px] font-black uppercase tracking-wide">
                <Sparkles className="w-2.5 h-2.5 text-primary fill-primary" />
                {formatToneLabel(msg.tone_setting)}
              </span>
              <Button
                type="button"
                onClick={(e) => handleRemove(fav.id, e)}
                variant="ghost"
                size="icon-xs"
                className="text-rose-500 hover:text-rose-600 rounded-md shrink-0 p-0"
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
            <div className="border-2 border-border rounded-lg overflow-hidden bg-muted">
              <button
                type="button"
                onClick={() => toggleExpand(fav.id)}
                className="w-full px-2.5 py-1.5 flex items-center justify-between text-[10px] text-muted-foreground hover:bg-border/5 transition-colors font-bold uppercase tracking-wider"
              >
                <span>Original Draft</span>
                {isExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
              {isExpanded && (
                <div className="px-2.5 pb-2.5 pt-1.5 border-t-2 border-border text-[11px] text-foreground/85 leading-relaxed wrap-break-word font-mono bg-card">
                  {msg.raw_text}
                </div>
              )}
            </div>

            {/* Copy CTA Button */}
            <div className="flex justify-end pt-1">
              <Button
                onClick={() => handleCopy(msg.polite_text, fav.id)}
                variant="outline"
                size="sm"
                className="h-8 text-[10px] font-bold px-3"
              >
                {copiedId === fav.id ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-muted-foreground" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
