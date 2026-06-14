import { createAdmin } from "@/lib/db/supabase";
import UsersClient, { type AdminUserRecord } from "@/components/admin/users/users-client";
import { ToastProvider } from "@/components/dashboard/toast";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const supabase = createAdmin();

  // 1. Fetch all profiles
  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, subscription_tier, subscription_type, created_at")
    .order("created_at", { ascending: false });

  if (profileError) {
    console.error("Admin users directory: failed to fetch profiles", profileError);
  }

  // 2. Fetch all streaks
  const { data: streaks } = await supabase
    .from("streaks")
    .select("user_id, current_streak, longest_streak, last_active_date");

  // 3. Fetch messages count by joining through conversations
  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, user_id, messages(id)");

  // Sum up messages per user
  const messageCounts: Record<string, number> = {};
  conversations?.forEach((c) => {
    const userId = c.user_id;
    if (userId) {
      const count = c.messages?.length || 0;
      messageCounts[userId] = (messageCounts[userId] || 0) + count;
    }
  });

  // Map database schemas into AdminUserRecord format
  const mappedUsers: AdminUserRecord[] = (profiles || []).map((p) => {
    const streak = streaks?.find((s) => s.user_id === p.id);
    return {
      id: p.id,
      email: p.email || "No Email",
      subscriptionTier: p.subscription_tier || "free",
      subscriptionType: p.subscription_type || "none",
      createdAt: p.created_at,
      currentStreak: streak?.current_streak || 0,
      longestStreak: streak?.longest_streak || 0,
      lastActiveDate: streak?.last_active_date || null,
      totalMessages: messageCounts[p.id] || 0,
    };
  });

  return (
    <ToastProvider>
      <div className="space-y-10">
        {/* Title */}
        <div>
          <h1 className="text-3xl font-serif font-bold text-white tracking-tight">
            Users Directory
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            Browse registered profiles, view streaks and message histories, or manually override plan tiers.
          </p>
        </div>

        {/* Client side tables and filters */}
        <UsersClient initialUsers={mappedUsers} />
      </div>
    </ToastProvider>
  );
}
