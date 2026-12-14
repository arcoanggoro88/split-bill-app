import { AI_MODELS, AIModelKey } from "../constants/aiModels";

export { AI_MODELS };
export type { AIModelId, AIModelKey } from "../constants/aiModels";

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
