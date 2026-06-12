import { NextResponse } from "next/server";
import { createServer } from "@/lib/supabase";
import { streamText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

// Initialize OpenRouter OpenAI-compatible client
function getOpenRouterClient() {
  return createOpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY || "",
    headers: {
      "HTTP-Referer": "https://makemesound.xyz",
      "X-Title": "Make Me Sound",
    },
  });
}

const TONE_MATRIX: Record<string, string> = {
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
};

export async function POST(request: Request) {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { rawText, toneSetting, conversationId } = await request.json();

    if (!rawText || !toneSetting || !conversationId) {
      return new Response(
        "Missing required parameters (rawText, toneSetting, conversationId)",
        { status: 400 },
      );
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

    const tier = profile?.subscription_tier?.toLowerCase() || "free";

    // Determine limit and check daily usage
    const limit = tier === "silver" ? 30 : tier === "gold" ? Infinity : 3;

    // Count translations for the current user today (UTC)
    const { count: todayCount, error: countError } = await supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .gte(
        "created_at",
        new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString(),
      );

    if (countError) {
      console.error("Error checking daily limit:", countError);
    }

    if ((todayCount || 0) >= limit) {
      return new Response(
        `Daily translation limit reached (${limit} messages) for the ${tier.charAt(0).toUpperCase() + tier.slice(1)} tier. Please upgrade to a higher tier for more translations.`,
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

    const systemPrompt = `You are an expert linguistic architect. Your sole task is to rewrite the user's raw text input. You must preserve the core message or factual details perfectly, but completely alter the emotional delivery.
**Directive:** ${activeDirective}
Return ONLY the converted message string. Do not provide markdown commentary, introductory pleasantries, quotes, or conversational explanations.`;

    const client = getOpenRouterClient();

    // Call streamText from Vercel AI SDK
    const result = await streamText({
      model: client(modelName),
      system: systemPrompt,
      prompt: rawText,
      onFinish: async ({ text }) => {
        try {
          // Record message history row in messages table
          const dbSupabase = await createServer();
          await dbSupabase.from("messages").insert({
            conversation_id: conversationId,
            raw_text: rawText,
            polite_text: text.trim(),
            tone_setting: toneSetting, // Keeps original tone setting label/value
          });
        } catch (dbErr) {
          console.error(
            "Database insert error in translation callback:",
            dbErr,
          );
        }
      },
    });

    return result.toTextStreamResponse();
  } catch (err) {
    console.error("Error in translate API endpoint:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
