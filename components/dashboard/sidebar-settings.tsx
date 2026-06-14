"use client";

import React, { useState } from "react";
import { Settings } from "lucide-react";
import EmailPreferencesModal from "./email-preferences";

export default function SidebarSettings() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="p-2 hover:bg-zinc-200/50 text-zinc-400 hover:text-zinc-750 rounded-xl transition-all cursor-pointer"
        title="Notification Settings"
      >
        <Settings className="w-4 h-4" />
      </button>

      <EmailPreferencesModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
