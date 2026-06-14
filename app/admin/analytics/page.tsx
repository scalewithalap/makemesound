import { createAdmin } from "@/lib/db/supabase";
import AnalyticsClient, { type LoggedEvent } from "@/components/admin/analytics/analytics-client";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const supabase = createAdmin();

  // 1. Fetch latest 50 events
  const { data: events, error: eventError } = await supabase
    .from("analytics_events")
    .select("id, user_id, event_type, event_data, session_id, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (eventError) {
    console.error("Admin analytics feed: failed to fetch events", eventError);
  }

  // 2. Resolve user emails for all unique user IDs
  const userIds = Array.from(
    new Set((events || []).map((e) => e.user_id).filter(Boolean))
  );

  const emailMap: Record<string, string> = {};

  if (userIds.length > 0) {
    const { data: profiles, error: profileError } = await supabase
      .from("profiles")
      .select("id, email")
      .in("id", userIds);

    if (!profileError && profiles) {
      profiles.forEach((p) => {
        if (p.email) {
          emailMap[p.id] = p.email;
        }
      });
    }
  }

  // 3. Map events to LoggedEvent structure
  const mappedEvents: LoggedEvent[] = (events || []).map((e) => ({
    id: e.id,
    userId: e.user_id,
    email: e.user_id ? emailMap[e.user_id] || "No Email Found" : null,
    eventType: e.event_type,
    eventData: e.event_data as Record<string, unknown>,
    sessionId: e.session_id,
    createdAt: e.created_at,
  }));

  return (
    <div className="space-y-10">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-white tracking-tight">
          Live Events Feed
        </h1>
        <p className="text-zinc-400 text-xs mt-1">
          Monitor raw application event triggers, checkout flows, translation sessions, and streak counts in real-time.
        </p>
      </div>

      {/* Analytics Explorer component */}
      <AnalyticsClient initialEvents={mappedEvents} />
    </div>
  );
}
