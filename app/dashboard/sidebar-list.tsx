"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
    <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1.5 scrollbar-thin scrollbar-thumb-zinc-200 scrollbar-track-transparent">
      {conversations && conversations.length > 0 ? (
        conversations.map((conv) => {
          const isActive = pathname === `/dashboard/c/${conv.id}`;
          return (
            <Link
              key={conv.id}
              href={`/dashboard/c/${conv.id}`}
              className={`block px-3 py-1.5 rounded-lg text-xs transition-all truncate font-medium ${
                isActive
                  ? "bg-zinc-200/60 text-zinc-900 shadow-2xs"
                  : "text-zinc-650 hover:text-zinc-900 hover:bg-zinc-200/30"
              }`}
            >
              {conv.title}
            </Link>
          );
        })
      ) : (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
          <p className="text-zinc-400 text-xs">No translation history yet</p>
        </div>
      )}
    </div>
  );
}
