"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { History, Heart, Copy, MoreVertical, Trash2, Edit3 } from "lucide-react";
import FavoritesTab from "./favorites-tab";
import TemplatesTab from "./templates-tab";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useToast } from "./toast";

interface Conversation {
  id: string;
  title: string;
  created_at: string;
}

interface SidebarPanelProps {
  conversations: Conversation[];
}

export default function SidebarPanel({ conversations }: SidebarPanelProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<"recents" | "favorites" | "templates">("recents");
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [templatesCount, setTemplatesCount] = useState(0);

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
  const deletedConvsData = useRef<Record<string, { conv: Conversation; index: number }>>({});

  // Sync with prop changes
  useEffect(() => {
    // Filter out conversations that are currently in the process of being deleted optimistically
    const activeDeletingIds = Object.keys(deleteTimeouts.current);
    const filtered = conversations.filter((c) => !activeDeletingIds.includes(c.id));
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

  const fetchCounts = async () => {
    try {
      const favRes = await fetch("/api/favorites");
      if (favRes.ok) {
        const favs = await favRes.json();
        setFavoritesCount(favs.length);
      }

      const tempRes = await fetch("/api/templates");
      if (tempRes.ok) {
        const temps = await tempRes.json();
        setTemplatesCount(temps.length);
      }
    } catch (err) {
      console.error("Failed to fetch sidebar counts:", err);
    }
  };

  useEffect(() => {
    fetchCounts();

    const handleFavsRefresh = () => {
      fetchCounts();
    };

    window.addEventListener("refresh-favorites", handleFavsRefresh);
    window.addEventListener("refresh-templates", handleFavsRefresh);

    return () => {
      window.removeEventListener("refresh-favorites", handleFavsRefresh);
      window.removeEventListener("refresh-templates", handleFavsRefresh);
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
        const res = await fetch(`/api/conversations/${id}`, { method: "DELETE" });
        if (!res.ok) {
          throw new Error("Failed to delete conversation");
        }

        // If user was viewing deleted item, redirect
        if (pathname === `/dashboard/c/${id}`) {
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
      prev.map((c) => (c.id === id ? { ...c, title: editTitle.trim() } : c))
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
          prev.map((c) => (c.id === id ? { ...c, title: previousTitle } : c))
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
      {/* Tab Switcher */}
      <div className="px-4 py-2.5 border-b-2 border-border bg-card">
        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as "recents" | "favorites" | "templates")}
          className="w-full"
        >
          <TabsList variant="full" className="h-auto p-0 bg-transparent border-0 gap-1.5">
            <TabsTrigger
              value="recents"
              className="flex-1 text-[10px] font-black uppercase tracking-wider py-1.5"
            >
              <History className="w-3.5 h-3.5 shrink-0" />
              Recents
            </TabsTrigger>

            <TabsTrigger
              value="favorites"
              className="flex-1 text-[10px] font-black uppercase tracking-wider py-1.5 relative"
            >
              <Heart className="w-3.5 h-3.5 shrink-0" />
              Favs
              {favoritesCount > 0 && (
                <span className="absolute -top-1.5 -right-1 px-1.5 py-0.5 bg-rose-500 text-[8px] font-black text-white rounded-md border border-border leading-none shadow-sm font-mono">
                  {favoritesCount}
                </span>
              )}
            </TabsTrigger>

            <TabsTrigger
              value="templates"
              className="flex-1 text-[10px] font-black uppercase tracking-wider py-1.5 relative"
            >
              <Copy className="w-3.5 h-3.5 shrink-0" />
              Templates
              {templatesCount > 0 && (
                <span className="absolute -top-1.5 -right-1 px-1.5 py-0.5 bg-primary text-primary-foreground rounded-md border border-border leading-none shadow-sm font-mono text-[8px] font-black">
                  {templatesCount}
                </span>
              )}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Render active panel */}
      {activeTab === "recents" && (
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1 bg-background select-none">
          {localConvs && localConvs.length > 0 ? (
            localConvs.map((conv) => {
              const isActive = pathname === `/dashboard/c/${conv.id}`;
              const isEditing = editingId === conv.id;
              
              // Mobile Swipe Translation
              const offset = swipeOffset[conv.id] || (activeSwipedId === conv.id ? -70 : 0);
              
              return (
                <div key={conv.id} className="relative group overflow-hidden rounded-md min-h-[44px] sm:min-h-0 flex items-center">
                  {/* Swipe Delete Underlay */}
                  <div className="absolute right-0 top-0 bottom-0 w-[70px] bg-rose-500 text-white flex items-center justify-center border-2 border-l-0 border-border rounded-r-md">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDelete(conv.id, conv.title);
                      }}
                      className="w-full h-full flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 text-white" />
                    </button>
                  </div>

                  {/* Main Sliding Content */}
                  <div
                    onTouchStart={(e) => handleTouchStart(e, conv.id)}
                    onTouchMove={(e) => handleTouchMove(e, conv.id)}
                    onTouchEnd={(e) => handleTouchEnd(e, conv.id)}
                    style={{
                      transform: `translateX(${offset}px)`,
                      transition: touchStartX === null ? "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)" : "none",
                    }}
                    className={cn(
                      "w-full relative bg-background border-2 border-transparent pr-8 py-2 sm:py-1.5 px-3 flex items-center justify-between rounded-md select-none",
                      isActive && "border-border/10"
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
                        className="w-full px-2 py-0.5 text-xs border-2 border-violet-650 rounded-lg bg-white font-bold focus:outline-none"
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <Link
                        href={`/dashboard/c/${conv.id}`}
                        onDoubleClick={() => startRename(conv.id, conv.title)}
                        className={cn(
                          "flex-1 text-xs truncate font-bold leading-normal block py-1 select-none",
                          isActive
                            ? "text-primary bg-transparent font-black"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                        title="Double-click to rename"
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
                          setOpenMenuId(openMenuId === conv.id ? null : conv.id);
                        }}
                        className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground hover:bg-muted/75 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer hidden sm:block"
                        type="button"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Ellipsis Custom Context Dropdown */}
                    {openMenuId === conv.id && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-2 top-8 z-30 bg-white border-2 border-border rounded-xl shadow-neo p-1 text-[10px] font-black uppercase tracking-wider text-foreground space-y-0.5 min-w-[100px] animate-scale-up"
                      >
                        <button
                          onClick={() => startRename(conv.id, conv.title)}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-neutral-50 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-muted-foreground" />
                          Rename
                        </button>
                        <button
                          onClick={() => handleDelete(conv.id, conv.title)}
                          className="w-full text-left px-2.5 py-1.5 hover:bg-rose-50 text-rose-600 hover:text-rose-700 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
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
                No translation history yet
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === "favorites" && <FavoritesTab />}

      {activeTab === "templates" && <TemplatesTab />}
    </div>
  );
}
