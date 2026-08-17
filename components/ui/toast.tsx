"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  showToast: (
    message: string,
    type?: ToastType,
    duration?: number,
    action?: { label: string; onClick: () => void },
  ) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (
      message: string,
      type: ToastType = "info",
      duration = 4000,
      action?: { label: string; onClick: () => void },
    ) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newToast: ToastMessage = { id, message, type, duration, action };

      setToasts((prev) => {
        // Keep max 3 toasts visible at once
        const next = [...prev, newToast];
        if (next.length > 3) {
          return next.slice(next.length - 3);
        }
        return next;
      });

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
    },
    [dismissToast],
  );

  const getIcon = (type: ToastType) => {
    switch (type) {
      case "success":
        return (
          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
        );
      case "error":
        return <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />;
      case "warning":
        return (
          <AlertTriangle className="w-4.5 h-4.5 text-amber-500 shrink-0" />
        );
      case "info":
      default:
        return <Info className="w-4.5 h-4.5 text-primary shrink-0" />;
    }
  };

  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case "success":
        return "border-emerald-500/30 bg-card/95 text-foreground shadow-emerald-500/5";
      case "error":
        return "border-rose-500/30 bg-card/95 text-foreground shadow-rose-500/5";
      case "warning":
        return "border-amber-500/30 bg-card/95 text-foreground shadow-amber-500/5";
      case "info":
      default:
        return "border-border/80 bg-card/95 text-foreground shadow-neo";
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Toast Container */}
      <div className="fixed bottom-6 right-6 z-9999 flex flex-col gap-3 max-w-fit w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex items-center gap-3 p-3 px-4 border rounded-lg shadow-lg backdrop-blur-md transition-all duration-300 transform translate-y-0 opacity-100 animate-slide-in-right",
              getToastStyles(toast.type),
            )}
          >
            {getIcon(toast.type)}
            <div className="flex-1 text-sm md:text-base font-medium text-foreground leading-none wrap-break-word">
              {toast.message}
            </div>
            {toast.action && (
              <button
                onClick={() => {
                  toast.action!.onClick();
                  dismissToast(toast.id);
                }}
                className="px-2.5 py-1 rounded-lg bg-primary hover:bg-primary/90 text-xs font-black text-primary-foreground uppercase border border-primary/20 cursor-pointer transition-colors shrink-0"
              >
                {toast.action.label}
              </button>
            )}
            <button
              onClick={() => dismissToast(toast.id)}
              className="p-1 text-foreground bg-muted/50 hover:bg-muted/90 rounded-full transition-all shrink-0 cursor-pointer"
            >
              <X className="w-3.75 h-3.75 stroke-2" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
