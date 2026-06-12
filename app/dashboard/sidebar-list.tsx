"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare } from "lucide-react";

interface Conversation {
  id: string;
  title: string;
  created_at: string;
}

interface SidebarListProps {
  conversations: Conversation[];
}

export default function SidebarList({ conversations }: SidebarListProps) {
  const pathname = usePathname();

  return (
    <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
      {conversations && conversations.length > 0 ? (
        conversations.map((conv) => {
          const isActive = pathname === `/dashboard/c/${conv.id}`;
          return (
            <Link
              key={conv.id}
              href={`/dashboard/c/${conv.id}`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group ${
                isActive
                  ? "bg-violet-600/15 border border-violet-800/40 text-violet-200"
                  : "border border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50"
              }`}
            >
              <MessageSquare className={`w-4 h-4 shrink-0 transition-colors ${
                isActive ? "text-violet-400" : "text-zinc-500 group-hover:text-zinc-300"
              }`} />
              <span className="truncate flex-1 font-medium">{conv.title}</span>
            </Link>
          );
        })
      ) : (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
          <MessageSquare className="w-8 h-8 text-zinc-700 mb-2" />
          <p className="text-zinc-500 text-xs">No translation history yet</p>
        </div>
      )}
    </div>
  );
}
