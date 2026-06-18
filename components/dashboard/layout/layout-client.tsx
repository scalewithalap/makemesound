"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  Plus,
  LogOut,
  Search,
  PanelLeft,
  Download,
  Menu,
} from "lucide-react";
import { signOut } from "@/app/login/actions";
import SidebarPanel from "./sidebar-panel";
import BillingLink from "./billing-link";
import SidebarSettings from "./sidebar-settings";
import SearchModal from "../modals/search-modal";
import UsageBar from "./usage-bar";
import NotificationBell from "./notification-bell";
import { type StreakData } from "../shared/streak-badge";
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
  dailyUsed: number;
  dailyLimit: number;
  maxChars: number;
  streakData: StreakData | null;
  children: React.ReactNode;
}

export default function DashboardLayoutClient({
  initials,
  capitalizedName,
  displayTier,
  tier,
  conversations,
  dailyUsed,
  dailyLimit,
  maxChars,
  streakData,
  children,
}: LayoutClientProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [currentDailyUsed, setCurrentDailyUsed] = useState(dailyUsed);

  // Sync dailyUsed
  useEffect(() => {
    setCurrentDailyUsed(dailyUsed);
  }, [dailyUsed]);

  // Listen for usage increment from Workspace
  useEffect(() => {
    const handleIncrement = () => {
      setCurrentDailyUsed((prev) => prev + 1);
    };
    window.addEventListener("increment-usage", handleIncrement);
    return () => window.removeEventListener("increment-usage", handleIncrement);
  }, []);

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
    return () =>
      window.removeEventListener("trigger-search", handleTriggerSearch);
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
          "fixed inset-y-0 left-0 z-50 flex flex-col justify-between bg-card border-r border-border h-full w-64 transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:h-screen shrink-0",
          isMobileOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "md:w-14" : "md:w-[18rem]",
        )}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Sidebar Brand Header */}
          <div
            className={cn(
              "p-4 flex",
              isCollapsed
                ? "flex-col items-center pt-5"
                : "items-center justify-between border-b border-border",
            )}
          >
            {!isCollapsed ? (
              <>
                <Link href="/" className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-primary border border-border flex items-center justify-center shadow-neo">
                    <Sparkles className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <span className="font-extrabold text-sm text-foreground">
                    {process.env.NEXT_PUBLIC_APP_NAME}
                  </span>
                </Link>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setIsSearchOpen(true)}
                    className="rounded-md shrink-0 text-muted-foreground hover:text-foreground"
                    title="Search Chats (Cmd+K)"
                  >
                    <Search className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setIsCollapsed(true)}
                    className="rounded-md shrink-0 text-muted-foreground hover:text-foreground hidden md:inline-flex"
                    title="Toggle Sidebar"
                  >
                    <PanelLeft className="w-4 h-4" />
                  </Button>
                </div>
              </>
            ) : (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsCollapsed(false)}
                className="rounded-md shrink-0 text-muted-foreground hover:text-foreground w-10 h-10 mb-2"
              >
                <PanelLeft className="w-5 h-5" />
              </Button>
            )}
          </div>

          {/* New Chat Button */}
          <div
            className={cn(
              "p-4",
              isCollapsed && "pt-0 pb-2 px-2 flex justify-center",
            )}
          >
            {isCollapsed ? (
              <div className="relative group/tooltip">
                <Link
                  href="/dashboard"
                  className="w-10 h-10 rounded-full bg-primary flex items-center justify-center transition-all hover:opacity-90 shadow-sm"
                >
                  <Plus className="w-5 h-5 text-white" />
                </Link>
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-1.5 bg-zinc-950 text-white text-xs font-bold rounded-md shadow-lg opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all whitespace-nowrap z-100 flex items-center gap-2">
                  New chat{" "}
                  <span className="text-white/50 font-mono text-[10px]">
                    Ctrl+⇧+O
                  </span>
                </div>
              </div>
            ) : (
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "w-full flex items-center justify-center gap-2 font-bold border-2 border-border shadow-neo-sm hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-transform",
                )}
              >
                <Plus className="w-4 h-4" />
                New Transformation
              </Link>
            )}
          </div>

          {/* Sidebar tabs switcher panel (Recents, Favorites, Templates) */}
          <div className="flex-1 min-h-0 flex flex-col">
            <SidebarPanel
              conversations={conversations}
              isCollapsed={isCollapsed}
            />
          </div>
        </div>

        {/* Usage Bar positioned at the bottom of the sidebar area, above profile */}
        <div className={cn("px-4 pb-4 bg-card", isCollapsed && "hidden")}>
          <UsageBar
            tier={tier}
            dailyUsed={currentDailyUsed}
            dailyLimit={dailyLimit}
            maxChars={maxChars}
            streakData={streakData}
          />
        </div>

        {/* User profile section at bottom */}
        <div
          className={cn(
            "p-4 border-t border-border bg-muted/20 flex justify-between gap-3",
            isCollapsed ? "flex-col items-center" : "items-center",
          )}
        >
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
                {tier !== "free" && <BillingLink tier={tier} />}
              </div>
            </div>
          ) : (
            <div
              className="w-8 h-8 rounded-full bg-primary border border-border flex items-center justify-center text-xs font-black text-primary-foreground shadow-sm shrink-0"
              title={capitalizedName}
            >
              {initials}
            </div>
          )}

          <div
            className={cn(
              "flex items-center gap-1 sm:gap-1.5 shrink-0",
              isCollapsed && "flex-col mt-4 gap-3",
            )}
          >
            {/* Briefcase Icon when collapsed replacing standard icons if needed or just styling standard icons */}
            {isCollapsed ? (
              <div className="relative group/tooltip flex justify-center w-full">
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-10 h-10 rounded-lg text-muted-foreground hover:text-foreground border border-transparent hover:bg-muted/50"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  </svg>
                </Button>
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-1.5 bg-zinc-950 text-white text-xs font-bold rounded-md shadow-lg opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all whitespace-nowrap z-100">
                  Workspace
                </div>
              </div>
            ) : (
              <>
                <NotificationBell alignDirection="up" />
                <SidebarSettings />
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="text-muted-foreground hover:text-foreground rounded-md shrink-0 hidden sm:inline-flex"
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
              </>
            )}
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
          <span className="font-extrabold text-xs text-foreground flex items-center gap-1.5 uppercase">
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
            {process.env.NEXT_PUBLIC_APP_NAME}
          </span>
          <div className="w-8" /> {/* Spacer */}
        </header>

        {children}
      </main>

      {/* Global Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        conversations={conversations}
      />
    </div>
  );
}
