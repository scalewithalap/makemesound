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
  // Legacy / Fallbacks
  polite: "Rewrite the message to be deeply professional, collaborative, and entirely free of emotional frustration or irritation.",
  flirty: "Infuse the text with playful charm, witty banter, and subtle confidence. Keep it highly engaging without sounding overly intense or creepy.",
  cool: "Make the tone effortlessly relaxed, casual, and modern. Use calm, understated language and a detached, confident vibe.",
  romantic: "Transform the text to express deep care, profound emotional vulnerability, warmth, and genuine affection.",
  angry: "Express absolute displeasure, frustration, and urgent, clear dissatisfaction cleanly and firmly without crossing into toxic obscenities.",
  rude: "Deliver a completely blunt, unvarnished, and brutally honest response. Eliminate all politeness, cushions, or social filters.",

  // Polite
  polite_positive: "Rewrite the message using positive politeness: emphasize friendliness, shared connection, optimism, and group belonging while remaining professional.",
  polite_negative: "Rewrite the message using negative politeness: show deference, minimize imposition, respect the recipient's freedom of action, and use formal apologetic cushions.",
  polite_off_record: "Rewrite the message using off-record politeness: be highly indirect, dropping gentle hints or using euphemisms rather than making a direct request.",
  polite_diplomatic: "Rewrite the message to cushion any negative news or demands with extensive diplomatic phrasing, alignment on mutual goals, and collaborative transition words.",
  polite_deference: "Rewrite the message to carry maximum professional respect and deference, acknowledging the recipient's authority, time constraints, and expertise.",

  // Flirty
  flirty_banter: "Rewrite the message into playful banter: full of lighthearted teasing, quick wit, and a fun, challenging dynamic.",
  flirty_tease: "Rewrite the message with subtle teasing: charmingly poke gentle fun at the situation or the recipient while maintaining warm, flirtatious interest.",
  flirty_bold: "Rewrite the message with bold confidence: express direct interest, self-assured charm, and charismatic allure without being overbearing.",
  flirty_charm: "Rewrite the message with warm charm: speak with magnetic friendliness, genuine compliments, and sweet, engaging flirtatiousness.",
  flirty_innuendo: "Rewrite the message using witty double entendres or clever innuendos, keeping it sophisticatedly playful and highly engaging.",

  // Cool
  cool_casual: "Rewrite the message to sound effortlessly casual: relaxed, warm, and highly informal, like talking to a close friend.",
  cool_detached: "Rewrite the message with detached calm: cool, composed, entirely unbothered, and conveying absolute emotional stability.",
  cool_modern: "Rewrite the message to fit a modern vibe: relaxed, using contemporary rhythms and a hip, laidback tone.",
  cool_understated: "Rewrite the message to be relaxed and understated: speak with minimal hype, calm understatement, and quiet confidence.",
  cool_sleek: "Rewrite the message to sound sleek and confident: smooth, self-possessed, and radiating passive, quiet authority.",

  // Romantic
  romantic_vulnerable: "Rewrite the message to express deep emotional vulnerability, sharing raw personal feelings with absolute honesty and open-hearted trust.",
  romantic_warmth: "Rewrite the message with immense affectionate warmth, using gentle, loving, and deeply caring expressions.",
  romantic_devotion: "Rewrite the message to convey passionate devotion, intense emotional depth, and unwavering loyalty.",
  romantic_poetic: "Rewrite the message with poetic softness: romantic, metaphorical, deeply expressive, and beautifully written.",
  romantic_intimacy: "Rewrite the message to feel sweetly intimate: warm, cozy, personal, and expressing a strong emotional bond.",

  // Angry
  angry_urgent: "Rewrite the message to convey urgent dissatisfaction: direct, demanding immediate attention, and highlighting the seriousness of the issue.",
  angry_boundary: "Rewrite the message to set a firm boundary: strict, resolute, and showing absolute refusal to compromise on this standard.",
  angry_disappointed: "Rewrite the message to sound disappointed but assertive: calmly explaining how expectations were missed and firmly stating what must happen next.",
  angry_cold: "Rewrite the message with cold frustration: icy, detached, strictly transactional, and showing complete displeasure through silence or brevity.",
  angry_warning: "Rewrite the message as a stern, final warning: indicating that consequences will follow if the stated issue is not resolved immediately.",

  // Rude
  rude_honest: "Rewrite the message with brutal honesty: state the absolute truth without sugarcoating, softening, or politeness filters.",
  rude_blunt: "Rewrite the message to be completely blunt: flat, direct, devoid of any social pleasantries or padding, delivering the point immediately.",
  rude_no_filter: "Rewrite the message with zero filter: saying exactly what is thought with direct, raw, and unpadded wording.",
  rude_sarcasm: "Rewrite the message with dry, biting sarcasm: using sharp, cynical humor to point out flaws or irritations.",
  rude_dismissal: "Rewrite the message as a curt dismissal: extremely short, brushing off the recipient or request with minimal effort or acknowledgment."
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
