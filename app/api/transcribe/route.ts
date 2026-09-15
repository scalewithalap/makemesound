import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import { checkRateLimit } from "@/lib/security/rate-limiter";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";
import { trackEvent } from "@/lib/analytics";

/**
 * POST /api/transcribe
 *
 * Accepts a base64-encoded audio blob and returns transcribed text
 * using Deepgram's Nova-3 model for speech-to-text.
 *
 * Request body (JSON):
 *   { audioData: string (base64), format: string ("webm"|"wav"|"mp3"|"ogg"|"m4a") }
 *
 * Response (JSON):
 *   { text: string, used?: number, limit?: number }
 */
export async function POST(request: Request) {
  try {
    // 1. Authenticate user (optional - fall back to free tier for guest/demo sessions)
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let tier: TierName = "free";
    let todayDictationCount = 0;
    const dailyLimit = TIER_LIMITS[tier].dailyTransformations;

    if (user) {
      // 2. Get user tier for rate limiting
      const { data: profile } = await supabase
        .from("profiles")
        .select("subscription_tier")
        .eq("id", user.id)
        .single();

      if (profile?.subscription_tier) {
        const normalized = profile.subscription_tier.toLowerCase() as TierName;
        if (
          normalized === "free" ||
          normalized === "silver" ||
          normalized === "gold"
        ) {
          tier = normalized;
        }
      }

      // 3. General burst rate limit check (requests per minute)
      const rateLimitResult = await checkRateLimit(user.id, tier);
      if (!rateLimitResult.allowed) {
        return NextResponse.json(
          {
            error: "rate_limit",
            message: "Too many requests. Please slow down.",
            retryAfterMs: rateLimitResult.resetMs - Date.now(),
          },
          { status: 429 },
        );
      }

      // 4. Daily dictation limit check (Supabase analytics_events)
      const { count: userDictationCount, error: countError } = await supabase
        .from("analytics_events")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("event_type", "dictation.completed")
        .gte(
          "created_at",
          new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
        );

      if (countError) {
        console.error("Error checking daily dictation limit:", countError);
      }

      todayDictationCount = userDictationCount || 0;

      if (dailyLimit !== Infinity && todayDictationCount >= dailyLimit) {
        await trackEvent(
          "dictation.limit_hit",
          {
            limitType: "daily_limit",
            tier,
            used: todayDictationCount,
            limit: dailyLimit,
          },
          user.id,
        );

        return NextResponse.json(
          {
            error: "daily_limit",
            limit: dailyLimit,
            used: todayDictationCount,
            tier,
            message: `Daily dictation limit reached (${dailyLimit} recordings) for the ${TIER_LIMITS[tier].label} tier. Upgrade for more voice time.`,
            upgradeUrl: "/pricing",
          },
          { status: 429 },
        );
      }
    }

    // 5. Parse request body
    const body = await request.json();
    const { audioData, format } = body;

    if (!audioData || typeof audioData !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid audioData (expected base64 string)" },
        { status: 400 },
      );
    }

    const validFormats = ["webm", "wav", "mp3", "ogg", "flac", "m4a"];
    const audioFormat = validFormats.includes(format) ? format : "webm";

    // Map format to MIME type for Deepgram
    const mimeMap: Record<string, string> = {
      webm: "audio/webm",
      wav: "audio/wav",
      mp3: "audio/mpeg",
      ogg: "audio/ogg",
      flac: "audio/flac",
      m4a: "audio/mp4",
    };
    const contentType = mimeMap[audioFormat] || "audio/webm";

    // 6. Call Deepgram Speech-to-Text API (Nova-3)
    const apiKey = process.env.DEEPGRAM_API_KEY;

    if (!apiKey) {
      console.error("DEEPGRAM_API_KEY is not configured");
      return NextResponse.json(
        { error: "Transcription service is not configured" },
        { status: 500 },
      );
    }

    // Decode base64 audio into a binary buffer
    const audioBuffer = Buffer.from(audioData, "base64");

    const deepgramModel =
      process.env.DEEPGRAM_STT_MODEL || "nova-3";

    const deepgramResponse = await fetch(
      `https://api.deepgram.com/v1/listen?model=${deepgramModel}&smart_format=true&punctuate=true`,
      {
        method: "POST",
        headers: {
          Authorization: `Token ${apiKey}`,
          "Content-Type": contentType,
        },
        body: audioBuffer,
      },
    );

    if (!deepgramResponse.ok) {
      const errorText = await deepgramResponse.text();
      console.error(
        `Deepgram API error (${deepgramResponse.status}):`,
        errorText,
      );
      return NextResponse.json(
        { error: "Transcription failed. Please try again." },
        { status: 502 },
      );
    }

    const result = await deepgramResponse.json();

    // Deepgram response: results.channels[0].alternatives[0].transcript
    const transcribedText = (
      result?.results?.channels?.[0]?.alternatives?.[0]?.transcript || ""
    ).trim();

    // 7. Track successful dictation event if text was transcribed
    if (transcribedText && user) {
      await trackEvent(
        "dictation.completed",
        {
          tier,
          charCount: transcribedText.length,
          format: audioFormat,
        },
        user.id,
      );
    }

    return NextResponse.json({
      text: transcribedText,
      used: (todayDictationCount || 0) + (transcribedText ? 1 : 0),
      limit: dailyLimit,
    });
  } catch (err) {
    console.error("Error in transcribe API:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
