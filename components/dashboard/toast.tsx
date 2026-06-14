"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from "lucide-react";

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
    action?: { label: string; onClick: () => void }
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
      action?: { label: string; onClick: () => void }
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
    [dismissToast]
  );

  const getIcon = (type: ToastType) => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />;
      case "error":
        return <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />;
      case "warning":
        return <AlertTriangle className="w-4.5 h-4.5 text-amber-500 shrink-0" />;
      case "info":
      default:
        return <Info className="w-4.5 h-4.5 text-indigo-500 shrink-0" />;
    }
  };

  const getBorderColor = (type: ToastType) => {
    switch (type) {
      case "success":
        return "border-emerald-200/50 bg-white/95 shadow-emerald-100/10";
      case "error":
        return "border-rose-200/50 bg-white/95 shadow-rose-100/10";
      case "warning":
        return "border-amber-200/50 bg-white/95 shadow-amber-100/10";
      case "info":
      default:
        return "border-zinc-200/60 bg-white/95 shadow-zinc-150/10";
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* Toast Container */}
      <div className="fixed bottom-6 right-6 z-9999 flex flex-col gap-3 max-w-sm w-full select-none pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 p-4 border rounded-2xl shadow-lg backdrop-blur-md transition-all duration-300 transform translate-y-0 opacity-100 animate-slide-in-right ${getBorderColor(
              toast.type
            )}`}
          >
            {getIcon(toast.type)}
            <div className="flex-1 text-xs font-semibold text-zinc-750 leading-relaxed wrap-break-word">
              {toast.message}
            </div>
            {toast.action && (
              <button
                onClick={() => {
                  toast.action!.onClick();
                  dismissToast(toast.id);
                }}
                className="px-2.5 py-1 rounded bg-violet-650 hover:bg-violet-750 text-[10px] font-black text-white uppercase border border-border/10 cursor-pointer transition-colors shrink-0"
              >
                {toast.action.label}
              </button>
            )}
            <button
              onClick={() => dismissToast(toast.id)}
              className="p-0.5 text-zinc-400 hover:text-zinc-650 hover:bg-zinc-100 rounded-full transition-all shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
