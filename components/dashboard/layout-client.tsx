"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Plus, LogOut, Search, PanelLeft, Download } from "lucide-react";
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
  paymentGatewayCustomerId?: string | null;
  tier: string;
  conversations: Conversation[];
  children: React.ReactNode;
}

export default function DashboardLayoutClient({
  initials,
  capitalizedName,
  displayTier,
  paymentGatewayCustomerId,
  tier,
  conversations,
  children,
}: LayoutClientProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Filter conversations dynamically
  const filteredConversations = searchQuery.trim()
    ? conversations.filter((c) =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : conversations;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-background text-foreground font-sans antialiased">
      {/* Left Sidebar */}
      <aside
        className={cn(
          "shrink-0 border-b-2 md:border-b-0 md:border-r-2 border-border bg-card sticky top-0 flex flex-col justify-between transition-all duration-300 md:h-screen w-full",
          isCollapsed ? "md:w-16" : "md:w-80"
        )}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Sidebar Brand Header */}
          <div className="p-5 flex items-center justify-between border-b-2 border-border">
            {!isCollapsed ? (
              <Link href="/" className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary border-2 border-border flex items-center justify-center shadow-neo">
                  <Sparkles className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-extrabold text-sm tracking-tight text-foreground">
                  {process.env.NEXT_PUBLIC_APP_NAME}
                </span>
              </Link>
            ) : (
              <Link href="/" className="w-8 h-8 rounded-lg bg-primary border-2 border-border flex items-center justify-center shadow-neo mx-auto">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </Link>
            )}

            <div className={cn("flex items-center gap-1.5 text-muted-foreground", isCollapsed && "flex-col mt-4 w-full items-center")}>
              {!isCollapsed && isSearchOpen && (
                <input
                  type="text"
                  placeholder="Search chats..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-2 py-1 bg-muted border-2 border-border rounded-md text-[10px] focus:outline-none w-28 animate-scale-up"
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
                className="rounded-md shrink-0 text-muted-foreground hover:text-foreground"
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
                "w-full flex items-center justify-center gap-2 font-bold"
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
        <div className={cn("p-4 border-t-2 border-border bg-muted/20 flex justify-between gap-3", isCollapsed ? "flex-col items-center" : "items-center")}>
          {!isCollapsed ? (
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-full bg-primary border-2 border-border flex items-center justify-center text-xs font-black text-primary-foreground shadow-sm shrink-0">
                {initials}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-foreground truncate leading-none mb-1">
                  {capitalizedName}
                </span>
                <span className="text-[10px] text-muted-foreground font-semibold truncate leading-none">
                  {displayTier}
                </span>
                {paymentGatewayCustomerId && tier !== "free" && (
                  <BillingLink
                    customerId={paymentGatewayCustomerId}
                    tier={tier}
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary border-2 border-border flex items-center justify-center text-xs font-black text-primary-foreground shadow-sm shrink-0" title={capitalizedName}>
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
        {children}
      </main>
    </div>
  );
}
