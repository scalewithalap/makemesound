import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import { trackEvent } from "@/lib/analytics";

export async function POST(request: Request) {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { eventType, eventData, sessionId } = await request.json();

    if (!eventType) {
      return NextResponse.json({ error: "Missing eventType" }, { status: 400 });
    }

    // Call server-side trackEvent (fire-and-forget but awaited here since it's a dedicated tracking endpoint)
    await trackEvent(eventType, eventData || {}, user?.id || null, sessionId || null);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Client tracking API error:", err);
    return NextResponse.json({ error: "Failed to track event" }, { status: 500 });
  }
}
