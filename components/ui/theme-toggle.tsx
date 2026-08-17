"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const theme = mounted ? resolvedTheme : "dark";

  const handleToggle = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const nextTheme = theme === "dark" ? "light" : "dark";

      // Fallback: no View Transitions support or reduced-motion preference
      if (
        !("startViewTransition" in document) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setTheme(nextTheme);
        return;
      }

      // Get the button center from the ref
      const button = buttonRef.current;
      const rect = button?.getBoundingClientRect();

      let x: number;
      let y: number;

      if (rect && rect.width > 0) {
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      } else {
        x = event.clientX || window.innerWidth / 2;
        y = event.clientY || window.innerHeight / 2;
      }

      // Convert to percentages — this is critical for high-DPI (devicePixelRatio > 1)
      // because the ::view-transition-new(root) snapshot is captured at device pixel
      // resolution, but clip-path pixel values are interpreted in CSS pixels.
      // Percentages are always relative to the element's own box, sidestepping the mismatch.
      const xPercent = (x / window.innerWidth) * 100;
      const yPercent = (y / window.innerHeight) * 100;

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      const transition = (
        document as unknown as {
          startViewTransition: (cb: () => void) => { ready: Promise<void> };
        }
      ).startViewTransition(() => {
        flushSync(() => {
          setTheme(nextTheme);
        });
      });

      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${xPercent}% ${yPercent}%)`,
              `circle(${endRadius}px at ${xPercent}% ${yPercent}%)`,
            ],
          },
          {
            duration: 500,
            easing: "ease-in-out",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      });
    },
    [theme, setTheme],
  );

  return (
    <button
      ref={buttonRef}
      onClick={handleToggle}
      className={cn(
        "p-2 rounded-full border transition-all duration-350 cursor-pointer hover:scale-105 active:scale-95 flex items-center justify-center bg-black/5 border-black/10 hover:bg-black/8 text-violet-600 dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10",
        className,
      )}
      aria-label="Toggle Theme"
    >
      <Sun className="w-4 h-4 hidden dark:block" />
      <Moon className="w-4 h-4 block dark:hidden" />
    </button>
  );
}

export default ThemeToggle;
