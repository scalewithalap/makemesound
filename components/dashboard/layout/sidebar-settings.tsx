"use client";

import React from "react";
import { Settings } from "lucide-react";
import Link from "next/link";

export default function SidebarSettings() {
  return (
    <Link
      href="/dashboard/settings"
      className="p-2 hover:bg-zinc-200/50 text-zinc-400 hover:text-zinc-750 rounded-xl transition-all cursor-pointer flex items-center justify-center"
      title="Account Settings"
    >
      <Settings className="w-4 h-4" />
    </Link>
  );
}
