"use client";

import React, { useState, useEffect } from "react";
import { Keyboard, Command } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface ShortcutItem {
  keys: string[];
  macKeys?: string[];
  desc: string;
}

const SHORTCUT_LIST: ShortcutItem[] = [
  {
    keys: ["Ctrl", "N"],
    macKeys: ["⌘", "N"],
    desc: "Start a new conversation with Sammie AI.",
  },
  {
    keys: ["Alt", "or", "Fn"],
    macKeys: ["fn", "or", "⌥"],
    desc: "Hold to dictate voice message.",
  },
  {
    keys: ["Ctrl", "Enter"],
    macKeys: ["⌘", "Enter"],
    desc: "Send a message to Sammie AI.",
  },
  {
    keys: ["Ctrl", "K"],
    macKeys: ["⌘", "K"],
    desc: "Expand the search modal.",
  },
  {
    keys: ["Shift", "/"],
    desc: "Open or close this window.",
  },
  {
    keys: ["Escape"],
    desc: "Close the active modals.",
  },
];

export default function ShortcutsModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const ua = navigator.userAgent || "";
      const platform =
        (navigator as { userAgentData?: { platform?: string } }).userAgentData?.platform || "";
      setIsMac(/Macintosh|Mac OS X|iPhone|iPad|iPod/i.test(ua) || /mac/i.test(platform));
    }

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

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="md:max-w-2xl p-0 overflow-hidden bg-card border-2 border-border shadow-neo-lg rounded-xl select-none">
        {/* Top Header */}
        <div className="p-6 pb-4 border-b border-border bg-card">
          <DialogHeader className="gap-1 text-left">
            <div className="flex items-center gap-3.5">
              <div className="p-3 bg-primary/10 border-2 border-primary/25 rounded-2xl text-primary shadow-xs shrink-0">
                <Keyboard className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5">
                  <DialogTitle className="text-xl font-bold text-foreground leading-none">
                    Keyboard Shortcuts
                  </DialogTitle>
                  <span className="px-2.5 py-1 text-xs leading-0 font-bold bg-primary/10 text-primary border border-primary/25 rounded-full flex items-center gap-1">
                    <Command className="w-3 h-3" />
                    Hotkeys
                  </span>
                </div>
                <DialogDescription className="text-sm text-muted-foreground font-normal mt-1 leading-normal">
                  Shortcuts to help you navigate and work faster.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        {/* Flat Shortcuts List */}
        <div className="px-8 overflow-y-auto">
          <div className="overflow-hidden">
            {SHORTCUT_LIST.map((item, idx) => {
              const displayKeys =
                isMac && item.macKeys ? item.macKeys : item.keys;

              return (
                <div
                  key={idx}
                  className="flex items-center justify-between py-4 text-xs border-b border-border transition-all gap-4"
                >
                  <span className="font-medium text-foreground text-sm leading-normal">
                    {item.desc}
                  </span>

                  {/* Keycaps */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {displayKeys.map((key, keyIdx) => (
                      <React.Fragment key={keyIdx}>
                        {keyIdx > 0 &&
                          key !== "or" &&
                          displayKeys[keyIdx - 1] !== "or" && (
                            <span className="text-muted-foreground/80 text-sm font-bold">
                              +
                            </span>
                          )}
                        {key === "or" ? (
                          <span className="text-muted-foreground/75 text-xs font-medium px-0.5">
                            or
                          </span>
                        ) : (
                          <kbd className="px-2.5 py-1 bg-muted/80 dark:bg-muted/40 border border-border text-foreground font-sans font-bold text-xs rounded-lg shadow-xs min-w-7 text-center inline-block">
                            {key}
                          </kbd>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer Bar */}
        <div className="p-4 bg-muted/30 border-t border-border/80 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span>
              Press{" "}
              <kbd className="px-1.5 py-0.5 bg-muted border border-border rounded text-[11.5px] font-bold text-foreground">
                Shift + /
              </kbd>{" "}
              anywhere in the app to open this dialog.
            </span>
          </div>
          <span className="font-sans text-xs text-muted-foreground/70 hidden sm:inline-block">
            For {isMac ? "macOS" : "Windows/Linux"}.
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
