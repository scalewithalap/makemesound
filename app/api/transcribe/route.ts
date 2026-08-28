import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import { checkRateLimit } from "@/lib/security/rate-limiter";
import { type TierName } from "@/lib/config/tier-limits";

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

    // 5. Call Deepgram Speech-to-Text API (Nova-3)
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
    const transcribedText =
      result?.results?.channels?.[0]?.alternatives?.[0]?.transcript || "";

    return NextResponse.json({ text: transcribedText.trim() });
  } catch (err) {
    console.error("Error in transcribe API:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
