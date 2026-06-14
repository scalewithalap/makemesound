import { createAdmin } from "@/lib/db/supabase";
import { trackEvent } from "@/lib/analytics";

export interface StreakResult {
  streakUpdated: boolean;
  newStreakCount: number;
  longestStreak: number;
  freezeCount: number;
  totalActiveDays: number;
  milestoneReached: number | null;
  freezeUsed?: boolean;
  reset?: boolean;
}

function getISOWeek(date: Date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

function getLocalDateString(date: Date) {
  // Returns YYYY-MM-DD in UTC
  return date.toISOString().split("T")[0];
}

export async function recordActivity(userId: string): Promise<StreakResult> {
  const supabase = createAdmin();

  // 1. Get profile subscription tier
  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_tier")
    .eq("id", userId)
    .single();

  const tier = (profile?.subscription_tier?.toLowerCase() || "free");
  const maxFreezes = tier === "gold" ? 3 : tier === "silver" ? 1 : 0;

  // 2. Fetch or create streak row
  const { data: streak, error } = await supabase
    .from("streaks")
    .select("*")
    .eq("user_id", userId)
    .single();

  const now = new Date();
  const todayStr = getLocalDateString(now);

  if (error || !streak) {
    // Create new streak row
    const newStreak = {
      user_id: userId,
      current_streak: 1,
      longest_streak: 1,
      last_active_date: todayStr,
      freeze_count: maxFreezes,
      total_active_days: 1,
    };

    const { error: insertError } = await supabase
      .from("streaks")
      .insert(newStreak)
      .select()
      .single();

    if (insertError) {
      console.error("Error creating streak:", insertError);
      return {
        streakUpdated: false,
        newStreakCount: 0,
        longestStreak: 0,
        freezeCount: 0,
        totalActiveDays: 0,
        milestoneReached: null,
      };
    }

    return {
      streakUpdated: true,
      newStreakCount: 1,
      longestStreak: 1,
      freezeCount: maxFreezes,
      totalActiveDays: 1,
      milestoneReached: null,
    };
  }

  // Row exists, parse values
  const lastActiveStr = streak.last_active_date;
  const currentStreak = streak.current_streak || 0;
  const longestStreak = streak.longest_streak || 0;
  const freezeCount = streak.freeze_count || 0;
  const totalActiveDays = streak.total_active_days || 0;
  const lastUpdate = new Date(streak.updated_at);

  // Check for weekly freeze refill
  let currentFreezes = freezeCount;
  const isNewWeek = 
    getISOWeek(now) !== getISOWeek(lastUpdate) || 
    now.getFullYear() !== lastUpdate.getFullYear();

  if (isNewWeek) {
    currentFreezes = maxFreezes;
  }

  if (lastActiveStr === todayStr) {
    // Already active today, no-op for streak calculation
    if (isNewWeek) {
      // Just update freeze count if week changed
      await supabase
        .from("streaks")
        .update({ freeze_count: currentFreezes, updated_at: now.toISOString() })
        .eq("user_id", userId);
    }
    return {
      streakUpdated: false,
      newStreakCount: currentStreak,
      longestStreak,
      freezeCount: currentFreezes,
      totalActiveDays,
      milestoneReached: null,
    };
  }

  // Calculate days difference
  const todayDate = new Date(todayStr);
  const lastActiveDate = new Date(lastActiveStr);
  const diffTime = Math.abs(todayDate.getTime() - lastActiveDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let nextStreak = currentStreak;
  let nextLongest = longestStreak;
  let nextFreezes = currentFreezes;
  let freezeUsed = false;
  let reset = false;

  if (diffDays === 1) {
    // Yesterday was active, increment streak
    nextStreak += 1;
    if (nextStreak > nextLongest) {
      nextLongest = nextStreak;
    }
  } else {
    // 2+ days difference. Check for freeze
    if (currentFreezes > 0) {
      // Use freeze
      nextFreezes -= 1;
      freezeUsed = true;
      // Streak preserved, just increment today
      nextStreak += 1;
      if (nextStreak > nextLongest) {
        nextLongest = nextStreak;
      }
    } else {
      // Reset streak
      nextStreak = 1;
      reset = true;
    }
  }

  const nextActiveDays = totalActiveDays + 1;

  // Check milestones
  const milestones = [7, 30, 100, 365];
  const milestoneReached = milestones.includes(nextStreak) ? nextStreak : null;

  // Update streak row
  const { error: updateError } = await supabase
    .from("streaks")
    .update({
      current_streak: nextStreak,
      longest_streak: nextLongest,
      last_active_date: todayStr,
      freeze_count: nextFreezes,
      total_active_days: nextActiveDays,
      updated_at: now.toISOString(),
    })
    .eq("user_id", userId);

  if (updateError) {
    console.error("Error updating streak:", updateError);
    return {
      streakUpdated: false,
      newStreakCount: currentStreak,
      longestStreak,
      freezeCount: currentFreezes,
      totalActiveDays,
      milestoneReached: null,
    };
  }

  // Track events asynchronously
  if (milestoneReached) {
    trackEvent("streak.milestone", { count: nextStreak }, userId).catch((err) =>
      console.error("Failed to track streak milestone:", err)
    );
  }
  if (freezeUsed) {
    trackEvent("streak.freeze_used", {}, userId).catch((err) =>
      console.error("Failed to track streak freeze used:", err)
    );
  }
  if (reset) {
    trackEvent("streak.broken", { lastCount: currentStreak }, userId).catch((err) =>
      console.error("Failed to track streak broken:", err)
    );
  }

  return {
    streakUpdated: true,
    newStreakCount: nextStreak,
    longestStreak: nextLongest,
    freezeCount: nextFreezes,
    totalActiveDays: nextActiveDays,
    milestoneReached,
    freezeUsed,
    reset,
  };
}

export async function getStreakData(userId: string): Promise<StreakResult | null> {
  const supabase = createAdmin();
  const { data: streak, error } = await supabase
    .from("streaks")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error || !streak) {
    return null;
  }

  return {
    streakUpdated: false,
    newStreakCount: streak.current_streak,
    longestStreak: streak.longest_streak,
    freezeCount: streak.freeze_count,
    totalActiveDays: streak.total_active_days,
    milestoneReached: null,
  };
}

export async function consumeStreakFreeze(userId: string): Promise<StreakResult | null> {
  const supabase = createAdmin();
  const { data: streak, error } = await supabase
    .from("streaks")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error || !streak || streak.freeze_count <= 0) {
    return null;
  }

  const now = new Date();
  const nextFreezes = streak.freeze_count - 1;

  const { data: updated, error: updateError } = await supabase
    .from("streaks")
    .update({
      freeze_count: nextFreezes,
      updated_at: now.toISOString(),
    })
    .eq("user_id", userId)
    .select()
    .single();

  if (updateError || !updated) {
    return null;
  }

  // Track event asynchronously
  trackEvent("streak.freeze_used", {}, userId).catch((err) =>
    console.error("Failed to track manual streak freeze used:", err)
  );

  return {
    streakUpdated: false,
    newStreakCount: updated.current_streak,
    longestStreak: updated.longest_streak,
    freezeCount: updated.freeze_count,
    totalActiveDays: updated.total_active_days,
    milestoneReached: null,
    freezeUsed: true,
  };
}
