"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, Heart, Copy } from "lucide-react";
import FavoritesTab from "./favorites-tab";
import TemplatesTab from "./templates-tab";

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
  const [activeTab, setActiveTab] = useState<"recents" | "favorites" | "templates">("recents");
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [templatesCount, setTemplatesCount] = useState(0);

  const fetchCounts = async () => {
    try {
      // Fetch favorites
      const favRes = await fetch("/api/favorites");
      if (favRes.ok) {
        const favs = await favRes.json();
        setFavoritesCount(favs.length);
      }
      
      // Fetch templates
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

    // Listen to custom window refresh events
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

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Tab Switcher */}
      <div className="px-4 py-2 border-b border-zinc-200/50 bg-[#f9f9f8]/60">
        <div className="flex p-0.5 bg-zinc-200/55 rounded-full select-none">
          <button
            onClick={() => setActiveTab("recents")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-all cursor-pointer ${
              activeTab === "recents"
                ? "bg-white text-zinc-900 shadow-3xs"
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Recents
          </button>
          
          <button
            onClick={() => setActiveTab("favorites")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-all relative cursor-pointer ${
              activeTab === "favorites"
                ? "bg-white text-zinc-900 shadow-3xs"
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            Favs
            {favoritesCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-rose-500 text-[8px] font-extrabold text-white rounded-full leading-none shadow-2xs font-mono scale-90 border border-white">
                {favoritesCount}
              </span>
            )}
          </button>
          
          <button
            onClick={() => setActiveTab("templates")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-all relative cursor-pointer ${
              activeTab === "templates"
                ? "bg-white text-zinc-900 shadow-3xs"
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            <Copy className="w-3.5 h-3.5" />
            Templates
            {templatesCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-indigo-500 text-[8px] font-extrabold text-white rounded-full leading-none shadow-2xs font-mono scale-90 border border-white">
                {templatesCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Render active panel */}
      {activeTab === "recents" && (
        <div className="flex-1 overflow-y-auto px-4 py-2.5 space-y-1.5 scrollbar-thin scrollbar-thumb-zinc-200 scrollbar-track-transparent bg-[#f9f9f8]">
          {conversations && conversations.length > 0 ? (
            conversations.map((conv) => {
              const isActive = pathname === `/dashboard/c/${conv.id}`;
              return (
                <Link
                  key={conv.id}
                  href={`/dashboard/c/${conv.id}`}
                  className={`block px-3.5 py-2.5 rounded-xl text-xs transition-all truncate font-bold ${
                    isActive
                      ? "bg-white text-zinc-900 shadow-xs border border-zinc-250/70"
                      : "text-zinc-650 hover:text-zinc-900 hover:bg-zinc-200/30 border border-transparent"
                  }`}
                >
                  {conv.title}
                </Link>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center select-none">
              <p className="text-zinc-400 text-xs font-semibold">No translation history yet</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "favorites" && <FavoritesTab />}
      
      {activeTab === "templates" && <TemplatesTab />}
    </div>
  );
}
