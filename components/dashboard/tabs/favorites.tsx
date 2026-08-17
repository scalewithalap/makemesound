"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, MoreVertical, Trash2, Edit3 } from "lucide-react";
import { useToast } from "../../ui/toast";
import { cn } from "@/lib/utils";
import {
  getFavoritesCache,
  setFavoritesCache,
  invalidateFavoritesCache,
  type FavoriteItem,
} from "@/lib/cache/favorites";

export default function FavoritesTab() {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();

  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Rename states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const loadFavorites = useCallback(
    async (force = false) => {
      // If not forced and cache already exists, use it
      if (!force) {
        const cached = getFavoritesCache();
        if (cached !== null) {
          setFavorites(cached);
          setLoading(false);
          return;
        }
      }

      try {
        const res = await fetch("/api/favorites");
        if (!res.ok) throw new Error("Failed to load favorites");
        const data = await res.json();
        const validFavorites: FavoriteItem[] = data.filter(
          (f: FavoriteItem) => f.messages,
        );
        setFavorites(validFavorites);
        setFavoritesCache(validFavorites);
      } catch (err) {
        console.error("Error loading favorites:", err);
        showToast("Failed to load favorites.", "error");
      } finally {
        setLoading(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    // Load favorites (uses cache if available)
    loadFavorites();

    const handleFavsRefresh = () => {
      // Re-fetch only when a favorite mutation event occurs
      loadFavorites(true);
    };

    window.addEventListener("refresh-favorites", handleFavsRefresh);
    return () => {
      window.removeEventListener("refresh-favorites", handleFavsRefresh);
    };
  }, [loadFavorites]);

  // Close menus on outside click
  useEffect(() => {
    function handleGlobalClick() {
      setOpenMenuId(null);
    }
    window.addEventListener("click", handleGlobalClick);
    return () => window.removeEventListener("click", handleGlobalClick);
  }, []);

  const handleUnfavorite = async (fav: FavoriteItem) => {
    setOpenMenuId(null);
    const convId = fav.messages?.conversation_id;

    // Optimistic removal from state and cache
    const updated = favorites.filter((f) => f.id !== fav.id);
    setFavorites(updated);
    setFavoritesCache(updated);
    showToast("Removed from favorites", "info", 2000);

    try {
      const res = await fetch("/api/favorites", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          convId ? { conversationId: convId } : { favoriteId: fav.id },
        ),
      });

      if (!res.ok) throw new Error("Failed to remove favorite");
      invalidateFavoritesCache();
      window.dispatchEvent(new CustomEvent("refresh-favorites"));
    } catch (err) {
      console.error(err);
      showToast("Failed to remove favorite.", "error");
      loadFavorites(true);
    }
  };

  const handleDeleteConversation = async (fav: FavoriteItem) => {
    setOpenMenuId(null);
    const convId = fav.messages?.conversation_id;
    if (!convId) {
      handleUnfavorite(fav);
      return;
    }

    const title =
      fav.messages?.conversations?.title ||
      fav.messages?.polite_text ||
      "Conversation";

    const updated = favorites.filter(
      (f) => f.messages?.conversation_id !== convId,
    );
    setFavorites(updated);
    setFavoritesCache(updated);
    showToast(`Deleted "${title}" 🗑️`, "success", 3000);

    try {
      const res = await fetch(`/api/conversations/${convId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete conversation");

      if (pathname === `/dashboard/thread/${convId}`) {
        router.push("/dashboard");
      } else {
        router.refresh();
      }
      invalidateFavoritesCache();
      window.dispatchEvent(new CustomEvent("refresh-favorites"));
    } catch (err) {
      console.error(err);
      showToast("Failed to delete conversation", "error");
      loadFavorites(true);
    }
  };

  const startRename = (id: string, currentTitle: string) => {
    setEditingId(id);
    setEditTitle(currentTitle);
    setOpenMenuId(null);
  };

  const handleSaveRename = async (fav: FavoriteItem) => {
    const convId = fav.messages?.conversation_id;
    if (!editTitle || editTitle.trim().length === 0 || !convId) {
      setEditingId(null);
      return;
    }

    const previousTitle =
      fav.messages?.conversations?.title || fav.messages?.polite_text;
    if (editTitle.trim() === previousTitle) {
      setEditingId(null);
      return;
    }

    // Optimistic update in state and cache
    const updated = favorites.map((f) => {
      if (f.id === fav.id) {
        return {
          ...f,
          messages: {
            ...f.messages,
            conversations: {
              id: convId,
              title: editTitle.trim(),
            },
          },
        };
      }
      return f;
    });
    setFavorites(updated);
    setFavoritesCache(updated);
    setEditingId(null);

    try {
      const res = await fetch(`/api/conversations/${convId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle.trim() }),
      });

      if (!res.ok) throw new Error("Failed to rename");
      router.refresh();
      window.dispatchEvent(new CustomEvent("refresh-favorites"));
    } catch (err) {
      console.error(err);
      showToast("Failed to rename conversation", "error");
      loadFavorites(true);
    }
  };

  // Deduplicate favorites by conversationId so each chat appears once in the list
  const displayedFavorites = useMemo(() => {
    const seen = new Set<string>();
    return favorites.filter((fav) => {
      const convId = fav.messages?.conversation_id || fav.id;
      if (seen.has(convId)) return false;
      seen.add(convId);
      return true;
    });
  }, [favorites]);

  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2 bg-background select-none">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-9 w-full bg-muted/40 rounded-sm animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (displayedFavorites.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center py-12 px-4 text-center select-none bg-background">
        <div className="p-4 bg-card/90 dark:bg-card/85 border border-border/85 dark:border-border/50 rounded-full mb-3 text-rose-600 shadow-md shadow-rose-500/5">
          <Heart className="w-8 h-8 fill-rose-600" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">
          No favorites yet!
        </h3>
        <p className="text-sm text-muted-foreground max-w-62.5 leading-snug font-semibold tracking-tight">
          Click ❤️ to save threads here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1 bg-background select-none">
      {displayedFavorites.map((fav) => {
        const convId = fav.messages?.conversation_id;
        const title =
          fav.messages?.conversations?.title ||
          fav.messages?.polite_text ||
          "Untitled Chat";
        const isActive = convId
          ? pathname === `/dashboard/thread/${convId}`
          : false;
        const isEditing = editingId === fav.id;

        return (
          <div
            key={fav.id}
            className={cn(
              "relative group min-h-11 sm:min-h-0 flex items-center",
              openMenuId === fav.id
                ? "overflow-visible z-40"
                : "overflow-hidden",
            )}
          >
            <div
              className={cn(
                "w-full relative bg-background border border-transparent pr-8 py-2 sm:py-1.5 px-1 flex items-center justify-between rounded-sm select-none",
                isActive && "border-border/30 bg-muted/40 px-3",
              )}
            >
              {isEditing ? (
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onBlur={() => handleSaveRename(fav)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveRename(fav);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                  className="w-full py-1 text-sm md:text-md text-foreground font-semibold focus:outline-none"
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <Link
                  href={convId ? `/dashboard/thread/${convId}` : "/dashboard"}
                  className={cn(
                    "flex-1 text-sm md:text-md truncate font-semibold leading-normal block py-1",
                    isActive
                      ? "text-foreground bg-transparent font-bold"
                      : "text-foreground/80 hover:text-foreground",
                  )}
                >
                  {title}
                </Link>
              )}

              {/* Actions Menu Trigger */}
              {!isEditing && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setOpenMenuId(openMenuId === fav.id ? null : fav.id);
                  }}
                  className={cn(
                    "absolute right-1 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground hover:bg-muted/75 rounded-md transition-all duration-200 cursor-pointer hidden sm:block",
                    isActive || openMenuId === fav.id
                      ? "opacity-100 text-foreground"
                      : "opacity-0 group-hover:opacity-100",
                    openMenuId === fav.id && "bg-muted/75",
                  )}
                  type="button"
                >
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Ellipsis Custom Context Dropdown */}
              {openMenuId === fav.id && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-full mt-1.25 z-50 bg-card/95 border border-border shadow-neo-sm rounded-md p-1 text-xs font-semibold text-foreground space-y-0.5 min-w-28 backdrop-blur-md animate-in fade-in zoom-in-95 duration-150"
                >
                  <button
                    onClick={() => handleUnfavorite(fav)}
                    className="w-full text-left leading-0 px-2.5 py-1.5 hover:bg-muted/80 rounded-sm flex items-center gap-2.5 transition-colors cursor-pointer text-foreground text-xs"
                  >
                    <Heart className="w-3.25 h-3.25 text-rose-500 fill-rose-500" />
                    Unfavourite
                  </button>
                  {convId && (
                    <button
                      onClick={() => startRename(fav.id, title)}
                      className="w-full text-left leading-0 px-2.5 py-1.5 hover:bg-muted/80 rounded-sm flex items-center gap-2.5 transition-colors cursor-pointer text-foreground text-xs"
                    >
                      <Edit3 className="w-3.25 h-3.25" />
                      Rename
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteConversation(fav)}
                    className="w-full leading-0 text-left px-2.5 py-1.5 hover:bg-rose-500/10 text-rose-500 hover:text-rose-600 rounded-sm flex items-center gap-2.5 transition-colors cursor-pointer text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
