import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import { TIER_LIMITS, type TierName } from "@/lib/config/tier-limits";
import { checkRateLimit } from "@/lib/security/rate-limiter";
import { generateText } from "ai";
import {
  getGoogleGenAIClient,
  getCloudflareAIClient,
  getVisionModelConfig,
} from "@/lib/ai/providers";

// Max raw file size (10MB) to prevent abuse before processing
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const SUPPORTED_TYPES: Record<string, string> = {
  "text/plain": "txt",
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
  "image/png": "image",
  "image/jpeg": "image",
  "image/webp": "image",
};

/**
 * POST /api/extract-text
 *
 * Accepts a file upload (multipart/form-data) and extracts text content.
 * Supports: .txt, .pdf, .docx, .png, .jpg, .webp
 *
 * Response (JSON):
 *   { text: string, fileName: string, truncated: boolean }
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

    // 2. Get user tier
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

    // 4. Parse multipart form data
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided. Please upload a file." },
        { status: 400 },
      );
    }

    // 5. Validate file type
    const fileType = SUPPORTED_TYPES[file.type];
    if (!fileType) {
      return NextResponse.json(
        {
          error: `Unsupported file type: ${file.type || "unknown"}. Supported: .txt, .pdf, .docx, .png, .jpg, .webp`,
        },
        { status: 400 },
      );
    }

    // 6. Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: `File too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum allowed: 10MB.`,
        },
        { status: 413 },
      );
    }

    // 7. Extract text based on file type
    let extractedText = "";
    const buffer = Buffer.from(await file.arrayBuffer());

    switch (fileType) {
      case "txt": {
        extractedText = buffer.toString("utf-8");
        break;
      }

      case "pdf": {
        const { PDFParse } = await import("pdf-parse");
        const pdfDoc = new PDFParse({
          data: new Uint8Array(buffer),
          verbosity: 0,
        });
        const pdfResult = await pdfDoc.getText();
        extractedText = pdfResult.text;
        break;
      }

      case "docx": {
        const mammoth = await import("mammoth");
        const result = await mammoth.extractRawText({ buffer });
        extractedText = result.value;
        break;
      }

      case "image": {
        extractedText = await extractTextFromImage(buffer, file.type);
        break;
      }
    }

    // 8. Clean up extracted text
    extractedText = extractedText
      .replace(/[^\S\n]+/g, " ") // collapse whitespace (except newlines)
      .replace(/\n{3,}/g, "\n\n") // max 2 consecutive newlines
      .trim();

    if (!extractedText) {
      return NextResponse.json(
        {
          error:
            "No text could be extracted from this file. The file may be empty or contain only images/formatting.",
        },
        { status: 422 },
      );
    }

    // 9. Truncate to tier limit if needed
    const maxChars = TIER_LIMITS[tier].maxCharsPerMessage;
    let truncated = false;

    if (extractedText.length > maxChars) {
      extractedText = extractedText.substring(0, maxChars);
      truncated = true;
    }

    return NextResponse.json({
      text: extractedText,
      fileName: file.name,
      truncated,
      originalLength: truncated ? extractedText.length : undefined,
      maxChars: truncated ? maxChars : undefined,
    });
  } catch (err) {
    console.error("Error in extract-text API:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Extract text from an image using Google AI Studio (gemini-3.1-flash-lite)
 * with automatic fallback to Cloudflare AI Gateway vision model.
 */
async function extractTextFromImage(
  buffer: Buffer,
  mimeType: string,
): Promise<string> {
  const { primaryModel, backupModel } = getVisionModelConfig();
  const geminiApiKey = process.env.GEMINI_API_KEY;
  const cfAccount = process.env.CLOUDFLARE_ACCOUNT_ID;
  const cfToken =
    process.env.CLOUDFLARE_API_TOKEN || process.env.CLOUDFLARE_API_KEY;

  const promptText =
    "Extract ALL text from this image exactly as written. Return ONLY the extracted text, nothing else. If there is no text in the image, return an empty string. Do not add any commentary, labels, or formatting — just the raw text content.";

  // 1. Attempt Primary: Google AI Studio via official @google/genai SDK
  if (geminiApiKey) {
    try {
      const ai = getGoogleGenAIClient();
      const response = await ai.models.generateContent({
        model: primaryModel,
        contents: [
          {
            inlineData: {
              data: buffer.toString("base64"),
              mimeType: mimeType || "image/jpeg",
            },
          },
          promptText,
        ],
        config: {
          temperature: 0,
        },
      });

      return (response.text || "").trim();
    } catch (primaryErr) {
      console.warn(
        `Google AI Studio OCR (${primaryModel}) failed. Falling back to Cloudflare...`,
        primaryErr,
      );
    }
  }

  // 2. Attempt Backup: Cloudflare AI Gateway / Workers AI
  if (cfAccount && cfToken) {
    try {
      const cfClient = getCloudflareAIClient();
      const { text } = await generateText({
        model: cfClient(backupModel),
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: promptText,
              },
              {
                type: "image",
                image: buffer,
              },
            ],
          },
        ],
        temperature: 0,
      });

      return (text || "").trim();
    } catch (backupErr) {
      console.error(
        `Cloudflare Vision OCR (${backupModel}) error:`,
        backupErr,
      );
      throw new Error("Failed to extract text from image. Please try again.");
    }
  }

  throw new Error(
    "Vision service is not configured (missing Gemini or Cloudflare credentials)",
  );
}
