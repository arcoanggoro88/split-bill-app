import {
  DEFAULT_SCAN_LIMIT_COOLDOWN_MS,
  MIN_RETRY_AFTER_MS,
} from "../constants/scanConfig";
import type { ExtractedReceiptData } from "./receiptMapper";

export { DEFAULT_SCAN_LIMIT_COOLDOWN_MS };

export type AIReceiptErrorCode =
  | "RATE_LIMIT_EXCEEDED"
  | "API_KEY_MISSING"
  | "INVALID_IMAGE"
  | "NOT_A_RECEIPT"
  | "EXTRACTION_FAILED";

export type ExtractReceiptResult =
  | { ok: true; data: ExtractedReceiptData }
  | {
      ok: false;
      errorCode: AIReceiptErrorCode;
      retryAfterMs?: number;
      message: string;
    };

export interface ScanAvailabilityResult {
  available: boolean;
  reason?: "RATE_LIMIT_EXCEEDED";
  retryAfterMs?: number;
}

const RATE_LIMIT_MESSAGE_REGEX =
  /\b429\b|resource[_\s-]?exhausted|quota|rate[\s-]?limit|too many requests/i;

function collectErrorSignals(error: unknown): string {
  if (!error) return "";
  if (typeof error === "string") return error;
  if (error instanceof Error) {
    return `${error.message} ${collectErrorSignals(error.cause)}`;
  }
  if (typeof error === "object") {
    try {
      return JSON.stringify(error);
    } catch {
      return String(error);
    }
  }
  return String(error);
}

function hasRateLimitStatusField(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as Record<string, unknown>;

  if (
    candidate.status === 429 ||
    candidate.code === 429 ||
    candidate.status === "RESOURCE_EXHAUSTED"
  ) {
    return true;
  }

  return (
    hasRateLimitStatusField(candidate.error) ||
    hasRateLimitStatusField(candidate.cause)
  );
}

/**
 * Determines whether an error returned by Gemini SDK or HTTP transport
 * represents API quota exhaustion or a 429 rate-limit response.
 */
export function isQuotaOrRateLimitError(error: unknown): boolean {
  if (hasRateLimitStatusField(error)) {
    return true;
  }
  const combinedText = collectErrorSignals(error);
  return RATE_LIMIT_MESSAGE_REGEX.test(combinedText);
}

/**
 * Extracts a retry cooldown in milliseconds from Gemini error text
 * (e.g. `retry in 42s` or `"retryDelay":"42s"`), falling back to 15 minutes.
 */
export function extractRetryAfterMs(error: unknown): number {
  const combinedText = collectErrorSignals(error);
  const match =
    combinedText.match(/retry in\s+(\d+(?:\.\d+)?)s/i) ??
    combinedText.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i);

  if (match) {
    const seconds = Number(match[1]);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.max(MIN_RETRY_AFTER_MS, Math.ceil(seconds * 1000));
    }
  }

  return DEFAULT_SCAN_LIMIT_COOLDOWN_MS;
}
