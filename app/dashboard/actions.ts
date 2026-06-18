"use server";

import { createServer } from "@/lib/db/supabase";
import { generateText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { revalidatePath } from "next/cache";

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

  // Generate a short 2-4 word title using OpenRouter
  try {
    const client = getOpenRouterClient();
    const modelName =
      process.env.OPENROUTER_FREE_MODEL ||
      process.env.OPENROUTER_FREE_BACKUP_MODEL;

    if (!modelName) {
      throw new Error("Free model configuration is missing");
    }

    const { text } = await generateText({
      model: client(modelName),
      system:
        "You are a helpful assistant. Your task is to generate a very short summary title (2 to 4 words max) for the provided email/message draft. Do NOT use quotes, markdown, or end punctuation. Output ONLY the raw title text.",
      prompt: rawText,
    });

    if (text && text.trim().length > 0) {
      title = text.trim();
    }
  } catch (err) {
    console.error("Error generating title via OpenRouter:", err);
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
