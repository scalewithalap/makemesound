import { createServer } from "@/lib/supabase";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Sparkles, Plus, LogOut, Search, PanelLeft, Download, Settings } from "lucide-react";
import { signOut } from "@/app/login/actions";
import SidebarList from "./sidebar-list";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch past conversations sorted by created_at desc
  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, title, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // Fetch profile to display dynamic subscription plan
  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_tier, dodo_customer_id, subscription_type")
    .eq("id", user.id)
    .single();

  const tier = profile?.subscription_tier || "free";
  const displayTier = tier.charAt(0).toUpperCase() + tier.slice(1) + " plan";
  const displayEmail = user.email || "User";
  const displayName = displayEmail.split("@")[0];
  const capitalizedName = displayName.charAt(0).toUpperCase() + displayName.slice(1);
  const initials = displayName.slice(0, 2).toUpperCase() || "US";

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#fcfcfb] text-zinc-800 font-sans antialiased">
      
      {/* Left Sidebar */}
      <aside className="w-full md:w-80 shrink-0 border-b md:border-b-0 md:border-r border-zinc-200/80 bg-[#f9f9f8] md:h-screen sticky top-0 flex flex-col justify-between">
        <div className="flex flex-col flex-1 min-h-0">
          
          {/* Sidebar Brand Header */}
          <div className="p-5 flex items-center justify-between border-b border-zinc-100/60">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/10">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-sm tracking-tight text-zinc-800">
                Make Me Sound
              </span>
            </Link>
            <div className="flex items-center gap-2 text-zinc-400">
              <button className="p-1 hover:bg-zinc-200/50 hover:text-zinc-650 rounded-lg transition-all" title="Search">
                <Search className="w-4 h-4" />
              </button>
              <button className="p-1 hover:bg-zinc-200/50 hover:text-zinc-650 rounded-lg transition-all" title="Toggle Sidebar">
                <PanelLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* New Chat Button */}
          <div className="p-4">
            <Link
              href="/dashboard"
              className="flex items-center justify-center gap-2 w-full py-2 bg-white border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 text-zinc-700 rounded-xl text-sm font-medium shadow-xs transition-all"
            >
              <Plus className="w-4 h-4 text-zinc-500" />
              New Translation
            </Link>
          </div>

          {/* Recents Label */}
          <div className="px-5 py-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Recents
            </span>
            <button className="text-zinc-400 hover:text-zinc-600 transition-colors">
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Real-time scrollable conversations list */}
          <SidebarList conversations={conversations || []} />
          
        </div>

        {/* User profile section at bottom */}
        <div className="p-4 border-t border-zinc-200/60 bg-[#f9f9f8] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-white shadow-inner shrink-0">
              {initials}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-zinc-800 truncate leading-none mb-1">
                {capitalizedName}
              </span>
              <span className="text-[10px] text-zinc-400 truncate leading-none">
                {displayTier}
              </span>
              {profile?.dodo_customer_id && tier !== "free" && (
                <a
                  href={`/api/customer-portal?customer_id=${profile.dodo_customer_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[9px] text-violet-600 hover:text-violet-750 font-bold underline mt-1 block leading-none"
                >
                  Manage Subscription
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              className="p-2 hover:bg-zinc-200/50 text-zinc-400 hover:text-zinc-750 rounded-xl transition-all"
              title="Download Desktop App"
            >
              <Download className="w-4 h-4" />
            </button>
            <form action={signOut}>
              <button
                type="submit"
                className="p-2 hover:bg-zinc-200/50 text-zinc-400 hover:text-red-500 rounded-xl transition-all"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col md:h-screen md:overflow-y-auto bg-[#fcfcfb]">
        {children}
      </main>

    </div>
  );
}
