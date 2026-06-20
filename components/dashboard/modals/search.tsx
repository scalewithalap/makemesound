"use client";

import React, { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Search, History, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

interface Conversation {
  id: string;
  title: string;
  created_at: string;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: Conversation[];
}

export default function SearchModal({
  isOpen,
  onClose,
  conversations,
}: SearchModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  // Reset search when opened
  useEffect(() => {
    if (isOpen) {
      setSearchQuery("");
    }
  }, [isOpen]);

  const filteredConversations = searchQuery.trim()
    ? conversations.filter((c) =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : conversations;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="sm:max-w-xl p-0 overflow-hidden border-2 border-border shadow-neo-lg"
        showCloseButton={false}
      >
        <div className="flex items-center px-4 py-3 border-b-2 border-border bg-card">
          <Search className="w-5 h-5 text-muted-foreground mr-3 shrink-0" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="flex-1 bg-transparent border-none outline-none text-sm font-bold focus:ring-0 text-foreground placeholder:text-muted-foreground/50"
            autoFocus
          />
          <div className="text-[10px] font-black uppercase tracking-wider text-muted-foreground px-1.5 py-0.5 rounded border border-border bg-muted/50 ml-2">
            ESC
          </div>
        </div>

        <div className="max-h-[350px] overflow-y-auto p-2 bg-background">
          {filteredConversations.length > 0 ? (
            <div className="space-y-1">
              {filteredConversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => {
                    onClose();
                    router.push(`/dashboard/thread/${conv.id}`);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-muted/70 hover:shadow-neo-sm transition-all duration-200 cursor-pointer text-left group border border-transparent hover:border-border"
                >
                  <div className="flex items-center gap-3">
                    <History className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    <span className="text-sm font-bold truncate text-foreground group-hover:text-primary transition-colors">
                      {conv.title}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 text-primary transition-all -translate-x-2 group-hover:translate-x-0" />
                </button>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center flex flex-col items-center justify-center">
              <Search className="w-8 h-8 text-muted-foreground/20 mb-3" />
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-wide">
                No conversations found
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
