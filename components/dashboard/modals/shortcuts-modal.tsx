"use client";

import React, { useState, useEffect } from "react";
import { X, Keyboard } from "lucide-react";

export default function ShortcutsModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => {
      setIsOpen((prev) => !prev);
    };

    const handleClose = () => {
      setIsOpen(false);
    };

    window.addEventListener("toggle-shortcuts", handleToggle);
    window.addEventListener("close-shortcuts", handleClose);

    return () => {
      window.removeEventListener("toggle-shortcuts", handleToggle);
      window.removeEventListener("close-shortcuts", handleClose);
    };
  }, []);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const shortcutList = [
    { keys: ["Ctrl", "Enter"], desc: "Submit transformation" },
    { keys: ["Ctrl", "N"], desc: "New transformation (Go to dashboard)" },
    { keys: ["Ctrl", "K"], desc: "Focus search in sidebar" },
    { keys: ["Escape"], desc: "Close modal / Cancel editing" },
    { keys: ["?"], desc: "Toggle keyboard shortcuts help" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in select-none">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-zinc-950/45 backdrop-blur-md transition-opacity duration-300"
        onClick={() => setIsOpen(false)}
      />

      {/* Container */}
      <div className="relative w-full max-w-md bg-white border-2 border-border shadow-neo rounded-2xl p-6 flex flex-col transform scale-100 transition-all duration-350 ease-out animate-scale-up text-foreground">
        {/* Close */}
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg border-2 border-transparent hover:border-border transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="mb-5 flex items-center gap-3">
          <div className="p-2 bg-violet-50 border-2 border-border rounded-xl text-violet-650 shadow-3xs">
            <Keyboard className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-foreground">
              Keyboard Shortcuts
            </h3>
            <p className="text-[10px] text-muted-foreground font-bold">
              Speed up your transformation workflow with hotkeys.
            </p>
          </div>
        </div>

        {/* Shortcuts Table */}
        <div className="divide-y-2 divide-border/10 border-2 border-border rounded-xl overflow-hidden shadow-3xs bg-card">
          {shortcutList.map((sc, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-3 text-xs bg-white font-bold"
            >
              <span className="text-muted-foreground">{sc.desc}</span>
              <div className="flex items-center gap-1">
                {sc.keys.map((k, kIdx) => (
                  <React.Fragment key={kIdx}>
                    {kIdx > 0 && (
                      <span className="text-muted-foreground/60 text-[10px]">
                        +
                      </span>
                    )}
                    <kbd className="px-1.5 py-0.5 bg-muted border border-border rounded font-mono text-[9px] shadow-3xs">
                      {k}
                    </kbd>
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
