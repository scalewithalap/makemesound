"use server";

import { createServer } from "@/lib/db/supabase";
import { generateText } from "ai";
import { revalidatePath } from "next/cache";
import {
  getGoogleGenAIClient,
  getCloudflareAIClient,
  getTitleModelConfig,
} from "@/lib/ai/providers";

export async function initiateConversation(rawText: string) {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Fallback title
  let title = "New Transformation";

  // Generate a short 2-4 word title using Google AI Studio (with Cloudflare fallback)
  try {
    const { primaryModel, backupModel } = getTitleModelConfig();
    const googleApiKey = process.env.GEMINI_API_KEY;
    const hasGoogle = !!googleApiKey;
    const hasCloudflare =
      !!process.env.CLOUDFLARE_API_TOKEN && !!process.env.CLOUDFLARE_ACCOUNT_ID;

    const systemPrompt =
      "You are a helpful assistant. Your task is to generate a very short summary title (2 to 4 words max) for the provided email/message draft. Do NOT use quotes, markdown, or end punctuation. Output ONLY the raw title text.";

    let generatedText = "";

    // 1. Attempt Primary: Google AI Studio via official @google/genai SDK
    if (hasGoogle) {
      try {
        const ai = getGoogleGenAIClient();
        const response = await ai.models.generateContent({
          model: primaryModel,
          contents: rawText,
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.2,
          },
        });
        generatedText = (response.text || "").trim();
      } catch (primaryErr) {
        console.warn(
          `Title generation with primary model (${primaryModel}) failed. Falling back to Cloudflare...`,
          primaryErr,
        );
      }
    }

    // 2. Attempt Backup: Cloudflare AI Gateway
    if (!generatedText && hasCloudflare) {
      try {
        const cfClient = getCloudflareAIClient();
        const { text } = await generateText({
          model: cfClient(backupModel),
          system: systemPrompt,
          prompt: rawText,
        });
        generatedText = text;
      } catch (backupErr) {
        console.error(
          `Title generation with backup model (${backupModel}) also failed:`,
          backupErr,
        );
      }
    }

    if (generatedText && generatedText.trim().length > 0) {
      title = generatedText.trim();
    }
  } catch (err) {
    console.error("Error generating title:", err);
  }

  // Insert conversation
  const { data: conv, error } = await supabase
    .from("conversations")
    .insert({
      user_id: user.id,
      title,
    })
    .select("id")
    .single();

  if (error || !conv) {
    throw new Error(error?.message || "Failed to create conversation");
  }

  // Revalidate the sidebar layout
  revalidatePath("/dashboard", "layout");

  return conv.id;
}
