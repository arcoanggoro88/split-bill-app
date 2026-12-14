import { Language } from "../types/bill.types";

/**
 * Formats a timestamp cleanly for display on summary screens and exports
 * using deterministic timezone formatting.
 */
export function formatBillDate(
  timestamp: number | null,
  lang: Language,
): string {
  if (timestamp === null && typeof window === "undefined") {
    return "";
  }
  const date = new Date(timestamp ?? Date.now());
  return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}
