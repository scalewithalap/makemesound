"use client";

import React, { useState, useEffect } from "react";
import { Heart, Copy, Check, ChevronDown, ChevronUp, Loader2, Sparkles } from "lucide-react";
import { useToast } from "./toast";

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
    return tone
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-zinc-400">
        <Loader2 className="w-6 h-6 animate-spin text-zinc-450 mb-2" />
        <span className="text-xs">Loading saved translations...</span>
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center select-none">
        <div className="p-3 bg-zinc-50 border border-zinc-150/40 rounded-2xl mb-4 text-zinc-350">
          <Heart className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-zinc-800 mb-1">No favorites saved</h3>
        <p className="text-[11px] text-zinc-450 max-w-[200px] leading-relaxed">
          Heart ❤️ any translation output in the workspace to save it here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
      {favorites.map((fav) => {
        const msg = fav.messages;
        const isExpanded = !!expandedIds[fav.id];
        return (
          <div
            key={fav.id}
            className="group/fav bg-white border border-zinc-200/70 hover:border-zinc-300 rounded-xl p-3.5 shadow-2xs hover:shadow-xs transition-all duration-300 flex flex-col gap-2.5"
          >
            {/* Tone Header & Unfavorite */}
            <div className="flex items-center justify-between border-b border-zinc-100 pb-1.5">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-linear-to-r from-indigo-50/50 to-violet-50/50 border border-indigo-100/30 text-indigo-750 text-[9px] font-bold uppercase tracking-wide">
                <Sparkles className="w-2.5 h-2.5 text-indigo-500 fill-indigo-500" />
                {formatToneLabel(msg.tone_setting)}
              </span>
              <button
                onClick={(e) => handleRemove(fav.id, e)}
                className="p-1 text-rose-500 hover:bg-rose-50/80 rounded-md transition-all duration-200 cursor-pointer"
                title="Remove Favorite"
              >
                <Heart className="w-3.5 h-3.5 fill-rose-500" />
              </button>
            </div>

            {/* Polished Output Text */}
            <p className="text-zinc-800 text-xs leading-relaxed font-medium whitespace-pre-wrap wrap-break-word">
              {msg.polite_text}
            </p>

            {/* Original Draft Expandable */}
            <div className="border border-zinc-150/40 rounded-lg overflow-hidden bg-zinc-50/50">
              <button
                onClick={() => toggleExpand(fav.id)}
                className="w-full px-2.5 py-1.5 flex items-center justify-between text-[10px] text-zinc-450 hover:bg-zinc-100/70 transition-colors font-semibold"
              >
                <span>Original Draft</span>
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
              {isExpanded && (
                <div className="px-2.5 pb-2.5 pt-0.5 border-t border-zinc-100 text-[11px] text-zinc-500 leading-relaxed wrap-break-word font-mono bg-white/50">
                  {msg.raw_text}
                </div>
              )}
            </div>

            {/* Copy CTA Button */}
            <div className="flex justify-end pt-1">
              <button
                onClick={() => handleCopy(msg.polite_text, fav.id)}
                className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-zinc-50 border border-zinc-250 text-zinc-650 hover:text-zinc-800 rounded-lg text-[10px] font-bold shadow-3xs cursor-pointer active:scale-98 transition-all"
              >
                {copiedId === fav.id ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-zinc-400" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
