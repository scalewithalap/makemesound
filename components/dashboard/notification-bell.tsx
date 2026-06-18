"use client";

import React, { useState, useEffect, useRef } from "react";
import { Bell, Check, X, ShieldAlert, Zap, Calendar, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NotificationItem {
  id: string;
  type: "limit" | "streak" | "billing" | "system";
  message: string;
  timestamp: string;
  read: boolean;
}

export default function NotificationBell({
  alignDirection = "down",
}: {
  alignDirection?: "down" | "up";
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [now, setNow] = useState<number>(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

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
      const customEvent = e as CustomEvent<Omit<NotificationItem, "id" | "timestamp" | "read">>;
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
        const updated = [newItem, ...prev].slice(0, 20); // Keep max 20 notifications
        localStorage.setItem("mms_notifications", JSON.stringify(updated));
        return updated;
      });
    };

    window.addEventListener("push-notification", handleNewNotification);
    
    // Check click outside
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    setNow(Date.now());
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 60000);

    return () => {
      window.removeEventListener("push-notification", handleNewNotification);
      document.removeEventListener("mousedown", handleClickOutside);
      clearInterval(interval);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    localStorage.setItem("mms_notifications", JSON.stringify(updated));
  };

  const deleteNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = notifications.filter((n) => n.id !== id);
    setNotifications(updated);
    localStorage.setItem("mms_notifications", JSON.stringify(updated));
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
        return <ShieldAlert className="w-4 h-4 text-rose-500" />;
      case "streak":
        return <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />;
      case "billing":
        return <Calendar className="w-4 h-4 text-violet-650" />;
      default:
        return <Bell className="w-4 h-4 text-indigo-500" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/75 rounded-md shrink-0 transition-colors cursor-pointer relative",
          isOpen && "text-foreground bg-muted/75"
        )}
        title="Notifications"
        type="button"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-card" />
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className={cn(
          "absolute right-0 w-76 bg-white border-2 border-border shadow-neo rounded-xl overflow-hidden z-40 select-none animate-scale-up text-foreground",
          alignDirection === "up" ? "bottom-full mb-2.5" : "mt-2.5"
        )}>
          {/* Header */}
          <div className="flex items-center justify-between p-3.5 border-b-2 border-border bg-card">
            <h4 className="text-xs font-black text-foreground">
              Notifications
            </h4>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-[9px] text-violet-650 hover:text-violet-750 font-black uppercase tracking-wider flex items-center gap-0.5 cursor-pointer"
              >
                <Check className="w-3 h-3" />
                Read all
              </button>
            )}
          </div>

          {/* List Content */}
          <div className="max-h-60 overflow-y-auto divide-y border-b border-border/5">
            {notifications.length > 0 ? (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-start gap-3 p-3 transition-colors text-xs font-bold leading-normal relative group",
                    !item.read ? "bg-violet-50/25 hover:bg-violet-50/40" : "bg-white hover:bg-neutral-50/50"
                  )}
                >
                  <div className="p-1.5 border border-border/20 rounded-lg bg-card mt-0.5 shadow-3xs shrink-0">
                    {getIcon(item.type)}
                  </div>
                  <div className="flex-1 pr-4">
                    <p className={cn("text-zinc-700 leading-normal", !item.read && "text-zinc-950 font-extrabold")}>
                      {item.message}
                    </p>
                    <span className="text-[9px] text-muted-foreground font-semibold font-mono block mt-1">
                      {formatTime(item.timestamp)}
                    </span>
                  </div>

                  {/* Delete individual */}
                  <button
                    onClick={(e) => deleteNotification(item.id, e)}
                    className="absolute right-2 top-3.5 p-1 text-muted-foreground hover:text-foreground hover:bg-neutral-100 rounded-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Dismiss"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                <Inbox className="w-8 h-8 text-muted-foreground/40 mb-2" />
                <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">
                  Your inbox is clean ✨
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
