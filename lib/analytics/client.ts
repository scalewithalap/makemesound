/**
 * Client-side analytics helper.
 * Sends events to the server tracking proxy endpoint (/api/track).
 */
export async function trackEventClient(
  eventType: string,
  eventData: Record<string, unknown> = {},
  sessionId?: string | null
) {
  try {
    // Fire-and-forget: do not block UI execution waiting for tracking confirmation
    fetch("/api/track", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        eventType,
        eventData,
        sessionId,
      }),
    }).catch((err) => {
      console.warn("Analytics client failed to send event asynchronously:", err);
    });
  } catch (err) {
    // Silent fail in production to avoid UI disruption
    console.error("Analytics client error:", err);
  }
}
