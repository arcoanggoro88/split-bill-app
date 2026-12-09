export const AI_MODELS = {
  RECEIPT_EXTRACTION: "gemini-3.5-flash-lite",
  // RECEIPT_EXTRACTION: "gemini-4-hydrogen",
  // FAST: "gemini-2.5-flash",
  // PRO: "gemini-2.5-pro",
} as const;

export type AIModelKey = keyof typeof AI_MODELS;
export type AIModelId = (typeof AI_MODELS)[AIModelKey];

/**
 * Resolves the Gemini model ID to use for an AI operation.
 * Allows overriding via `GOOGLE_AI_MODEL` without modifying call sites.
 */
export function getAIModel(key: AIModelKey = "RECEIPT_EXTRACTION"): string {
  const envOverride = process.env.GOOGLE_AI_MODEL?.trim();
  if (envOverride) {
    return envOverride;
  }
  return AI_MODELS[key];
}
