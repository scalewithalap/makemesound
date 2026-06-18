import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import { checkRateLimit } from "@/lib/security/rate-limiter";
import { type TierName } from "@/lib/config/tier-limits";

/**
 * POST /api/transcribe
 *
 * Accepts a base64-encoded audio blob and returns transcribed text
 * using OpenRouter's Whisper model (configurable via OPENROUTER_WHISPER_MODEL env).
 *
 * Request body (JSON):
 *   { audioData: string (base64), format: string ("webm"|"wav"|"mp3"|"ogg") }
 *
 * Response (JSON):
 *   { text: string }
 */
export async function POST(request: Request) {
  try {
    // 1. Authenticate user
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Get user tier for rate limiting
    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_tier")
      .eq("id", user.id)
      .single();

    let tier = (profile?.subscription_tier?.toLowerCase() ||
      "free") as TierName;
    if (tier !== "free" && tier !== "silver" && tier !== "gold") {
      tier = "free";
    }

    // 3. Rate limit check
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

    // 4. Parse request body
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

    // 5. Call OpenRouter Whisper API
    const whisperModel = process.env.OPENROUTER_WHISPER_MODEL;
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      console.error("OPENROUTER_API_KEY is not configured");
      return NextResponse.json(
        { error: "Transcription service is not configured" },
        { status: 500 },
      );
    }

    const whisperResponse = await fetch(
      "https://openrouter.ai/api/v1/audio/transcriptions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "",
          "X-Title": process.env.NEXT_PUBLIC_APP_NAME || "",
        },
        body: JSON.stringify({
          model: whisperModel,
          input_audio: {
            data: audioData,
            format: audioFormat,
          },
        }),
      },
    );

    if (!whisperResponse.ok) {
      const errorText = await whisperResponse.text();
      console.error(
        `Whisper API error (${whisperResponse.status}):`,
        errorText,
      );
      return NextResponse.json(
        { error: "Transcription failed. Please try again." },
        { status: 502 },
      );
    }

    const result = await whisperResponse.json();

    // OpenRouter returns { text: "..." } for transcription endpoints
    const transcribedText = result.text || "";

    return NextResponse.json({ text: transcribedText.trim() });
  } catch (err) {
    console.error("Error in transcribe API:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
