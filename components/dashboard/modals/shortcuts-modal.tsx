"use client";

import React, { useState, useEffect } from "react";
import { Keyboard } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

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

  // Close on Escape key is automatically handled by the Dialog component!

  if (!isOpen) return null;

  const shortcutList = [
    { keys: ["Ctrl", "Enter"], desc: "Submit transformation" },
    { keys: ["Ctrl", "N"], desc: "New transformation (Go to dashboard)" },
    { keys: ["Ctrl", "K"], desc: "Focus search in sidebar" },
    { keys: ["Escape"], desc: "Close modal / Cancel editing" },
    { keys: ["?"], desc: "Toggle keyboard shortcuts help" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md p-6 bg-card border-2 border-border shadow-neo-lg rounded-xl select-none">
        <DialogHeader className="items-center text-center">
          <div className="mb-2 p-3 bg-primary/10 border-2 border-border rounded-xl text-primary shadow-neo w-fit">
            <Keyboard className="w-6 h-6" />
          </div>
          <DialogTitle className="text-xl font-black">
            Keyboard Shortcuts
          </DialogTitle>
          <DialogDescription className="text-xs">
            Speed up your transformation workflow with hotkeys.
          </DialogDescription>
        </DialogHeader>

        {/* Shortcuts Table */}
        <div className="divide-y-2 divide-border/10 border-2 border-border rounded-xl overflow-hidden shadow-3xs bg-card mt-4">
          {shortcutList.map((sc, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-3 text-xs bg-card font-bold text-foreground"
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
                    <kbd className="px-1.5 py-0.5 bg-muted border border-border rounded font-mono text-[9px] shadow-3xs text-foreground">
                      {k}
                    </kbd>
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
