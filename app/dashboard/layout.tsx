import { createServer } from "@/lib/db/supabase";
import { redirect } from "next/navigation";
import { ToastProvider } from "@/components/ui/toast";
import DashboardLayoutClient from "@/components/dashboard/layout/layout-client";
import KeyboardShortcuts from "@/components/dashboard/shared/keyboard-shortcuts";
import ShortcutsModal from "@/components/dashboard/modals/shortcuts";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";
import { getStreakData } from "@/lib/services/streaks";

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
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  // Fetch profile to display dynamic subscription plan and avatar
  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_tier, subscription_type, display_name, avatar_url")
    .eq("id", user.id)
    .single();

  const avatarUrl =
    profile?.avatar_url ||
    user.user_metadata?.avatar_url ||
    user.user_metadata?.picture ||
    null;

  const tier = profile?.subscription_tier || "free";
  const displayTier = tier.charAt(0).toUpperCase() + tier.slice(1) + " plan";

  const rawName =
    profile?.display_name ||
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.user_metadata?.display_name ||
    (user.email ? user.email.split("@")[0] : "User");

  let capitalizedName = "User";
  const cleanName = rawName.trim();

  if (cleanName.includes(" ") || cleanName.includes(".")) {
    const parts = cleanName.split(/[\s.]+/).filter(Boolean);
    if (parts.length >= 2) {
      const first = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
      const lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();
      capitalizedName = `${first} ${lastInitial}.`;
    } else if (parts.length === 1) {
      capitalizedName = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    }
  } else {
    const first = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
    const metaFullName =
      user.user_metadata?.full_name || user.user_metadata?.name;
    if (metaFullName && metaFullName.includes(" ")) {
      const parts = metaFullName.trim().split(/\s+/).filter(Boolean);
      const lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();
      capitalizedName = `${first} ${lastInitial}.`;
    } else {
      capitalizedName = first;
    }
  }

  let initials = "AP";
  if (profile?.display_name || user.user_metadata?.full_name) {
    const nameSource = (
      profile?.display_name ||
      user.user_metadata?.full_name ||
      ""
    ).trim();
    const parts = nameSource.split(/[\s.]+/).filter(Boolean);
    if (parts.length >= 2 && parts[0] && parts[parts.length - 1]) {
      initials = (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    } else if (parts.length === 1 && parts[0]) {
      initials = parts[0].slice(0, 2).toUpperCase();
    }
  } else {
    const emailPrefix = (user.email || "User").split("@")[0];
    initials = emailPrefix.slice(0, 2).toUpperCase();
  }

  // Get today's usage (UTC)
  const startOfToday = new Date(
    new Date().setUTCHours(0, 0, 0, 0),
  ).toISOString();
  const { count } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .gte("created_at", startOfToday);
  const dailyUsed = count || 0;

  let normalizedTier = tier.toLowerCase() as TierName;
  if (
    normalizedTier !== "free" &&
    normalizedTier !== "silver" &&
    normalizedTier !== "gold"
  ) {
    normalizedTier = "free";
  }
  const limits = TIER_LIMITS[normalizedTier];

  // Fetch streak info
  let streakData = null;
  const rawStreak = await getStreakData(user.id);
  if (rawStreak) {
    const maxFreezes =
      normalizedTier === "gold" ? 3 : normalizedTier === "silver" ? 1 : 0;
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

  return (
    <ToastProvider>
      <KeyboardShortcuts />
      <ShortcutsModal />
      <DashboardLayoutClient
        initials={initials}
        capitalizedName={capitalizedName}
        avatarUrl={avatarUrl}
        displayTier={displayTier}
        tier={tier}
        conversations={conversations || []}
        dailyUsed={dailyUsed}
        dailyLimit={limits.dailyTransformations}
        maxChars={limits.maxCharsPerMessage}
        streakData={streakData}
      >
        {children}
      </DashboardLayoutClient>
    </ToastProvider>
  );
}
