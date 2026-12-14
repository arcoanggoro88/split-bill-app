export const AI_MODELS = {
  RECEIPT_EXTRACTION: "gemini-3.5-flash-lite",
} as const;

export type AIModelKey = keyof typeof AI_MODELS;
export type AIModelId = (typeof AI_MODELS)[AIModelKey];
