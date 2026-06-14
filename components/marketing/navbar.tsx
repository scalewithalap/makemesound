"use client";

import { useState } from "react";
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

  const ctaRoute = user ? "/dashboard" : "/login";
  const ctaLabel = user ? "Dashboard" : "Sign In";

  const navigation = [
    { name: "Features", href: "/#features" },
    { name: "How It Works", href: "/#how-it-works" },
    { name: "Pricing", href: "/pricing" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-4.5 h-4.5 text-primary" />
          </div>
          <span className="font-extrabold text-base tracking-tight text-foreground">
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
              buttonVariants({ variant: "outline", size: "sm" }),
              "flex items-center gap-1.5 font-bold hover:scale-[1.02] transition-transform duration-200"
            )}
          >
            {ctaLabel}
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
        <div className="md:hidden border-b border-border bg-background animate-in fade-in slide-in-from-top-5 duration-200">
          <div className="px-4 pt-2 pb-4 space-y-1.5">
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
                  "w-full flex items-center justify-center gap-2 font-bold"
                )}
              >
                {ctaLabel}
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
