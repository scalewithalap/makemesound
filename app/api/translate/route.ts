import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import { streamText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";
import { checkRateLimit } from "@/lib/security/rate-limiter";
import { recordActivity } from "@/lib/services/streaks";
import { randomUUID } from "crypto";
import { trackEvent } from "@/lib/analytics";

// Initialize OpenRouter OpenAI-compatible client
function getOpenRouterClient() {
  return createOpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY || "",
    headers: {
      "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "",
      "X-Title": process.env.NEXT_PUBLIC_APP_NAME || "",
    },
  });
}

const TONE_MATRIX: Record<string, string> = {
  // Legacy / Fallbacks
  polite:
    "Rewrite the message to be deeply professional, collaborative, and entirely free of emotional frustration or irritation.",
  flirty:
    "Infuse the text with playful charm, witty banter, and subtle confidence. Keep it highly engaging without sounding overly intense or creepy.",
  cool: "Make the tone effortlessly relaxed, casual, and modern. Use calm, understated language and a detached, confident vibe.",
  romantic:
    "Transform the text to express deep care, profound emotional vulnerability, warmth, and genuine affection.",
  angry:
    "Express absolute displeasure, frustration, and urgent, clear dissatisfaction cleanly and firmly without crossing into toxic obscenities.",
  rude: "Deliver a completely blunt, unvarnished, and brutally honest response. Eliminate all politeness, cushions, or social filters.",

  // Polite
  polite_positive:
    "Rewrite the message using positive politeness: emphasize friendliness, shared connection, optimism, and group belonging while remaining professional.",
  polite_negative:
    "Rewrite the message using negative politeness: show deference, minimize imposition, respect the recipient's freedom of action, and use formal apologetic cushions.",
  polite_off_record:
    "Rewrite the message using off-record politeness: be highly indirect, dropping gentle hints or using euphemisms rather than making a direct request.",
  polite_diplomatic:
    "Rewrite the message to cushion any negative news or demands with extensive diplomatic phrasing, alignment on mutual goals, and collaborative transition words.",
  polite_deference:
    "Rewrite the message to carry maximum professional respect and deference, acknowledging the recipient's authority, time constraints, and expertise.",

  // Flirty
  flirty_banter:
    "Rewrite the message into playful banter: full of lighthearted teasing, quick wit, and a fun, challenging dynamic.",
  flirty_tease:
    "Rewrite the message with subtle teasing: charmingly poke gentle fun at the situation or the recipient while maintaining warm, flirtatious interest.",
  flirty_bold:
    "Rewrite the message with bold confidence: express direct interest, self-assured charm, and charismatic allure without being overbearing.",
  flirty_charm:
    "Rewrite the message with warm charm: speak with magnetic friendliness, genuine compliments, and sweet, engaging flirtatiousness.",
  flirty_innuendo:
    "Rewrite the message using witty double entendres or clever innuendos, keeping it sophisticatedly playful and highly engaging.",

  // Cool
  cool_casual:
    "Rewrite the message to sound effortlessly casual: relaxed, warm, and highly informal, like talking to a close friend.",
  cool_detached:
    "Rewrite the message with detached calm: cool, composed, entirely unbothered, and conveying absolute emotional stability.",
  cool_modern:
    "Rewrite the message to fit a modern vibe: relaxed, using contemporary rhythms and a hip, laidback tone.",
  cool_understated:
    "Rewrite the message to be relaxed and understated: speak with minimal hype, calm understatement, and quiet confidence.",
  cool_sleek:
    "Rewrite the message to sound sleek and confident: smooth, self-possessed, and radiating passive, quiet authority.",

  // Romantic
  romantic_vulnerable:
    "Rewrite the message to express deep emotional vulnerability, sharing raw personal feelings with absolute honesty and open-hearted trust.",
  romantic_warmth:
    "Rewrite the message with immense affectionate warmth, using gentle, loving, and deeply caring expressions.",
  romantic_devotion:
    "Rewrite the message to convey passionate devotion, intense emotional depth, and unwavering loyalty.",
  romantic_poetic:
    "Rewrite the message with poetic softness: romantic, metaphorical, deeply expressive, and beautifully written.",
  romantic_intimacy:
    "Rewrite the message to feel sweetly intimate: warm, cozy, personal, and expressing a strong emotional bond.",

  // Angry
  angry_urgent:
    "Rewrite the message to convey urgent dissatisfaction: direct, demanding immediate attention, and highlighting the seriousness of the issue.",
  angry_boundary:
    "Rewrite the message to set a firm boundary: strict, resolute, and showing absolute refusal to compromise on this standard.",
  angry_disappointed:
    "Rewrite the message to sound disappointed but assertive: calmly explaining how expectations were missed and firmly stating what must happen next.",
  angry_cold:
    "Rewrite the message with cold frustration: icy, detached, strictly transactional, and showing complete displeasure through silence or brevity.",
  angry_warning:
    "Rewrite the message as a stern, final warning: indicating that consequences will follow if the stated issue is not resolved immediately.",

  // Rude
  rude_honest:
    "Rewrite the message with brutal honesty: state the absolute truth without sugarcoating, softening, or politeness filters.",
  rude_blunt:
    "Rewrite the message to be completely blunt: flat, direct, devoid of any social pleasantries or padding, delivering the point immediately.",
  rude_no_filter:
    "Rewrite the message with zero filter: saying exactly what is thought with direct, raw, and unpadded wording.",
  rude_sarcasm:
    "Rewrite the message with dry, biting sarcasm: using sharp, cynical humor to point out flaws or irritations.",
  rude_dismissal:
    "Rewrite the message as a curt dismissal: extremely short, brushing off the recipient or request with minimal effort or acknowledgment.",
};

function mergeStreamsSequentially(
  streams: ReadableStream<string>[],
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  let streamIndex = 0;
  let reader = streams[0].getReader();

  return new ReadableStream({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();
        if (done) {
          streamIndex++;
          if (streamIndex < streams.length) {
            controller.enqueue(encoder.encode("\n---VARIATION---\n"));
            reader = streams[streamIndex].getReader();
          } else {
            controller.close();
          }
        } else {
          controller.enqueue(encoder.encode(value));
        }
      } catch (err) {
        controller.error(err);
      }
    },
    cancel() {
      streams.forEach((s) => {
        try {
          s.cancel();
        } catch {}
      });
    },
  });
}

export async function POST(request: Request) {
  const startTime = Date.now();
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await request.json();
    const {
      toneSetting,
      conversationId,
      parentMessageId,
      variationIndex,
    } = body;
    let { rawText } = body;

    if (!rawText || !toneSetting || !conversationId) {
      return new Response(
        "Missing required parameters (rawText, toneSetting, conversationId)",
        { status: 400 },
      );
    }

    // Input validation: conversationId must be UUID-shaped
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (typeof conversationId !== "string" || !uuidRegex.test(conversationId)) {
      return new Response("Invalid conversation ID format", { status: 400 });
    }

    // Input sanitization: strip control characters (keep newlines and tabs)
    rawText = rawText.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").trim();
    if (!rawText) {
      return new Response("Text is empty after sanitization", { status: 400 });
    }

    // Lookup corresponding instruction from the matrix
    const normalizedTone = toneSetting.toLowerCase();
    const activeDirective = TONE_MATRIX[normalizedTone];
    if (!activeDirective) {
      return new Response("Invalid tone setting", { status: 400 });
    }

    // Retrieve active user configuration profile or session context to determine tier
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

    // 1. Rate limit check (Upstash)
    const rateLimitResult = await checkRateLimit(user.id, tier);
    if (!rateLimitResult.allowed) {
      await trackEvent(
        "translation.rate_limited",
        {
          tier,
          retryAfterMs: rateLimitResult.resetMs - Date.now(),
          reason: rateLimitResult.reason,
        },
        user.id,
      );

      if (rateLimitResult.reason === "abuse_detected") {
        return NextResponse.json(
          {
            error: "abuse_detected",
            limit: 50,
            tier,
            message: "Too many requests. Please slow down.",
            upgradeUrl: "/pricing",
            retryAfterMs: rateLimitResult.resetMs - Date.now(),
          },
          { status: 429 },
        );
      } else {
        const minuteLimit = TIER_LIMITS[tier].requestsPerMinute;
        const planLabel = TIER_LIMITS[tier].label;
        return NextResponse.json(
          {
            error: "rate_limit",
            limit: minuteLimit,
            tier,
            message: `Rate limit exceeded. ${planLabel} plan allows ${minuteLimit} translations per minute.`,
            upgradeUrl: "/pricing",
            retryAfterMs: rateLimitResult.resetMs - Date.now(),
          },
          { status: 429 },
        );
      }
    }

    // 2. Character limit check
    const maxChars = TIER_LIMITS[tier].maxCharsPerMessage;
    if (rawText.length > maxChars) {
      await trackEvent(
        "translation.limit_hit",
        {
          limitType: "character_limit",
          tier,
          used: rawText.length,
          limit: maxChars,
        },
        user.id,
      );

      return NextResponse.json(
        {
          error: "character_limit",
          limit: maxChars,
          inputLength: rawText.length,
          tier,
          message: `Message is too long. ${TIER_LIMITS[tier].label} plan supports up to ${maxChars} characters per message.`,
          upgradeUrl: "/pricing",
        },
        { status: 413 },
      );
    }

    // 3. Daily limit check (Supabase)
    const dailyLimit = TIER_LIMITS[tier].dailyTranslations;

    // Count translations for the current user today (UTC)
    // Join through conversations to filter by user_id for accurate per-user counting
    const { count: todayCount, error: countError } = await supabase
      .from("messages")
      .select("id, conversations!inner(user_id)", { count: "exact", head: true })
      .eq("conversations.user_id", user.id)
      .gte(
        "created_at",
        new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
      );

    if (countError) {
      console.error("Error checking daily limit:", countError);
    }

    if (dailyLimit !== Infinity && (todayCount || 0) >= dailyLimit) {
      await trackEvent(
        "translation.limit_hit",
        {
          limitType: "daily_limit",
          tier,
          used: todayCount || 0,
          limit: dailyLimit,
        },
        user.id,
      );

      return NextResponse.json(
        {
          error: "daily_limit",
          limit: dailyLimit,
          used: todayCount || 0,
          tier,
          message: `Daily translation limit reached (${dailyLimit} messages) for the ${TIER_LIMITS[tier].label} tier.`,
          upgradeUrl: "/pricing",
        },
        { status: 429 },
      );
    }

    // Determine model based on tier
    let modelName =
      process.env.OPENROUTER_FREE_MODEL ||
      process.env.OPENROUTER_FREE_BACKUP_MODEL;
    if (tier === "silver") {
      modelName =
        process.env.OPENROUTER_SILVER_MODEL ||
        process.env.OPENROUTER_SILVER_BACKUP_MODEL;
    } else if (tier === "gold") {
      modelName =
        process.env.OPENROUTER_GOLD_MODEL ||
        process.env.OPENROUTER_GOLD_BACKUP_MODEL;
    }

    if (!modelName) {
      return new Response("Model configuration is missing", { status: 500 });
    }

    const client = getOpenRouterClient();

    // Check if it's an additional single variation request
    const { searchParams } = new URL(request.url);
    const isSingleVariation = searchParams.get("variation") === "true";

    // Record user activity for streak tracking
    let streakData = null;
    try {
      streakData = await recordActivity(user.id);
    } catch (streakErr) {
      console.error("Failed to record streak activity:", streakErr);
    }

    // Pass streak info in custom response headers so the frontend can display toasts
    const headers: Record<string, string> = {};
    if (streakData) {
      headers["x-streak-updated"] = String(streakData.streakUpdated);
      headers["x-new-streak-count"] = String(streakData.newStreakCount);
      if (streakData.milestoneReached) {
        headers["x-milestone-reached"] = String(streakData.milestoneReached);
      }
      if (streakData.freezeUsed) {
        headers["x-streak-freeze-used"] = "true";
      }
      if (streakData.reset) {
        headers["x-streak-reset"] = "true";
      }
    }

    if (isSingleVariation) {
      // Generate a single variation (e.g. for "Generate More")
      const systemPrompt = `You are an expert linguistic architect. Your sole task is to rewrite the user's raw text input. You must preserve the core message or factual details perfectly, but completely alter the emotional delivery.
**Directive:** ${activeDirective}
Return ONLY the converted message string. Do not provide markdown commentary, introductory pleasantries, quotes, or conversational explanations.`;

      const result = await streamText({
        model: client(modelName),
        system: systemPrompt,
        prompt: rawText,
        temperature: 0.9,
        onFinish: async ({ text }) => {
          try {
            const dbSupabase = await createServer();
            await dbSupabase.from("messages").insert({
              conversation_id: conversationId,
              raw_text: rawText,
              polite_text: text.trim(),
              tone_setting: toneSetting,
              parent_message_id: parentMessageId || null,
              variation_index:
                variationIndex !== undefined ? variationIndex : 1,
            });
            await trackEvent(
              "translation.completed",
              {
                tier,
                tone: toneSetting,
                charCount: rawText.length,
                responseTimeMs: Date.now() - startTime,
                isVariationRegen: true,
              },
              user.id,
            );
          } catch (dbErr) {
            console.error(
              "Database insert error in single variation callback:",
              dbErr,
            );
          }
        },
      });

      return result.toTextStreamResponse({ headers });
    }

    // Default multi-output variation logic
    const parentMsgId = randomUUID();
    const systemPrompt = `You are an expert linguistic architect. Your sole task is to rewrite the user's raw text input. You must preserve the core message or factual details perfectly, but completely alter the emotional delivery.
**Directive:** ${activeDirective}
Return ONLY the converted message string. Do not provide markdown commentary, introductory pleasantries, quotes, or conversational explanations.`;

    // Free/Silver get 2 variations (0.6, 0.8), Gold gets 3 variations (0.6, 0.8, 1.0)
    const runGoldVariation = tier === "gold";

    const [result0, result1, result2] = await Promise.all([
      streamText({
        model: client(modelName),
        system: systemPrompt,
        prompt: rawText,
        temperature: 0.6,
        onFinish: async ({ text }) => {
          try {
            const dbSupabase = await createServer();
            await dbSupabase.from("messages").insert({
              id: parentMsgId,
              conversation_id: conversationId,
              raw_text: rawText,
              polite_text: text.trim(),
              tone_setting: toneSetting,
              variation_index: 0,
              parent_message_id: null,
            });
            await trackEvent(
              "translation.completed",
              {
                tier,
                tone: toneSetting,
                charCount: rawText.length,
                responseTimeMs: Date.now() - startTime,
                isVariationRegen: false,
              },
              user.id,
            );
          } catch (dbErr) {
            console.error(
              "Database insert error in variation 0 callback:",
              dbErr,
            );
          }
        },
      }),
      streamText({
        model: client(modelName),
        system: systemPrompt,
        prompt: rawText,
        temperature: 0.8,
        onFinish: async ({ text }) => {
          try {
            const dbSupabase = await createServer();
            await dbSupabase.from("messages").insert({
              id: randomUUID(),
              conversation_id: conversationId,
              raw_text: rawText,
              polite_text: text.trim(),
              tone_setting: toneSetting,
              variation_index: 1,
              parent_message_id: parentMsgId,
            });
          } catch (dbErr) {
            console.error(
              "Database insert error in variation 1 callback:",
              dbErr,
            );
          }
        },
      }),
      runGoldVariation
        ? streamText({
            model: client(modelName),
            system: systemPrompt,
            prompt: rawText,
            temperature: 1.0,
            onFinish: async ({ text }) => {
              try {
                const dbSupabase = await createServer();
                await dbSupabase.from("messages").insert({
                  id: randomUUID(),
                  conversation_id: conversationId,
                  raw_text: rawText,
                  polite_text: text.trim(),
                  tone_setting: toneSetting,
                  variation_index: 2,
                  parent_message_id: parentMsgId,
                });
              } catch (dbErr) {
                console.error(
                  "Database insert error in variation 2 callback:",
                  dbErr,
                );
              }
            },
          })
        : Promise.resolve(null),
    ]);

    const streams = [result0.textStream, result1.textStream];
    if (result2) {
      streams.push(result2.textStream);
    }

    const mergedStream = mergeStreamsSequentially(streams);

    const responseHeaders = new Headers(headers);
    responseHeaders.set("Content-Type", "text/plain; charset=utf-8");

    return new Response(mergedStream, {
      headers: responseHeaders,
    });
  } catch (err) {
    console.error("Error in translate API endpoint:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
