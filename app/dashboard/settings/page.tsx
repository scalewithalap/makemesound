import { redirect } from "next/navigation";
import { createServer } from "@/lib/db/supabase";
import SettingsClient from "@/components/dashboard/settings";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";
import { getStreakData } from "@/lib/services/streaks";
import { type StreakData } from "@/components/dashboard/shared/streak-badge";

export const metadata = {
  title: `Settings | ${process.env.NEXT_PUBLIC_APP_NAME}`,
  description:
    "Manage your profile preferences, billing subscription, and account security.",
};

export default async function SettingsPage() {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 1. Fetch user profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url, subscription_tier")
    .eq("id", user.id)
    .single();

  const subscriptionTier = profile?.subscription_tier || "free";
  const displayEmail = user.email || "";
  const displayName = profile?.display_name || displayEmail.split("@")[0];
  const avatarUrl = profile?.avatar_url || null;

  // 2. Fetch email preferences
  const { data: emailPrefs } = await supabase
    .from("email_preferences")
    .select("weekly_digest, marketing_emails")
    .eq("user_id", user.id)
    .maybeSingle();

  const emailPreferences = {
    weeklyDigest: emailPrefs ? emailPrefs.weekly_digest : true,
    marketingEmails: emailPrefs ? emailPrefs.marketing_emails : false,
  };

  // 3. Compute limits
  let tier = subscriptionTier.toLowerCase() as TierName;
  if (tier !== "free" && tier !== "silver" && tier !== "gold") {
    tier = "free";
  }
  const limits = TIER_LIMITS[tier];

  // 4. Fetch daily usage count (UTC isolated)
  const startOfToday = new Date(
    new Date().setUTCHours(0, 0, 0, 0),
  ).toISOString();
  const { count: todayCount } = await supabase
    .from("messages")
    .select("id, conversations!inner(user_id)", { count: "exact", head: true })
    .eq("conversations.user_id", user.id)
    .gte("created_at", startOfToday);
  const dailyUsed = todayCount || 0;

  // 5. Fetch streak information
  let streakData: StreakData | null = null;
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

  // 6. Identity & password verification details
  const identities = user.identities || [];
  const hasPassword = identities.some((i) => i.provider === "email");

  const formattedUser = {
    id: user.id,
    email: displayEmail,
    displayName,
    avatarUrl,
    subscriptionTier:
      subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1),
  };

  return (
    <SettingsClient
      user={formattedUser}
      hasPassword={hasPassword}
      identities={identities.map((id) => ({
        id: id.id,
        provider: id.provider,
        last_sign_in_at: id.last_sign_in_at,
      }))}
      emailPreferences={emailPreferences}
      dailyUsed={dailyUsed}
      dailyLimit={limits.dailyTransformations}
      maxChars={limits.maxCharsPerMessage}
      streakData={streakData}
    />
  );
}
