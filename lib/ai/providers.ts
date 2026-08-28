import { GoogleGenAI } from "@google/genai";
import { createOpenAI } from "@ai-sdk/openai";
import { type TierName } from "@/lib/config/tier-limits";

/**
 * Google GenAI official client using @google/genai SDK
 * (as recommended by Google for modern Gemini models)
 */
export function getGoogleGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  return new GoogleGenAI({
    apiKey,
  });
}

/**
 * Cloudflare AI Gateway / Workers AI OpenAI-compatible client
 * Supports both Cloudflare AI Gateway unified endpoint and direct Workers AI API
 */
export function getCloudflareAIClient() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken =
    process.env.CLOUDFLARE_API_TOKEN || process.env.CLOUDFLARE_API_KEY;
  const gatewayId = process.env.CLOUDFLARE_GATEWAY_ID;

  // If a gateway ID is provided, use Cloudflare AI Gateway unified endpoint
  // Otherwise use the Workers AI direct v1 endpoint
  const baseURL = gatewayId
    ? `https://gateway.ai.cloudflare.com/v1/${accountId}/${gatewayId}/compat`
    : `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1`;

  return createOpenAI({
    baseURL,
    apiKey: apiToken,
    headers: gatewayId
      ? {
          "cf-aig-authorization": `Bearer ${apiToken}`,
        }
      : undefined,
  });
}

export interface TierModelConfig {
  primaryModel: string;
  backupModel: string;
}

/**
 * Returns primary (Google AI Studio) and backup (Cloudflare AI Gateway)
 * models for a given subscription tier.
 */
export function getTierModelConfig(tier: TierName): TierModelConfig {
  switch (tier) {
    case "gold":
      return {
        primaryModel: process.env.GEMINI_GOLD_MODEL || "gemini-3.7-flash",
        backupModel: process.env.CLOUDFLARE_GOLD_BACKUP_MODEL || "minimax/m3",
      };
    case "silver":
      return {
        primaryModel:
          process.env.GEMINI_SILVER_MODEL || "gemini-3.5-flash-lite",
        backupModel:
          process.env.CLOUDFLARE_SILVER_BACKUP_MODEL ||
          "@cf/openai/gpt-oss-120b",
      };
    case "free":
    default:
      return {
        primaryModel: process.env.GEMINI_FREE_MODEL || "gemini-3.1-flash-lite",
        backupModel:
          process.env.CLOUDFLARE_FREE_BACKUP_MODEL || "@cf/openai/gpt-oss-20b",
      };
  }
}

/**
 * Returns configuration for Vision / OCR text extraction.
 */
export function getVisionModelConfig() {
  return {
    primaryModel: process.env.GEMINI_VISION_MODEL || "gemini-3.1-flash-lite",
    backupModel:
      process.env.CLOUDFLARE_VISION_BACKUP_MODEL ||
      "@cf/google/gemma-4-26b-a4b-it",
  };
}

/**
 * Returns configuration for automated conversation title generation.
 */
export function getTitleModelConfig() {
  return {
    primaryModel: process.env.GEMINI_TITLE_MODEL || "gemini-2.5-flash-lite",
    backupModel:
      process.env.CLOUDFLARE_TITLE_BACKUP_MODEL ||
      "@cf/google/gemma-4-26b-a4b-it",
  };
}
