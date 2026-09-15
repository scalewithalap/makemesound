"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const isFnKey = (e: KeyboardEvent) => {
  const key = e.key?.toLowerCase();
  const code = e.code?.toLowerCase();
  return (
    key === "fn" ||
    code === "fn" ||
    key === "fnlock" ||
    code === "fnlock" ||
    key === "function" ||
    code === "function" ||
    key === "globe" ||
    code === "globe"
  );
};

const isAltKey = (e: KeyboardEvent) => {
  return e.key === "Alt" || e.code === "AltLeft" || e.code === "AltRight";
};

export default function KeyboardShortcuts() {
  const router = useRouter();

  useEffect(() => {
    let holdingKey: "alt" | "fn" | null = null;

    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. If another key is pressed while Alt was holding (e.g. Alt+Tab, Alt+F4), cancel dictation
      if (holdingKey === "alt" && !isAltKey(e)) {
        holdingKey = null;
        window.dispatchEvent(new CustomEvent("cancel-dictation"));
        return;
      }

      // 2. Escape to close everything (should work even inside inputs)
      if (e.key === "Escape") {
        if (holdingKey) {
          holdingKey = null;
          window.dispatchEvent(new CustomEvent("cancel-dictation"));
        }
        window.dispatchEvent(new CustomEvent("close-shortcuts"));
        return;
      }

      // 3. Dictation push-to-talk key (Fn on Macs/supported keyboards, Alt on Windows/all keyboards)
      // Works even inside editable inputs so users can dictate while typing!
      if (isFnKey(e) || isAltKey(e)) {
        if (!e.repeat && !holdingKey) {
          holdingKey = isAltKey(e) ? "alt" : "fn";
          if (isAltKey(e)) {
            // Prevent Windows browser from focusing the browser menu bar
            e.preventDefault();
          }
          window.dispatchEvent(new CustomEvent("start-dictation"));
        }
        return;
      }

      // 4. Determine if target is an editable input
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      // If user is typing, ignore other global navigation shortcuts
      if (isInput) return;

      // 5. Ctrl+N / Cmd+N -> New transformation
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n") {
        e.preventDefault();
        router.push("/dashboard");
        return;
      }

      // 6. Ctrl+K / Cmd+K -> Focus sidebar search
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        // Dispatch event to open search input in sidebar
        window.dispatchEvent(new CustomEvent("trigger-search"));
        setTimeout(() => {
          const searchInput = document.getElementById("sidebar-search-input");
          searchInput?.focus();
        }, 100);
        return;
      }

      // 7. "?" -> Toggle shortcuts cheat sheet
      if (e.key === "?") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("toggle-shortcuts"));
        return;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (
        (holdingKey === "alt" && isAltKey(e)) ||
        (holdingKey === "fn" && isFnKey(e))
      ) {
        if (isAltKey(e)) {
          e.preventDefault();
        }
        holdingKey = null;
        window.dispatchEvent(new CustomEvent("stop-dictation"));
      }
    };

    const handleBlur = () => {
      if (holdingKey) {
        holdingKey = null;
        window.dispatchEvent(new CustomEvent("cancel-dictation"));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [router]);

  return null;
}
