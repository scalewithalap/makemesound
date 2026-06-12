import { createServer } from "@/lib/supabase";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Sparkles, Plus, LogOut } from "lucide-react";
import { signOut } from "@/app/login/actions";
import SidebarList from "./sidebar-list";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch past conversations sorted by created_at desc
  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, title, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // Get user avatar initials
  const emailInitials = user.email
    ? user.email.slice(0, 2).toUpperCase()
    : "US";
  const displayEmail = user.email || "User";

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* Left Sidebar */}
      <aside className="w-full md:w-80 shrink-0 border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-950/80 md:h-screen sticky top-0 flex flex-col justify-between backdrop-blur-md">
        <div className="flex flex-col flex-1 min-h-0">
          {/* Sidebar Brand Header */}
          <div className="p-5 flex items-center justify-between border-b border-zinc-900/60">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/10">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-sm tracking-tight bg-linear-to-r from-zinc-50 to-zinc-300 bg-clip-text text-transparent">
                Make Me Sound
              </span>
            </Link>
          </div>

          {/* New Chat Button */}
          <div className="p-4">
            <Link
              href="/dashboard"
              className="flex items-center justify-center gap-2 w-full py-2.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-200 hover:text-white rounded-xl text-sm font-medium transition-all"
            >
              <Plus className="w-4 h-4" />
              New Translation
            </Link>
          </div>

          {/* History Label */}
          <div className="px-5 py-2">
            <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">
              History Log
            </span>
          </div>

          {/* Real-time scrollable conversations list */}
          <SidebarList conversations={conversations || []} />
        </div>

        {/* User profile section at bottom */}
        <div className="p-4 border-t border-zinc-900/60 bg-zinc-950 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-linear-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-sm font-bold text-white shadow shadow-violet-500/10 shrink-0">
              {emailInitials}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-zinc-300 truncate leading-none mb-1">
                {displayEmail.split("@")[0]}
              </span>
              <span className="text-[10px] text-zinc-500 truncate leading-none">
                {displayEmail}
              </span>
            </div>
          </div>

          <form action={signOut} className="shrink-0">
            <button
              type="submit"
              className="p-2 bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-750 text-zinc-400 hover:text-red-400 rounded-xl transition-all"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </form>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col md:h-screen md:overflow-y-auto bg-zinc-950">
        {children}
      </main>
    </div>
  );
}
