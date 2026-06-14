"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Plus, LogOut, Search, PanelLeft, Download, Menu } from "lucide-react";
import { signOut } from "@/app/login/actions";
import SidebarPanel from "./sidebar-panel";
import BillingLink from "./billing-link";
import SidebarSettings from "./sidebar-settings";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Conversation {
  id: string;
  title: string;
  created_at: string;
}

interface LayoutClientProps {
  initials: string;
  capitalizedName: string;
  displayTier: string;
  tier: string;
  conversations: Conversation[];
  children: React.ReactNode;
}

export default function DashboardLayoutClient({
  initials,
  capitalizedName,
  displayTier,
  tier,
  conversations,
  children,
}: LayoutClientProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Filter conversations dynamically
  const filteredConversations = searchQuery.trim()
    ? conversations.filter((c) =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : conversations;

  // Close mobile sidebar on route changes
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  // Close mobile sidebar on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Listen to custom search activation shortcuts
  useEffect(() => {
    const handleTriggerSearch = () => {
      setIsSearchOpen(true);
    };
    window.addEventListener("trigger-search", handleTriggerSearch);
    return () => window.removeEventListener("trigger-search", handleTriggerSearch);
  }, []);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-background text-foreground font-sans antialiased">
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-950/45 backdrop-blur-xs md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col justify-between bg-card border-r border-border h-full w-72 transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:h-screen shrink-0",
          isMobileOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "md:w-16" : "md:w-80"
        )}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Sidebar Brand Header */}
          <div className="p-5 flex items-center justify-between border-b border-border">
            {!isCollapsed ? (
              <Link href="/" className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary border border-border flex items-center justify-center shadow-neo">
                  <Sparkles className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-extrabold text-sm tracking-tight text-foreground">
                  {process.env.NEXT_PUBLIC_APP_NAME}
                </span>
              </Link>
            ) : (
              <Link href="/" className="w-8 h-8 rounded-lg bg-primary border border-border flex items-center justify-center shadow-neo mx-auto">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </Link>
            )}

            <div className={cn("flex items-center gap-1.5 text-muted-foreground", isCollapsed && "flex-col mt-4 w-full items-center")}>
              {!isCollapsed && isSearchOpen && (
                <input
                  id="sidebar-search-input"
                  type="text"
                  placeholder="Search chats..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-2 py-1 bg-muted border border-border rounded-lg text-[10px] focus:outline-none w-28 animate-scale-up"
                  autoFocus
                />
              )}
              {!isCollapsed && (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  className="rounded-md shrink-0 text-muted-foreground hover:text-foreground"
                  title="Search Chats"
                >
                  <Search className="w-4 h-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => {
                  setIsCollapsed(!isCollapsed);
                  if (!isCollapsed) {
                    setIsSearchOpen(false);
                    setSearchQuery("");
                  }
                }}
                className="rounded-md shrink-0 text-muted-foreground hover:text-foreground hidden md:inline-flex"
                title="Toggle Sidebar"
              >
                <PanelLeft className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* New Chat Button */}
          <div className="p-4">
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ variant: "default", size: isCollapsed ? "icon-xs" : "default" }),
                "w-full flex items-center justify-center gap-2 font-bold border-2 border-border shadow-neo-sm hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-transform"
              )}
              title="New Translation"
            >
              <Plus className="w-4 h-4" />
              {!isCollapsed && "New Translation"}
            </Link>
          </div>

          {/* Sidebar tabs switcher panel (Recents, Favorites, Templates) */}
          <div className={cn("flex-1 min-h-0", isCollapsed && "md:hidden")}>
            <SidebarPanel conversations={filteredConversations} />
          </div>
        </div>

        {/* User profile section at bottom */}
        <div className={cn("p-4 border-t border-border bg-muted/20 flex justify-between gap-3", isCollapsed ? "flex-col items-center" : "items-center")}>
          {!isCollapsed ? (
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-full bg-primary border border-border flex items-center justify-center text-xs font-black text-primary-foreground shadow-sm shrink-0">
                {initials}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-foreground truncate leading-none mb-1">
                  {capitalizedName}
                </span>
                <span className="text-[10px] text-muted-foreground font-semibold truncate leading-none">
                  {displayTier}
                </span>
                {tier !== "free" && (
                  <BillingLink
                    tier={tier}
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary border border-border flex items-center justify-center text-xs font-black text-primary-foreground shadow-sm shrink-0" title={capitalizedName}>
              {initials}
            </div>
          )}

          <div className={cn("flex items-center gap-1.5 shrink-0", isCollapsed && "flex-col mt-2")}>
            {!isCollapsed && <SidebarSettings />}
            <Button
              variant="ghost"
              size="icon-xs"
              className="text-muted-foreground hover:text-foreground rounded-md shrink-0"
              title="Download Desktop App"
            >
              <Download className="w-4 h-4" />
            </Button>
            <form action={signOut}>
              <Button
                type="submit"
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground hover:text-destructive rounded-md shrink-0"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col md:h-screen md:overflow-y-auto bg-background">
        {/* Mobile Header Bar */}
        <header className="md:hidden flex items-center justify-between border-b border-border bg-card px-4 py-3 sticky top-0 z-30 shadow-neo-sm">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="p-1.5 hover:bg-neutral-50 rounded-md border border-border text-foreground cursor-pointer shrink-0"
            title="Open Sidebar"
          >
            <Menu className="w-4 h-4" />
          </button>
          <span className="font-extrabold text-xs tracking-tight text-foreground flex items-center gap-1.5 uppercase">
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
            {process.env.NEXT_PUBLIC_APP_NAME || "Make Me Sound"}
          </span>
          <div className="w-8" /> {/* Spacer */}
        </header>

        {children}
      </main>
    </div>
  );
}
