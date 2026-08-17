"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Plus,
  LogOut,
  Search,
  PanelLeft,
  Download,
  Menu,
  Crown,
} from "lucide-react";
import Logo from "@/components/ui/logo";
import { signOut } from "@/app/login/actions";
import SidebarPanel from "./sidebar-panel";
import BillingLink from "./billing-link";
import SidebarSettings from "./sidebar-settings";
import SearchModal from "../modals/search";
import UsageBar from "./usage-bar";
import NotificationBell from "./notification-bell";
import { type StreakData } from "../shared/streak-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface Conversation {
  id: string;
  title: string;
  created_at: string;
}

interface LayoutClientProps {
  initials: string;
  capitalizedName: string;
  avatarUrl?: string | null;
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
  avatarUrl,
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

  const isPro = tier?.toLowerCase() !== "free" && Boolean(tier);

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
          "fixed inset-y-0 left-0 z-50 flex flex-col justify-between border-r border-border h-full w-64 transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:h-screen shrink-0",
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
                <Link href="/" className="flex items-center">
                  <Logo className="h-11 w-auto" />
                </Link>
                <div className="flex items-center gap-3.5 text-muted-foreground md:-mt-1.25">
                  <Button
                    variant="ghost"
                    onClick={() => setIsSearchOpen(true)}
                    className="shrink-0 text-muted-foreground hover:text-primary hover:bg-transparent p-0 h-fit"
                    title="Search Chats (Cmd+K)"
                  >
                    <Search className="size-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setIsCollapsed(true)}
                    className="shrink-0 text-muted-foreground hover:text-primary hover:bg-transparent hidden md:inline-flex p-0 h-fit"
                    title="Toggle Sidebar"
                  >
                    <PanelLeft className="size-5" />
                  </Button>
                </div>
              </>
            ) : (
              <Button
                variant="ghost"
                onClick={() => setIsCollapsed(false)}
                className="rounded-md shrink-0 text-muted-foreground hover:text-primary w-10 h-10 mb-2 md:-mt-1"
              >
                <PanelLeft className="size-5.5" />
              </Button>
            )}
          </div>

          {/* New Chat Button */}
          <div
            className={cn(
              "px-3 pt-4",
              isCollapsed && "pt-0 pb-2 px-2 flex justify-center",
            )}
          >
            {isCollapsed ? (
              <div className="relative group/tooltip">
                <Link
                  href="/dashboard"
                  className="w-10 h-10 rounded-full bg-primary flex items-center justify-center transition-all shadow-sm text-white dark:text-black"
                >
                  <Plus className="w-5 h-5" />
                </Link>
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-1.5 bg-zinc-950 text-white text-xs font-bold rounded-md shadow-lg opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all whitespace-nowrap z-100 flex items-center gap-2">
                  New chat{" "}
                  <span className="text-white/50 font-sans text-[10px]">
                    Ctrl+⇧+O
                  </span>
                </div>
              </div>
            ) : (
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "w-full flex items-center justify-center gap-1.5 text-base font-bold rounded-sm",
                )}
              >
                <Plus className="w-4 h-4" strokeWidth={2.5} />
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
        <div className={cn("px-3 pb-4", isCollapsed && "hidden")}>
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
              {avatarUrl ? (
                <div className="size-8 rounded-full overflow-hidden border border-primary/50 aspect-square shrink-0 shadow-sm bg-muted flex items-center justify-center">
                  <Image
                    src={avatarUrl}
                    alt={capitalizedName}
                    width={48}
                    height={48}
                    className="size-full object-cover rounded-full aspect-square"
                  />
                </div>
              ) : (
                <div className="size-8 rounded-full bg-primary border border-border flex items-center justify-center text-xs font-black text-primary-foreground shadow-sm shrink-0 aspect-square">
                  {initials}
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5 min-w-0 mb-px">
                  <span className="text-sm font-bold text-foreground truncate leading-none">
                    {capitalizedName}
                  </span>
                  {isPro && (
                    <span
                      title={`${tier.charAt(0).toUpperCase() + tier.slice(1)} Pro Member`}
                      className="inline-flex items-center justify-center shrink-0"
                    >
                      <Crown className="w-3.25 h-3.25 text-amber-500 fill-amber-500" />
                    </span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground font-semibold truncate leading-none">
                  {displayTier}
                </span>
                {tier !== "free" && <BillingLink tier={tier} />}
              </div>
            </div>
          ) : (
            <div className="relative group/tooltip flex justify-center w-full">
              {avatarUrl ? (
                <div className="size-8 rounded-full overflow-hidden border border-primary/50 aspect-square shrink-0 shadow-sm bg-muted flex items-center justify-center">
                  <Image
                    src={avatarUrl}
                    alt={capitalizedName}
                    width={48}
                    height={48}
                    className="size-full object-cover rounded-full aspect-square"
                  />
                </div>
              ) : (
                <div
                  className="size-8 rounded-full bg-primary border border-border flex items-center justify-center text-xs font-black text-primary-foreground shadow-sm shrink-0 aspect-square"
                  title={capitalizedName}
                >
                  {initials}
                </div>
              )}
              {isPro && (
                <span
                  className="absolute -top-1 -right-0.5 bg-amber-500 text-white rounded-full p-0.5 shadow-sm border border-background"
                  title={`${tier.charAt(0).toUpperCase() + tier.slice(1)} Pro Member`}
                >
                  <Crown className="w-2.5 h-2.5 fill-current" />
                </span>
              )}
              <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-1.5 bg-zinc-950 text-white text-xs font-bold rounded-md shadow-lg opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all whitespace-nowrap z-100 flex items-center gap-1.5">
                <span>{capitalizedName}</span>
                {isPro && (
                  <Crown className="w-3 h-3 text-amber-400 fill-amber-400" />
                )}
              </div>
            </div>
          )}

          <div
            className={cn(
              "flex items-center gap-1 sm:gap-1.5 shrink-0",
              isCollapsed && "flex-col gap-3",
            )}
          >
            {/* Collapsed actions vs Expanded actions */}
            {isCollapsed ? (
              <div className="flex flex-col items-center gap-1.5 w-full">
                <div className="relative group/tooltip flex justify-center w-full">
                  <SidebarSettings className="size-8 rounded-md" />
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-1.5 bg-zinc-950 text-white text-xs font-bold rounded-md shadow-lg opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all whitespace-nowrap z-100">
                    Settings
                  </div>
                </div>

                <div className="relative group/tooltip flex justify-center w-full">
                  <NotificationBell className="size-8 rounded-md" />
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-1.5 bg-zinc-950 text-white text-xs font-bold rounded-md shadow-lg opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all whitespace-nowrap z-100">
                    Notifications
                  </div>
                </div>

                <div className="relative group/tooltip flex justify-center w-full">
                  <form action={signOut} className="w-full flex justify-center">
                    <button
                      type="submit"
                      className="p-2 text-muted-foreground hover:text-rose-500 hover:bg-muted rounded-md shrink-0 transition-colors cursor-pointer size-8 flex items-center justify-center"
                      title="Sign Out"
                    >
                      <LogOut className="size-4" />
                    </button>
                  </form>
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-1.5 bg-zinc-950 text-white text-xs font-bold rounded-md shadow-lg opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all whitespace-nowrap z-100">
                    Sign Out
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <NotificationBell />
                <SidebarSettings />
                <form action={signOut} className="inline-flex items-center">
                  <button
                    type="submit"
                    className="p-2 text-muted-foreground hover:text-rose-500 hover:bg-muted rounded-md shrink-0 transition-colors cursor-pointer size-8 flex items-center justify-center"
                    title="Sign Out"
                  >
                    <LogOut className="size-4" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col md:h-screen md:overflow-y-auto bg-background">
        {/* Mobile Header Bar */}
        <header className="md:hidden flex items-center justify-between border-b border-border px-4 py-3 sticky top-0 z-30 shadow-neo-sm">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="p-1.5 hover:bg-neutral-50 rounded-md border border-border text-foreground cursor-pointer shrink-0"
            title="Open Sidebar"
          >
            <Menu className="w-4 h-4" />
          </button>
          <Link href="/" className="flex items-center">
            <Logo className="h-7 w-auto" />
          </Link>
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
