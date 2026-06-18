"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function KeyboardShortcuts() {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Determine if target is an editable input
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      // 2. Escape to close everything (should work even inside inputs)
      if (e.key === "Escape") {
        window.dispatchEvent(new CustomEvent("close-shortcuts"));
        return;
      }

      // If user is typing, ignore other global shortcuts
      if (isInput) return;

      // 3. Ctrl+N / Cmd+N -> New transformation
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n") {
        e.preventDefault();
        router.push("/dashboard");
        return;
      }

      // 4. Ctrl+K / Cmd+K -> Focus sidebar search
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

      // 5. "?" -> Toggle shortcuts cheat sheet
      if (e.key === "?") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("toggle-shortcuts"));
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  return null;
}
