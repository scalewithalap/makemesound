"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function SettingsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Settings page error:", error);
  }, [error]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-background min-h-[80vh]">
      <div className="max-w-md w-full text-center space-y-6 bg-white border-2 border-border shadow-neo p-8 rounded-2xl">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-destructive/10 border-2 border-border flex items-center justify-center shadow-neo">
          <AlertTriangle className="w-8 h-8 text-destructive" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-black text-foreground tracking-tight">
            Failed to load settings
          </h2>
          <p className="text-sm text-muted-foreground font-semibold leading-relaxed">
            There was a problem loading your settings. Please try again or return to the main dashboard.
          </p>
          {error.digest && (
            <p className="text-[10px] text-muted-foreground/60 font-mono mt-2">
              Error ID: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 pt-2">
          <Button
            onClick={reset}
            className="w-full font-bold flex items-center justify-center gap-2 border-2 border-border shadow-neo"
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </Button>
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "w-full flex items-center justify-center gap-2 font-bold border-2 border-border shadow-neo"
            )}
          >
            <Home className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
