"use client";

import React, { useState, useEffect } from "react";
import {
  Bell,
  X,
  ShieldAlert,
  Zap,
  Calendar,
  Inbox,
  Trash2,
  CheckCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface NotificationItem {
  id: string;
  type: "limit" | "streak" | "billing" | "system";
  message: string;
  timestamp: string;
  read: boolean;
}

export default function NotificationBell({
  className,
}: {
  alignDirection?: "down" | "up";
  className?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [now, setNow] = useState<number>(0);

  // Load from localStorage on mount
  useEffect(() => {
    const loadNotifications = () => {
      const stored = localStorage.getItem("mms_notifications");
      if (stored) {
        try {
          setNotifications(JSON.parse(stored));
        } catch (e) {
          console.error("Failed to parse notifications:", e);
        }
      }
    };

    loadNotifications();

    // Listen for custom dispatch to push new notifications
    const handleNewNotification = (e: Event) => {
      const customEvent = e as CustomEvent<
        Omit<NotificationItem, "id" | "timestamp" | "read">
      >;
      const details = customEvent.detail;
      if (!details) return;

      const newItem: NotificationItem = {
        id: Math.random().toString(36).substring(2, 9),
        type: details.type,
        message: details.message,
        timestamp: new Date().toISOString(),
        read: false,
      };

      setNotifications((prev) => {
        const updated = [newItem, ...prev].slice(0, 30);
        localStorage.setItem("mms_notifications", JSON.stringify(updated));
        return updated;
      });
    };

    window.addEventListener("push-notification", handleNewNotification);

    setNow(Date.now());
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => {
      window.removeEventListener("push-notification", handleNewNotification);
      clearInterval(interval);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const displayedNotifications =
    filter === "unread" ? notifications.filter((n) => !n.read) : notifications;

  const markAllAsRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    localStorage.setItem("mms_notifications", JSON.stringify(updated));
  };

  const markAsRead = (id: string) => {
    const updated = notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n,
    );
    setNotifications(updated);
    localStorage.setItem("mms_notifications", JSON.stringify(updated));
  };

  const deleteNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = notifications.filter((n) => n.id !== id);
    setNotifications(updated);
    localStorage.setItem("mms_notifications", JSON.stringify(updated));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    localStorage.removeItem("mms_notifications");
  };

  const formatTime = (isoString: string) => {
    if (!now) return "Just now";
    const date = new Date(isoString);
    const diffMs = now - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const getIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "limit":
        return <ShieldAlert className="w-4.5 h-4.5 text-rose-500" />;
      case "streak":
        return <Zap className="w-4.5 h-4.5 text-amber-500 fill-amber-500" />;
      case "billing":
        return <Calendar className="w-4.5 h-4.5 text-primary" />;
      default:
        return <Bell className="w-4.5 h-4.5 text-indigo-500" />;
    }
  };

  return (
    <>
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md shrink-0 transition-colors cursor-pointer relative size-8 flex items-center justify-center",
          isOpen && "text-foreground bg-muted",
          className,
        )}
        title="Notifications"
        type="button"
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-card shadow-xs" />
        )}
      </button>

      {/* Large Beautiful Notifications Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-2xl md:max-w-3xl p-0 overflow-hidden bg-card border-2 border-border shadow-neo-lg rounded-xl select-none">
          {/* Header */}
          <div className="p-6 pb-4 border-b border-border bg-card">
            <DialogHeader className="gap-1 text-left">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-primary/10 border border-primary/20 rounded-xl text-primary shadow-xs">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="flex-col flex gap-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <DialogTitle className="text-lg font-bold text-foreground leading-none">
                      Notifications Hub
                    </DialogTitle>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 text-[10px] font-extrabold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 rounded-full">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <DialogDescription className="text-sm text-muted-foreground font-normal mt-0.5 leading-none">
                    Stay updated on your daily usage, streak milestones, and
                    account alerts.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            {/* Filter & Actions Bar */}
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/40">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className={cn(
                    "px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer",
                    filter === "all"
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted",
                  )}
                >
                  All ({notifications.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("unread")}
                  className={cn(
                    "px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1",
                    filter === "unread"
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted",
                  )}
                >
                  Unread
                  {unreadCount > 0 && (
                    <span className="size-1.5 rounded-full bg-rose-500" />
                  )}
                </button>
              </div>

              {notifications.length > 0 && (
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={markAllAsRead}
                      className="text-xs font-bold h-7 px-2.5 text-muted-foreground hover:text-foreground flex items-center gap-1.5"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAllNotifications}
                    className="text-xs font-bold h-7 px-2 text-muted-foreground hover:text-destructive flex items-center gap-1"
                    title="Clear all notifications"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* List Content */}
          <div className="overflow-y-auto divide-y divide-border/40 p-3.5">
            {displayedNotifications.length > 0 ? (
              displayedNotifications.map((item) => (
                <div
                  key={item.id}
                  onClick={() => !item.read && markAsRead(item.id)}
                  className={cn(
                    "flex items-start gap-4 p-4 rounded-xl transition-all text-xs relative group cursor-pointer",
                    !item.read
                      ? "bg-primary/5 hover:bg-primary/10 border border-primary/15 font-semibold"
                      : "hover:bg-muted/60 text-muted-foreground",
                  )}
                >
                  {/* Type Icon */}
                  <div className="p-2 border border-border rounded-xl bg-card shadow-xs shrink-0 mt-0.5">
                    {getIcon(item.type)}
                  </div>

                  {/* Message & Meta */}
                  <div className="flex-1 pr-6 min-w-0">
                    <p
                      className={cn(
                        "leading-relaxed text-xs",
                        !item.read
                          ? "text-foreground font-semibold"
                          : "text-foreground/80 font-normal",
                      )}
                    >
                      {item.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[10px] text-muted-foreground/80 font-medium font-sans">
                        {formatTime(item.timestamp)}
                      </span>
                      {!item.read && (
                        <span className="size-1.5 rounded-full bg-primary" />
                      )}
                    </div>
                  </div>

                  {/* Delete button */}
                  <button
                    onClick={(e) => deleteNotification(item.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-all cursor-pointer shrink-0"
                    title="Dismiss"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center pt-12 pb-24 px-4 text-center select-none">
                <div className="w-12 h-12 rounded-2xl bg-muted/60 border border-border flex items-center justify-center text-muted-foreground/60 mb-3 shadow-xs">
                  <Inbox className="w-6 h-6" />
                </div>
                <p className="text-foreground text-base font-bold leading-none">
                  {filter === "unread"
                    ? "No unread notifications!"
                    : "Your inbox is sparkling clean!"}
                </p>
                <p className="text-muted-foreground text-sm font-normal mt-1.25 leading-none">
                  {filter === "unread"
                    ? "Hurray! You're all caught up on your alerts."
                    : "You'll see updates about your usage & streaks here."}
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
