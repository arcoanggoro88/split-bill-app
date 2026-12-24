import { TWENTY_FOUR_HOURS_MS } from "../constants/storage";

export interface StoredTTLPayload<T> {
  data: T;
  updatedAt: number;
  expiresAt: number;
}

export function readStoredTTL<T>(
  key: string,
  now: number = Date.now(),
): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredTTLPayload<T>>;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.expiresAt !== "number" ||
      !("data" in parsed)
    ) {
      window.localStorage.removeItem(key);
      return null;
    }

    if (now > parsed.expiresAt) {
      window.localStorage.removeItem(key);
      return null;
    }

    return parsed.data as T;
  } catch {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage access errors
    }
    return null;
  }
}

export function writeStoredTTL<T>(
  key: string,
  data: T,
  ttlMs: number = TWENTY_FOUR_HOURS_MS,
  now: number = Date.now(),
  prepareFallback?: (data: T) => T,
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: StoredTTLPayload<T> = {
      data,
      updatedAt: now,
      expiresAt: now + ttlMs,
    };
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    if (prepareFallback) {
      try {
        const fallbackPayload: StoredTTLPayload<T> = {
          data: prepareFallback(data),
          updatedAt: now,
          expiresAt: now + ttlMs,
        };
        window.localStorage.setItem(key, JSON.stringify(fallbackPayload));
      } catch {
        // Ignore quota/private-mode storage failures gracefully
      }
    }
  }
}

export function clearStoredTTL(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors
  }
}
