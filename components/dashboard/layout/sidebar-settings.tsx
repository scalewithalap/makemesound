"use client";

import { Settings } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function SidebarSettings({ className }: { className?: string }) {
  return (
    <Link
      href="/dashboard/settings"
      className={cn(
        "p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md shrink-0 transition-colors cursor-pointer size-8 flex items-center justify-center",
        className,
      )}
      title="Account Settings"
    >
      <Settings className="size-4" />
    </Link>
  );
}
