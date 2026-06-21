import { createServer } from "@/lib/db/supabase";
import { cookies } from "next/headers";
import Workspace from "@/components/dashboard/workspace";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";
import { getStreakData } from "@/lib/services/streaks";
import { type StreakData } from "@/components/dashboard/shared/streak-badge";

export const metadata = {
  title: `Dashboard | ${process.env.NEXT_PUBLIC_APP_NAME}`,
  description: "Transform your text drafts into any voice or tone instantly.",
};

export default async function DashboardRootPage() {
  const cookieStore = await cookies();
  const initialTab = cookieStore.get("mms_active_tab")?.value || "transform";
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let subscriptionTier = "free";
  let dailyUsed = 0;
  let capitalizedName = "User";

  if (user) {
    // Get profile details
    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_tier, display_name")
      .eq("id", user.id)
      .single();

    if (profile?.subscription_tier) {
      subscriptionTier = profile.subscription_tier;
    }

    const rawName = profile?.display_name || user.email || "User";
    const firstName = rawName.trim().split(" ")[0].split("@")[0];
    capitalizedName = firstName.charAt(0).toUpperCase() + firstName.slice(1);

    // Get today's usage (UTC)
    const startOfToday = new Date(
      new Date().setUTCHours(0, 0, 0, 0),
    ).toISOString();
    const { count } = await supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .gte("created_at", startOfToday);
    dailyUsed = count || 0;
  }

  let totalConversations = 0;
  if (user) {
    const { count: conversationCount } = await supabase
      .from("conversations")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .is("deleted_at", null);
    totalConversations = conversationCount || 0;
  }

  let tier = subscriptionTier.toLowerCase() as TierName;
  if (tier !== "free" && tier !== "silver" && tier !== "gold") {
    tier = "free";
  }
  const limits = TIER_LIMITS[tier];

  // Fetch streak info
  let streakData: StreakData | null = null;
  if (user) {
    const rawStreak = await getStreakData(user.id);
    if (rawStreak) {
      const maxFreezes = tier === "gold" ? 3 : tier === "silver" ? 1 : 0;

      // Calculate transformations this week (last 7 days rolling)
      const startOfLast7Days = new Date();
      startOfLast7Days.setDate(startOfLast7Days.getDate() - 7);

      const { count: thisWeekCount } = await supabase
        .from("messages")
        .select("id, conversations!inner(user_id)", {
          count: "exact",
          head: true,
        })
        .eq("conversations.user_id", user.id)
        .gte("created_at", startOfLast7Days.toISOString());

      const transformationsThisWeek = thisWeekCount || 0;
      const avgTransformationsPerDay = Number(
        (transformationsThisWeek / 7).toFixed(1),
      );

      streakData = {
        currentStreak: rawStreak.newStreakCount,
        longestStreak: rawStreak.longestStreak,
        freezeCount: rawStreak.freezeCount,
        totalActiveDays: rawStreak.totalActiveDays,
        maxFreezes,
        transformationsThisWeek,
        avgTransformationsPerDay,
      };
    }
  }

  return (
    <Workspace
      userName={capitalizedName}
      subscriptionTier={subscriptionTier}
      dailyUsed={dailyUsed}
      dailyLimit={limits.dailyTransformations}
      maxChars={limits.maxCharsPerMessage}
      streakData={streakData}
      initialTab={initialTab}
      totalConversations={totalConversations}
    />
  );
}
