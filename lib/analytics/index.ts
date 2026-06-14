import { createAdmin } from "@/lib/db/supabase";

export async function trackEvent(
  eventType: string,
  data: Record<string, unknown> = {},
  userId?: string | null,
  sessionId?: string | null
) {
  try {
    const supabase = createAdmin();
    const { error } = await supabase.from("analytics_events").insert({
      user_id: userId || null,
      event_type: eventType,
      event_data: data,
      session_id: sessionId || null,
    });

    if (error) {
      console.error("Analytics tracking db error:", error);
    }
  } catch (err) {
    // Analytics should never disrupt the host process
    console.error("Analytics tracking engine exception:", err);
  }
}
