import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import { streamText } from "ai";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";
import { TONE_MATRIX } from "@/lib/config/tones";
import { checkRateLimit } from "@/lib/security/rate-limiter";
import { recordActivity } from "@/lib/services/streaks";
import { randomUUID } from "crypto";
import { trackEvent } from "@/lib/analytics";
import {
  getGoogleGenAIClient,
  getCloudflareAIClient,
  getTierModelConfig,
} from "@/lib/ai/providers";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";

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
    const { toneSetting, conversationId, parentMessageId, variationIndex } =
      body;
    let { rawText } = body;

    if (!rawText || !toneSetting || !conversationId) {
      return new Response(
        "Missing required parameters (rawText, toneSetting, conversationId)",
        { status: 400 },
      );
    }

    // Input validation: conversationId must be UUID-shaped
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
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
        "transformation.rate_limited",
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
            message: `Rate limit exceeded. ${planLabel} plan allows ${minuteLimit} transformations per minute.`,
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
        "transformation.limit_hit",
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
    const dailyLimit = TIER_LIMITS[tier].dailyTransformations;

    // Count transformations for the current user today (UTC)
    // Join through conversations to filter by user_id for accurate per-user counting
    const { count: todayCount, error: countError } = await supabase
      .from("messages")
      .select("id, conversations!inner(user_id)", {
        count: "exact",
        head: true,
      })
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
        "transformation.limit_hit",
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
          message: `Daily transformation limit reached (${dailyLimit} messages) for the ${TIER_LIMITS[tier].label} tier.`,
          upgradeUrl: "/pricing",
        },
        { status: 429 },
      );
    }

    // Retrieve primary and backup models for the user's tier
    const { primaryModel, backupModel } = getTierModelConfig(tier);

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

    // Fetch user dictionary rules to apply during transformation
    let vocabularyPromptRules = "";
    try {
      const { data: dictEntries } = await supabase
        .from("dictionary_entries")
        .select("*")
        .eq("user_id", user.id)
        .order("is_starred", { ascending: false });

      if (dictEntries && dictEntries.length > 0) {
        const matchesWord = (text: string, word: string) => {
          const escaped = word.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
          const isAlphaNumeric = /^\w+$/.test(word);
          const regex = isAlphaNumeric
            ? new RegExp("\\b" + escaped + "\\b", "i")
            : new RegExp(escaped, "i");
          return regex.test(text);
        };

        const matchingEntries = dictEntries.filter((entry) =>
          matchesWord(rawText, entry.word),
        );

        if (matchingEntries.length > 0) {
          vocabularyPromptRules = `\n\nVOCABULARY RULES (Apply these for any matching words in the input):`;
          matchingEntries.forEach((entry) => {
            let rule = `- "${entry.word}" [category: ${entry.category}]`;
            if (entry.preservation_note) {
              rule += `: ${entry.preservation_note}`;
            } else {
              rule += `: Preserve this term exactly as-is, do not modify spelling or substitute.`;
            }
            if (entry.correct_spelling) {
              rule += ` (Correct spelling in output if misspelled in input: "${entry.correct_spelling}")`;
            }
            if (entry.alternatives && entry.alternatives.length > 0) {
              rule += ` (Allowed alternative synonyms: ${entry.alternatives.join(", ")})`;
            }
            vocabularyPromptRules += `\n${rule}`;
          });
        }
      }
    } catch (dictErr) {
      console.error("Failed to process dictionary entries:", dictErr);
    }

    // Helper to get active client and model (with Google -> Cloudflare failover)
    const googleApiKey = process.env.GEMINI_API_KEY;
    const hasGoogle = !!googleApiKey;
    const hasCloudflare =
      !!process.env.CLOUDFLARE_API_TOKEN && !!process.env.CLOUDFLARE_ACCOUNT_ID;

    const systemPrompt = buildSystemPrompt(
      activeDirective,
      vocabularyPromptRules,
    );

    // Stream helper functions
    const streamGoogle = async (
      model: string,
      temperature: number,
      onFinish?: (text: string) => Promise<void>,
    ): Promise<ReadableStream<string>> => {
      const ai = getGoogleGenAIClient();
      const responseStream = await ai.models.generateContentStream({
        model,
        contents: rawText,
        config: {
          systemInstruction: systemPrompt,
          temperature,
        },
      });

      return new ReadableStream<string>({
        async start(controller) {
          let fullText = "";
          try {
            for await (const chunk of responseStream) {
              const text = chunk.text || "";
              if (text) {
                fullText += text;
                controller.enqueue(text);
              }
            }
            if (onFinish) {
              await onFinish(fullText);
            }
            controller.close();
          } catch (err) {
            controller.error(err);
          }
        },
      });
    };

    const streamCloudflare = async (
      model: string,
      temperature: number,
      onFinish?: (text: string) => Promise<void>,
    ): Promise<ReadableStream<string>> => {
      const cfClient = getCloudflareAIClient();
      const result = await streamText({
        model: cfClient(model),
        system: systemPrompt,
        prompt: rawText,
        temperature,
        onFinish: async ({ text }) => {
          if (onFinish) {
            await onFinish(text);
          }
        },
      });

      return result.textStream;
    };

    type StreamRunner = (
      streamFn: (
        model: string,
        temperature: number,
        onFinish?: (text: string) => Promise<void>,
      ) => Promise<ReadableStream<string>>,
      providerName: string,
      activeModel: string,
    ) => Promise<Response>;

    const runStreamWithFailover = async (
      runner: StreamRunner,
    ): Promise<Response> => {
      // 1. Attempt Primary: Google AI Studio via @google/genai
      if (hasGoogle) {
        try {
          return await runner(streamGoogle, "google", primaryModel);
        } catch (primaryErr) {
          console.warn(
            `Primary provider (Google AI Studio: ${primaryModel}) failed. Attempting backup fallback...`,
            primaryErr,
          );
        }
      }

      // 2. Attempt Backup: Cloudflare AI Gateway
      if (hasCloudflare) {
        try {
          return await runner(streamCloudflare, "cloudflare", backupModel);
        } catch (backupErr) {
          console.error(
            `Backup provider (Cloudflare AI: ${backupModel}) also failed:`,
            backupErr,
          );
          throw backupErr;
        }
      }

      // If neither is configured or succeeded
      throw new Error(
        "No AI provider is available. Please check GEMINI_API_KEY or CLOUDFLARE credentials.",
      );
    };

    if (isSingleVariation) {
      // Generate a single variation (e.g. for "Generate More")
      return await runStreamWithFailover(
        async (streamFn, providerName, activeModel) => {
          const stream = await streamFn(
            activeModel,
            0.9,
            async (text) => {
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
                  "transformation.completed",
                  {
                    tier,
                    tone: toneSetting,
                    charCount: rawText.length,
                    responseTimeMs: Date.now() - startTime,
                    isVariationRegen: true,
                    provider: providerName,
                    model: activeModel,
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
          );

          const encoder = new TextEncoder();
          const byteStream = stream.pipeThrough(
            new TransformStream<string, Uint8Array>({
              transform(chunk, controller) {
                controller.enqueue(encoder.encode(chunk));
              },
            }),
          );

          const responseHeaders = new Headers(headers);
          responseHeaders.set("Content-Type", "text/plain; charset=utf-8");
          responseHeaders.set("x-provider-used", providerName);
          responseHeaders.set("x-model-used", activeModel);

          return new Response(byteStream, { headers: responseHeaders });
        },
      );
    }

    // Default multi-output variation logic
    const parentMsgId = randomUUID();

    // Free/Silver get 2 variations (0.6, 0.8), Gold gets 3 variations (0.6, 0.8, 1.0)
    const runGoldVariation = tier === "gold";

    return await runStreamWithFailover(
      async (streamFn, providerName, activeModel) => {
        const stream0Promise = streamFn(
          activeModel,
          0.6,
          async (text) => {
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
                "transformation.completed",
                {
                  tier,
                  tone: toneSetting,
                  charCount: rawText.length,
                  responseTimeMs: Date.now() - startTime,
                  isVariationRegen: false,
                  provider: providerName,
                  model: activeModel,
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
        );

        const stream1Promise = streamFn(
          activeModel,
          0.8,
          async (text) => {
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
        );

        const stream2Promise = runGoldVariation
          ? streamFn(
              activeModel,
              1.0,
              async (text) => {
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
            )
          : Promise.resolve(null);

        const [stream0, stream1, stream2] = await Promise.all([
          stream0Promise,
          stream1Promise,
          stream2Promise,
        ]);

        const streams = [stream0, stream1];
        if (stream2) {
          streams.push(stream2);
        }

        const mergedStream = mergeStreamsSequentially(streams);

        const responseHeaders = new Headers(headers);
        responseHeaders.set("Content-Type", "text/plain; charset=utf-8");
        responseHeaders.set("x-provider-used", providerName);
        responseHeaders.set("x-model-used", activeModel);

        return new Response(mergedStream, {
          headers: responseHeaders,
        });
      },
    );
  } catch (err) {
    console.error("Error in translate API endpoint:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
