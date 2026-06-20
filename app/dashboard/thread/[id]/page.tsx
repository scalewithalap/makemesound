import { createServer } from "@/lib/db/supabase";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Workspace from "@/components/dashboard/workspace";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";
import { getStreakData } from "@/lib/services/streaks";
import { type StreakData } from "@/components/dashboard/shared/streak-badge";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  try {
    const { id } = await params;
    const supabase = await createServer();
    const { data } = await supabase
      .from("conversations")
      .select("title")
      .eq("id", id)
      .single();

    return {
      title: data?.title
        ? `${data.title} - ${process.env.NEXT_PUBLIC_APP_NAME}`
        : `Conversation - ${process.env.NEXT_PUBLIC_APP_NAME}`,
      description: "View and continue your transformation history.",
    };
  } catch {
    return {
      title: `Conversation - ${process.env.NEXT_PUBLIC_APP_NAME}`,
      description: "View and continue your transformation history.",
    };
  }
}

export default async function ConversationPage({ params }: PageProps) {
  const cookieStore = await cookies();
  const initialTab = cookieStore.get("mms_active_tab")?.value || "transform";
  const { id } = await params;
  const supabase = await createServer();

  // Validate session
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  // Fetch conversation metadata to verify ownership
  const { data: conversation, error: convError } = await supabase
    .from("conversations")
    .select("id, user_id")
    .eq("id", id)
    .single();

  if (convError || !conversation || conversation.user_id !== user.id) {
    redirect("/dashboard");
  }

  // Fetch messages inside this conversation
  const { data: messages, error: msgError } = await supabase
    .from("messages")
    .select(
      "id, raw_text, polite_text, tone_setting, created_at, parent_message_id, variation_index",
    )
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  if (msgError) {
    console.error("Error fetching message logs:", msgError);
  }

  let subscriptionTier = "free";
  let capitalizedName = "User";

  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_tier, display_name")
    .eq("id", user.id)
    .single();

  if (profile) {
    if (profile.subscription_tier) {
      subscriptionTier = profile.subscription_tier;
    }
    const rawName = profile.display_name || user.email || "User";
    const firstName = rawName.trim().split(" ")[0].split("@")[0];
    capitalizedName = firstName.charAt(0).toUpperCase() + firstName.slice(1);
  } else {
    const displayEmail = user.email || "User";
    const displayName = displayEmail.split("@")[0];
    capitalizedName =
      displayName.charAt(0).toUpperCase() + displayName.slice(1);
  }

  // Get today's usage (UTC)
  let dailyUsed = 0;
  const startOfToday = new Date(
    new Date().setUTCHours(0, 0, 0, 0),
  ).toISOString();
  const { count } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .gte("created_at", startOfToday);
  dailyUsed = count || 0;

  let tier = subscriptionTier.toLowerCase() as TierName;
  if (tier !== "free" && tier !== "silver" && tier !== "gold") {
    tier = "free";
  }
  const limits = TIER_LIMITS[tier];

  // Fetch streak info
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

  return (
    <Workspace
      initialConversationId={id}
      initialMessages={messages ?? undefined}
      userName={capitalizedName}
      subscriptionTier={subscriptionTier}
      dailyUsed={dailyUsed}
      dailyLimit={limits.dailyTransformations}
      maxChars={limits.maxCharsPerMessage}
      streakData={streakData}
      initialTab={initialTab}
    />
  );
}
