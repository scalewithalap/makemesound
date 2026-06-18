import { NextResponse } from "next/server";
import { createAdmin } from "@/lib/db/supabase";
import { sendWeeklyDigest, type WeeklyDigestData } from "@/lib/services/email";

export async function GET(request: Request) {
  return handleCron(request);
}

export async function POST(request: Request) {
  return handleCron(request);
}

async function handleCron(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const querySecret = searchParams.get("secret");
    const authHeader = request.headers.get("Authorization");

    let token = "";
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }

    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      console.error("CRON_SECRET environment variable is not configured.");
      return NextResponse.json(
        { error: "Configuration error" },
        { status: 500 },
      );
    }

    // Verify token
    if (querySecret !== cronSecret && token !== cronSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdmin();
    const startOfLast7Days = new Date();
    startOfLast7Days.setDate(startOfLast7Days.getDate() - 7);
    const startOfLast7DaysIso = startOfLast7Days.toISOString();

    // 1. Fetch opted-in users
    const { data: optedIn, error: optError } = await supabase
      .from("email_preferences")
      .select("user_id")
      .eq("weekly_digest", true);

    if (optError) {
      console.error("Failed to fetch opted-in users:", optError);
      return NextResponse.json({ error: optError.message }, { status: 500 });
    }

    const results = [];

    for (const item of optedIn || []) {
      const userId = item.user_id;

      // Fetch profile details
      const { data: profile } = await supabase
        .from("profiles")
        .select("email, subscription_tier")
        .eq("id", userId)
        .single();

      if (!profile || !profile.email) continue;

      // Fetch streak information
      const { data: streak } = await supabase
        .from("streaks")
        .select("current_streak, longest_streak")
        .eq("user_id", userId)
        .maybeSingle();

      // Count total transformations (messages) in the last 7 days
      const { count: msgCount } = await supabase
        .from("messages")
        .select("id, conversations!inner(user_id)", {
          count: "exact",
          head: true,
        })
        .eq("conversations.user_id", userId)
        .gte("created_at", startOfLast7DaysIso);

      // Find the user's most used tone in the last 7 days
      const { data: messageTones } = await supabase
        .from("messages")
        .select("tone_setting, conversations!inner(user_id)")
        .eq("conversations.user_id", userId)
        .gte("created_at", startOfLast7DaysIso);

      let mostUsedTone = "";
      if (messageTones && messageTones.length > 0) {
        const toneCounts: Record<string, number> = {};
        messageTones.forEach((m) => {
          const tone = m.tone_setting;
          if (tone) {
            toneCounts[tone] = (toneCounts[tone] || 0) + 1;
          }
        });
        let maxCount = 0;
        Object.entries(toneCounts).forEach(([tone, count]) => {
          if (count > maxCount) {
            maxCount = count;
            mostUsedTone = tone;
          }
        });
      }

      // Count favorites saved in the last 7 days
      const { count: favsCount } = await supabase
        .from("favorites")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .gte("created_at", startOfLast7DaysIso);

      // Count templates created in the last 7 days
      const { count: templatesCount } = await supabase
        .from("templates")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .gte("created_at", startOfLast7DaysIso);

      // Count transformation limit hits from analytics_events in the last 7 days
      const { count: limitHitsCount } = await supabase
        .from("analytics_events")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("event_type", "transformation.limit_hit")
        .gte("created_at", startOfLast7DaysIso);

      const digestData: WeeklyDigestData = {
        userId,
        userEmail: profile.email,
        userName: profile.email.split("@")[0],
        totalTransformations: msgCount || 0,
        streakDays: streak?.current_streak || 0,
        longestStreak: streak?.longest_streak || 0,
        mostUsedTone: mostUsedTone || "Polite",
        favoritesAdded: favsCount || 0,
        templatesCreated: templatesCount || 0,
        subscriptionTier: profile.subscription_tier || "free",
        limitHits: limitHitsCount || 0,
      };

      try {
        await sendWeeklyDigest(profile.email, digestData);
        results.push({ email: profile.email, success: true });
      } catch (err) {
        console.error(`Failed to send digest to ${profile.email}:`, err);
        results.push({
          email: profile.email,
          success: false,
          error: String(err),
        });
      }
    }

    return NextResponse.json({ success: true, processed: results });
  } catch (err) {
    console.error("Weekly digest cron error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
