import { redirect } from "next/navigation";
import Link from "next/link";
import { createServer } from "@/lib/db/supabase";
import { Sparkles, Users, Activity, BarChart2, ArrowLeft } from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    redirect("/login");
  }

  // Admin authorization guard
  const adminEmailsEnv = process.env.ADMIN_EMAILS || "";
  const adminEmails = adminEmailsEnv
    .split(",")
    .map((email) => email.trim().toLowerCase());

  if (!adminEmails.includes(user.email.toLowerCase())) {
    redirect("/dashboard");
  }

  const initials = user.email.slice(0, 2).toUpperCase() || "AD";

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#09090b] text-zinc-100 font-sans antialiased selection:bg-violet-500/30">
      {/* Background ambient light */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-violet-950/15 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 translate-x-1/2 w-[600px] h-[600px] rounded-full bg-indigo-950/15 blur-[120px]" />
      </div>

      {/* Admin Sidebar */}
      <aside className="relative z-10 w-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-zinc-900 bg-zinc-950/60 backdrop-blur-md md:h-screen top-0 flex flex-col justify-between">
        <div className="flex flex-col flex-1 min-h-0">
          {/* Brand Header */}
          <div className="p-5 flex items-center justify-between border-b border-zinc-900/60">
            <Link href="/admin" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-violet-650 to-indigo-650 flex items-center justify-center shadow-lg shadow-violet-500/10">
                <Sparkles className="w-4 h-4 text-white animate-pulse" />
              </div>
              <div>
                <span className="font-bold text-sm tracking-tight text-white block leading-none">
                  {process.env.NEXT_PUBLIC_APP_NAME}
                </span>
                <span className="text-[9px] font-bold text-violet-400 uppercase tracking-widest mt-1 block">
                  Admin Portal
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation links */}
          <nav className="p-4 space-y-1.5 flex-1 overflow-y-auto">
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-900/60 border border-transparent hover:border-zinc-800/60 transition-all duration-200"
            >
              <BarChart2 className="w-4 h-4 text-violet-400" />
              Dashboard Overview
            </Link>

            <Link
              href="/admin/users"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-900/60 border border-transparent hover:border-zinc-800/60 transition-all duration-200"
            >
              <Users className="w-4 h-4 text-violet-400" />
              Users Explorer
            </Link>

            <Link
              href="/admin/analytics"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-900/60 border border-transparent hover:border-zinc-800/60 transition-all duration-200"
            >
              <Activity className="w-4 h-4 text-violet-400" />
              Live Events Feed
            </Link>
          </nav>
        </div>

        {/* Sidebar bottom */}
        <div className="p-4 border-t border-zinc-900/60 space-y-3">
          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-2 w-full py-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 hover:text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to App
          </Link>

          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-violet-650 flex items-center justify-center text-xs font-bold text-white shadow-md shadow-violet-500/10">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate leading-none mb-1">
                Authorized Admin
              </p>
              <p className="text-[10px] text-zinc-500 truncate leading-none">
                {user.email}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content pane */}
      <main className="flex-1 min-w-0 min-h-screen relative z-10 flex flex-col">
        <div className="flex-1 p-6 md:p-10 max-w-7xl w-full mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
