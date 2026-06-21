"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

interface StickyMobileCTAProps {
  ctaRoute: string;
}

export default function StickyMobileCTA({ ctaRoute }: StickyMobileCTAProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Display after scrolling past the hero area (approx 600px)
      if (window.scrollY > 600) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-40 p-4 border-t border-border/40 glass-nav md:hidden transition-all duration-300 transform translate-y-full shadow-lg",
        isVisible && "translate-y-0"
      )}
    >
      <Link
        href={ctaRoute}
        className={cn(
          buttonVariants({ variant: "default", size: "lg" }),
          "w-full font-black text-base shadow-lg shadow-primary/10"
        )}
      >
        Get Started Free
      </Link>
    </div>
  );
}
