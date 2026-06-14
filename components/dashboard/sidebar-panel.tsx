"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, Heart, Copy } from "lucide-react";
import FavoritesTab from "./favorites-tab";
import TemplatesTab from "./templates-tab";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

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
  const [activeTab, setActiveTab] = useState<
    "recents" | "favorites" | "templates"
  >("recents");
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
      <div className="px-4 py-2.5 border-b-2 border-border bg-card">
        <Tabs
          value={activeTab}
          onValueChange={(val) =>
            setActiveTab(val as "recents" | "favorites" | "templates")
          }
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
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1 bg-background">
          {conversations && conversations.length > 0 ? (
            conversations.map((conv) => {
              const isActive = pathname === `/dashboard/c/${conv.id}`;
              return (
                <Link
                  key={conv.id}
                  href={`/dashboard/c/${conv.id}`}
                  className={cn(
                    "block px-3 py-2 rounded-md text-xs transition-all truncate font-bold",
                    isActive
                      ? "text-primary bg-transparent"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/30",
                  )}
                >
                  {conv.title}
                </Link>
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
