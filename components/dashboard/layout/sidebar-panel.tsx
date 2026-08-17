"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  History,
  Heart,
  MoreVertical,
  Trash2,
  Edit3,
  HeartOff,
  HeartPulse,
} from "lucide-react";
import FavoritesTab from "../tabs/favorites";
import { cn } from "@/lib/utils";
import { useToast } from "../../ui/toast";
import {
  getFavoritesCache,
  setFavoritesCache,
  invalidateFavoritesCache,
} from "@/lib/cache/favorites";

interface Conversation {
  id: string;
  title: string;
  created_at: string;
}

interface SidebarPanelProps {
  conversations: Conversation[];
  isCollapsed?: boolean;
}

export default function SidebarPanel({
  conversations,
  isCollapsed = false,
}: SidebarPanelProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<"recents" | "favorites">(
    "recents",
  );
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [favoritedConvIds, setFavoritedConvIds] = useState<Set<string>>(
    new Set(),
  );

  // Optimistic list of conversations
  const [localConvs, setLocalConvs] = useState<Conversation[]>(conversations);

  // Rename states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  // Ellipsis menu states
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Swipe gesture states for mobile
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [swipeOffset, setSwipeOffset] = useState<Record<string, number>>({});
  const [activeSwipedId, setActiveSwipedId] = useState<string | null>(null);

  // Timer reference dictionary for undo actions
  const deleteTimeouts = useRef<Record<string, NodeJS.Timeout>>({});
  const deletedConvsData = useRef<
    Record<string, { conv: Conversation; index: number }>
  >({});

  // Sync with prop changes
  useEffect(() => {
    // Filter out conversations that are currently in the process of being deleted optimistically
    const activeDeletingIds = Object.keys(deleteTimeouts.current);
    const filtered = conversations.filter(
      (c) => !activeDeletingIds.includes(c.id),
    );
    setLocalConvs(filtered);
  }, [conversations]);

  // Handle outside click for menus
  useEffect(() => {
    function handleGlobalClick() {
      setOpenMenuId(null);
    }
    window.addEventListener("click", handleGlobalClick);
    return () => window.removeEventListener("click", handleGlobalClick);
  }, []);

  const fetchCounts = async (force = false) => {
    if (!force) {
      const cached = getFavoritesCache();
      if (cached !== null) {
        setFavoritesCount(cached.length);
        const convIds = new Set<string>(
          cached
            .map((f) => f.messages?.conversation_id)
            .filter((id): id is string => Boolean(id)),
        );
        setFavoritedConvIds(convIds);
        return;
      }
    }

    try {
      const favRes = await fetch("/api/favorites");
      if (favRes.ok) {
        const favs = await favRes.json();
        setFavoritesCount(favs.length);
        const convIds = new Set<string>(
          favs
            .map(
              (f: { messages?: { conversation_id?: string } }) =>
                f.messages?.conversation_id,
            )
            .filter((id: unknown): id is string => Boolean(id)),
        );
        setFavoritedConvIds(convIds);
        setFavoritesCache(favs);
      }
    } catch (err) {
      console.error("Failed to fetch sidebar counts:", err);
    }
  };

  const handleToggleFavoriteConv = async (id: string) => {
    const isFav = favoritedConvIds.has(id);
    setOpenMenuId(null);

    // Optimistic toggle
    setFavoritedConvIds((prev) => {
      const next = new Set(prev);
      if (isFav) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
    setFavoritesCount((prev) => (isFav ? Math.max(0, prev - 1) : prev + 1));

    try {
      const res = await fetch("/api/favorites", {
        method: isFav ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: id }),
      });

      if (!res.ok) {
        throw new Error("Failed to toggle favorite");
      }

      showToast(
        isFav ? "Removed from favorites" : "Saved to favorites ❤️",
        isFav ? "info" : "success",
        2000,
      );
      invalidateFavoritesCache();
      window.dispatchEvent(new CustomEvent("refresh-favorites"));
    } catch (err) {
      console.error("Error updating favorite:", err);
      showToast("Failed to update favorite", "error");
      // Revert optimistic update
      setFavoritedConvIds((prev) => {
        const next = new Set(prev);
        if (isFav) {
          next.add(id);
        } else {
          next.delete(id);
        }
        return next;
      });
      setFavoritesCount((prev) => (isFav ? prev + 1 : Math.max(0, prev - 1)));
    }
  };

  useEffect(() => {
    fetchCounts();

    const handleFavsRefresh = () => {
      fetchCounts(true);
    };

    window.addEventListener("refresh-favorites", handleFavsRefresh);

    return () => {
      window.removeEventListener("refresh-favorites", handleFavsRefresh);
    };
  }, []);

  // Soft delete logic with undo
  const handleDelete = (id: string, title: string) => {
    setOpenMenuId(null);
    setActiveSwipedId(null);
    setSwipeOffset((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });

    const index = localConvs.findIndex((c) => c.id === id);
    if (index === -1) return;

    const convToDelete = localConvs[index];

    // Save backup data
    deletedConvsData.current[id] = { conv: convToDelete, index };

    // Optimistically remove from UI
    setLocalConvs((prev) => prev.filter((c) => c.id !== id));

    // Show toast with Undo button
    showToast(`Deleted "${title}" 🗑️`, "success", 5000, {
      label: "Undo",
      onClick: () => handleUndo(id),
    });

    // Schedule actual database deletion after 5 seconds
    const timeout = setTimeout(async () => {
      delete deleteTimeouts.current[id];
      delete deletedConvsData.current[id];

      try {
        const res = await fetch(`/api/conversations/${id}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          throw new Error("Failed to delete conversation");
        }

        // If user was viewing deleted item, redirect
        if (pathname === `/dashboard/thread/${id}`) {
          router.push("/dashboard");
        } else {
          router.refresh();
        }
      } catch (err) {
        console.error("Error executing background delete:", err);
        showToast("Error deleting conversation", "error");
        // Put it back
        setLocalConvs((prev) => {
          const list = [...prev];
          list.splice(index, 0, convToDelete);
          return list;
        });
      }
    }, 5000);

    deleteTimeouts.current[id] = timeout;
  };

  const handleUndo = (id: string) => {
    const backup = deletedConvsData.current[id];
    if (!backup) return;

    // Clear background timeout
    if (deleteTimeouts.current[id]) {
      clearTimeout(deleteTimeouts.current[id]);
      delete deleteTimeouts.current[id];
    }

    // Re-insert into list
    setLocalConvs((prev) => {
      const list = [...prev];
      list.splice(backup.index, 0, backup.conv);
      return list;
    });

    delete deletedConvsData.current[id];
    showToast("Restored conversation! 🔄", "info", 2000);
  };

  // Inline Rename Logic
  const startRename = (id: string, currentTitle: string) => {
    setEditingId(id);
    setEditTitle(currentTitle);
    setOpenMenuId(null);
  };

  const handleSaveRename = async (id: string) => {
    if (!editTitle || editTitle.trim().length === 0) {
      setEditingId(null);
      return;
    }

    const previousTitle = localConvs.find((c) => c.id === id)?.title;
    if (editTitle.trim() === previousTitle) {
      setEditingId(null);
      return;
    }

    // Optimistically update
    setLocalConvs((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: editTitle.trim() } : c)),
    );
    setEditingId(null);

    try {
      const res = await fetch(`/api/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle.trim() }),
      });

      if (!res.ok) {
        throw new Error("Failed to rename");
      }

      router.refresh();
    } catch (err) {
      console.error(err);
      showToast("Failed to rename conversation", "error");
      // Revert title
      if (previousTitle) {
        setLocalConvs((prev) =>
          prev.map((c) => (c.id === id ? { ...c, title: previousTitle } : c)),
        );
      }
    }
  };

  // Mobile Touch Gestures
  const handleTouchStart = (e: React.TouchEvent, id: string) => {
    if (editingId) return;

    // Close other swiped items
    if (activeSwipedId && activeSwipedId !== id) {
      setActiveSwipedId(null);
      setSwipeOffset({});
    }

    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent, id: string) => {
    if (touchStartX === null) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - touchStartX;

    // Swipe left (negative delta)
    if (diff < 0) {
      const offset = Math.max(-70, diff); // Lock maximum swipe delta to -70px
      setSwipeOffset((prev) => ({ ...prev, [id]: offset }));
    }
  };

  const handleTouchEnd = (e: React.TouchEvent, id: string) => {
    setTouchStartX(null);
    const currentOffset = swipeOffset[id] || 0;

    if (currentOffset < -35) {
      // Swipe locked open
      setActiveSwipedId(id);
      setSwipeOffset((prev) => ({ ...prev, [id]: -70 }));
    } else {
      // Snap back
      setActiveSwipedId(null);
      setSwipeOffset((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Recents & Favs Tabs Segmented Control */}
      {!isCollapsed ? (
        <div className="px-3 py-3 border-b border-border/40 bg-background">
          <div className="flex items-center bg-muted/60 gap-1.5 p-1.25 rounded-sm border border-border/50">
            <button
              onClick={() => setActiveTab("recents")}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 text-xs font-bold leading-0 py-2 rounded-[6.25px] transition-all duration-200 cursor-pointer",
                activeTab === "recents"
                  ? "bg-background text-foreground shadow-neo-sm ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/80",
              )}
            >
              <History className="w-3.5 h-3.5" />
              Recents
            </button>
            <button
              onClick={() => setActiveTab("favorites")}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 text-xs font-bold leading-0 py-2 rounded-[6.25px] transition-all duration-200 relative cursor-pointer",
                activeTab === "favorites"
                  ? "bg-background text-foreground shadow-neo-sm ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/80",
              )}
            >
              <Heart
                className={cn(
                  "w-3.5 h-3.5",
                  activeTab === "favorites"
                    ? "text-rose-500 fill-rose-500"
                    : "",
                )}
              />
              Favs
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-background shadow-sm" />
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 pt-3 px-2 border-b border-border/40 pb-2">
          {/* Recents Icon */}
          <div className="relative w-full group/tooltip flex justify-center">
            <button
              onClick={() => setActiveTab("recents")}
              className={cn(
                "flex items-center justify-center w-10 h-10 rounded-lg font-bold transition-all duration-200 cursor-pointer select-none border group/btn",
                activeTab === "recents"
                  ? "bg-primary/10 text-primary border-primary/20 shadow-neo-sm"
                  : "bg-transparent border-transparent hover:bg-muted/50 text-muted-foreground hover:text-foreground hover:border-border/50",
              )}
            >
              <History className="w-5 h-5 shrink-0 transition-colors" />
            </button>
            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-1.5 bg-zinc-950 text-white text-xs font-bold rounded-md shadow-lg opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all whitespace-nowrap z-100">
              Recents
            </div>
          </div>
          {/* Favs Icon */}
          <div className="relative w-full group/tooltip flex justify-center">
            <button
              onClick={() => setActiveTab("favorites")}
              className={cn(
                "flex items-center justify-center w-10 h-10 rounded-lg font-bold transition-all duration-200 cursor-pointer select-none border group/btn",
                activeTab === "favorites"
                  ? "bg-primary/10 text-primary border-primary/20 shadow-neo-sm"
                  : "bg-transparent border-transparent hover:bg-muted/50 text-muted-foreground hover:text-foreground hover:border-border/50",
              )}
            >
              <Heart
                className={cn(
                  "w-5 h-5 shrink-0 transition-colors",
                  activeTab === "favorites"
                    ? "text-rose-500 fill-rose-500"
                    : "",
                )}
              />
            </button>
            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-1.5 bg-zinc-950 text-white text-xs font-bold rounded-md shadow-lg opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all whitespace-nowrap z-100">
              Favorites
            </div>
          </div>
        </div>
      )}

      {/* Render active panel */}
      {!isCollapsed && (
        <>
          {activeTab === "recents" && (
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1 bg-background select-none">
              {localConvs && localConvs.length > 0 ? (
                localConvs.map((conv) => {
                  const isActive = pathname === `/dashboard/thread/${conv.id}`;
                  const isEditing = editingId === conv.id;

                  // Mobile Swipe Transformation
                  const offset =
                    swipeOffset[conv.id] ||
                    (activeSwipedId === conv.id ? -70 : 0);

                  return (
                    <div
                      key={conv.id}
                      className={cn(
                        "relative group min-h-11 sm:min-h-0 flex items-center",
                        openMenuId === conv.id
                          ? "overflow-visible z-40"
                          : "overflow-hidden",
                      )}
                    >
                      {/* Main Sliding Content */}
                      <div
                        onTouchStart={(e) => handleTouchStart(e, conv.id)}
                        onTouchMove={(e) => handleTouchMove(e, conv.id)}
                        onTouchEnd={(e) => handleTouchEnd(e, conv.id)}
                        style={{
                          transform: `translateX(${offset}px)`,
                          transition:
                            touchStartX === null
                              ? "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)"
                              : "none",
                        }}
                        className={cn(
                          "w-full relative bg-background border border-transparent pr-8 py-2 sm:py-1.5 px-1 flex items-center justify-between rounded-sm select-none",
                          isActive && "border-border bg-muted/70 px-3",
                        )}
                      >
                        {isEditing ? (
                          <input
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onBlur={() => handleSaveRename(conv.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSaveRename(conv.id);
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            className="w-full py-1 text-sm md:text-md text-foreground font-semibold focus:outline-none"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                        ) : (
                          <Link
                            href={`/dashboard/thread/${conv.id}`}
                            className={cn(
                              "flex-1 text-sm md:text-md truncate font-semibold leading-normal block py-1",
                              isActive
                                ? "text-foreground bg-transparent font-bold"
                                : "text-foreground/80 hover:text-foreground",
                            )}
                          >
                            {conv.title}
                          </Link>
                        )}

                        {/* Actions Menu Trigger */}
                        {!isEditing && (
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setOpenMenuId(
                                openMenuId === conv.id ? null : conv.id,
                              );
                            }}
                            className={cn(
                              "absolute right-1 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground hover:bg-muted/75 rounded-md transition-all duration-200 cursor-pointer hidden sm:block",
                              isActive || openMenuId === conv.id
                                ? "opacity-100 text-foreground"
                                : "opacity-0 group-hover:opacity-100",
                              openMenuId === conv.id && "bg-muted/75",
                            )}
                            type="button"
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Ellipsis Custom Context Dropdown */}
                        {openMenuId === conv.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 top-full mt-1.25 z-50 bg-card/95 border border-border shadow-neo-sm rounded-md p-1 text-xs font-semibold text-foreground space-y-0.5 min-w-28 backdrop-blur-md animate-in fade-in zoom-in-95 duration-150"
                          >
                            <button
                              onClick={() => handleToggleFavoriteConv(conv.id)}
                              className="w-full text-left leading-0 px-2.5 py-1.5 hover:bg-muted/80 rounded-sm flex items-center gap-2.5 transition-colors cursor-pointer text-foreground text-xs"
                            >
                              <Heart
                                className={cn(
                                  "w-3.25 h-3.25",
                                  favoritedConvIds.has(conv.id)
                                    ? "text-rose-500 fill-rose-500"
                                    : "text-muted-foreground",
                                )}
                              />
                              {favoritedConvIds.has(conv.id)
                                ? "Unfavourite"
                                : "Favourite"}
                            </button>
                            <button
                              onClick={() => startRename(conv.id, conv.title)}
                              className="w-full text-left leading-0 px-2.5 py-1.5 hover:bg-muted/80 rounded-sm flex items-center gap-2.5 transition-colors cursor-pointer text-foreground text-xs"
                            >
                              <Edit3 className="w-3.25 h-3.25" />
                              Rename
                            </button>
                            <button
                              onClick={() => handleDelete(conv.id, conv.title)}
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
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center select-none">
                  <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider">
                    You've not started yet...
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === "favorites" && <FavoritesTab />}
        </>
      )}
    </div>
  );
}
