"use server";

import { Content, GoogleGenAI } from "@google/genai";
import {
  RECEIPT_AI_TEMPERATURE,
  RECEIPT_EXTRACTION_PROMPT,
  RECEIPT_RESPONSE_SCHEMA,
  RECEIPT_SYSTEM_PROMPT,
} from "../constants/aiPrompt";
import {
  extractRetryAfterMs,
  ExtractReceiptResult,
  isQuotaOrRateLimitError,
  ScanAvailabilityResult,
} from "../utils/aiError";
import { getAIModel } from "../utils/aiModels";
import {
  ExtractedReceiptData,
  normalizeExtractedReceipt,
  parseImageDataUrl,
} from "../utils/receiptMapper";

let serverRateLimitedUntil = 0;

/**
 * Checks whether AI receipt scanning is currently available or temporarily paused
 * due to a recent API quota/rate-limit response.
 */
export async function checkScanAvailability(): Promise<ScanAvailabilityResult> {
  const now = Date.now();
  if (serverRateLimitedUntil > now) {
    return {
      available: false,
      reason: "RATE_LIMIT_EXCEEDED",
      retryAfterMs: serverRateLimitedUntil - now,
    };
  }
  return { available: true };
}

/**
 * Server Action that extracts structured bill items and receipt fees from a base64
 * image Data URL using Gemini structured JSON output.
 */
export async function extractReceiptData(
  imageDataUrl: string,
): Promise<ExtractReceiptResult> {
  const now = Date.now();
  if (serverRateLimitedUntil > now) {
    return {
      ok: false,
      errorCode: "RATE_LIMIT_EXCEEDED",
      retryAfterMs: serverRateLimitedUntil - now,
      message: "API quota limit reached.",
    };
  }

  let parsedImage: { mimeType: string; base64Data: string };
  try {
    parsedImage = parseImageDataUrl(imageDataUrl);
  } catch (err) {
    return {
      ok: false,
      errorCode: "INVALID_IMAGE",
      message:
        err instanceof Error ? err.message : "Invalid receipt image format.",
    };
  }

  const googleAiKey = process.env.GOOGLE_AI_API_KEY;
  if (!googleAiKey) {
    return {
      ok: false,
      errorCode: "API_KEY_MISSING",
      message: "AI API Key is missing",
    };
  }

  const ai = new GoogleGenAI({ apiKey: googleAiKey });
  const contents: Content[] = [
    {
      role: "user",
      parts: [
        {
          inlineData: {
            mimeType: parsedImage.mimeType,
            data: parsedImage.base64Data,
          },
        },
        {
          text: RECEIPT_EXTRACTION_PROMPT,
        },
      ],
    },
  ];

  try {
    const response = await ai.models.generateContent({
      model: getAIModel("RECEIPT_EXTRACTION"),
      contents,
      config: {
        systemInstruction: RECEIPT_SYSTEM_PROMPT,
        temperature: RECEIPT_AI_TEMPERATURE,
        responseMimeType: "application/json",
        responseSchema: RECEIPT_RESPONSE_SCHEMA,
      },
    });

    if (!response.text) {
      console.warn("[extractReceiptData] Empty response.text from Gemini");
      return {
        ok: false,
        errorCode: "EXTRACTION_FAILED",
        message: "AI did not return a receipt extraction result.",
      };
    }

    let parsed: Partial<ExtractedReceiptData> & { isReceipt?: boolean };

    try {
      parsed = JSON.parse(response.text) as Partial<ExtractedReceiptData> & {
        isReceipt?: boolean;
      };
    } catch {
      return {
        ok: false,
        errorCode: "EXTRACTION_FAILED",
        message: "Invalid AI JSON response format.",
      };
    }

    const normalized = normalizeExtractedReceipt(parsed);
    const hasNoReceiptContent =
      normalized.items.length === 0 && normalized.referenceTotal === 0;

    if (parsed.isReceipt !== true || hasNoReceiptContent) {
      return {
        ok: false,
        errorCode: "NOT_A_RECEIPT",
        message: "The analyzed image is not a receipt.",
      };
    }

    return {
      ok: true,
      data: normalized,
    };
  } catch (error) {
    if (isQuotaOrRateLimitError(error)) {
      const retryAfterMs = extractRetryAfterMs(error);
      serverRateLimitedUntil = Math.max(
        serverRateLimitedUntil,
        Date.now() + retryAfterMs,
      );
      return {
        ok: false,
        errorCode: "RATE_LIMIT_EXCEEDED",
        retryAfterMs,
        message: "AI API quota or rate limit exceeded.",
      };
    }

    return {
      ok: false,
      errorCode: "EXTRACTION_FAILED",
      message:
        error instanceof Error
          ? error.message
          : "Failed to extract receipt data.",
    };
  }
}
