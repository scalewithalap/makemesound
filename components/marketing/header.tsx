"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Sparkles, Menu, X, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { User } from "@supabase/supabase-js";

interface NavbarProps {
  user: User | null;
}

export default function Navbar({ user }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Scrolled state
      setIsScrolled(currentScrollY > 60);

      // Hide/Show on scroll direction
      if (currentScrollY > lastScrollY.current && currentScrollY > 150) {
        setIsVisible(false); // Scrolling down
      } else {
        setIsVisible(true); // Scrolling up
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isCtaMorphed = !user && isScrolled;
  const currentCtaLabel = user ? "Dashboard" : (isCtaMorphed ? "Get Started Free" : "Sign In");
  const ctaVariant = user ? "outline" : (isCtaMorphed ? "default" : "outline");
  const ctaRoute = user ? "/dashboard" : "/login";

  const navigation = [
    { name: "Features", href: "/#features" },
    { name: "How It Works", href: "/#how-it-works" },
    { name: "Pricing", href: "/pricing" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <header
      className={cn(
        "fixed top-0 md:top-4 z-50 w-full md:max-w-7xl md:left-1/2 md:-translate-x-1/2 px-0 md:px-4 transition-all duration-350 ease-in-out",
        isVisible ? "translate-y-0" : "-translate-y-full md:-translate-y-24"
      )}
    >
      <div
        className={cn(
          "w-full h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between border-b transition-all duration-300",
          isScrolled
            ? "md:border border-border/50 md:rounded-2xl bg-background/80 dark:bg-card/75 backdrop-blur-md md:shadow-md"
            : "border-transparent bg-transparent backdrop-blur-none border-b-0"
        )}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-4.5 h-4.5 text-primary" />
          </div>
          <span className="font-extrabold text-base text-slate-800 dark:text-white">
            MakeMeSound
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors duration-200"
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            href={ctaRoute}
            className={cn(
              buttonVariants({ variant: ctaVariant, size: "sm" }),
              "flex items-center gap-1.5 font-bold transition-all duration-300",
              isCtaMorphed
                ? "bg-primary text-primary-foreground border-transparent shadow-md shadow-primary/20 scale-105 hover:scale-108 animate-pulse"
                : "hover:scale-[1.02]"
            )}
          >
            {currentCtaLabel}
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden">
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground p-1.5 rounded-lg border border-border/50 bg-muted/30"
            onClick={() => setIsOpen(!isOpen)}
          >
            <span className="sr-only">Open main menu</span>
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden mt-2 mx-4 border border-border/50 bg-background/95 dark:bg-card/95 backdrop-blur-md rounded-2xl shadow-lg animate-in fade-in slide-in-from-top-5 duration-200">
          <div className="px-4 py-3 space-y-1.5">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="block px-3 py-2 rounded-xl text-base font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200"
              >
                {item.name}
              </Link>
            ))}
            <div className="pt-4 pb-2 border-t border-border/50 px-3">
              <Link
                href={ctaRoute}
                onClick={() => setIsOpen(false)}
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "w-full flex items-center justify-center gap-2 font-bold",
                )}
              >
                {currentCtaLabel}
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
