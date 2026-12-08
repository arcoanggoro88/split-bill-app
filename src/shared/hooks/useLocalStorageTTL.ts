'use client';

import { useCallback, useEffect, useState } from 'react';

export const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export interface StoredTTLPayload<T> {
  data: T;
  updatedAt: number;
  expiresAt: number;
}

export function readStoredTTL<T>(key: string, now: number = Date.now()): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredTTLPayload<T>>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.expiresAt !== 'number' ||
      !('data' in parsed)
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
  now: number = Date.now()
): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: StoredTTLPayload<T> = {
      data,
      updatedAt: now,
      expiresAt: now + ttlMs,
    };
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // Ignore quota/private-mode storage failures gracefully
  }
}

export function clearStoredTTL(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Client-side persistence hook backed by localStorage with a strict 24-hour TTL.
 * Calling `reset()` immediately removes the localStorage entry without re-writing an empty payload.
 */
export function useLocalStorageTTL<T>(
  key: string,
  createInitialValue: () => T,
  ttlMs: number = TWENTY_FOUR_HOURS_MS
): {
  value: T;
  setValue: (updater: T | ((prev: T) => T)) => void;
  reset: () => void;
  hasRestoredSession: boolean;
} {
  const [value, setInternalValue] = useState<T>(() => createInitialValue());
  const [hasRestoredSession, setHasRestoredSession] = useState<boolean>(false);

  useEffect(() => {
    const stored = readStoredTTL<T>(key);
    if (stored !== null) {
      setInternalValue(stored);
      setHasRestoredSession(true);
    }
  }, [key]);

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setInternalValue((prev) => {
        const next = typeof updater === 'function' ? (updater as (p: T) => T)(prev) : updater;
        writeStoredTTL(key, next, ttlMs);
        return next;
      });
    },
    [key, ttlMs]
  );

  const reset = useCallback(() => {
    clearStoredTTL(key);
    setHasRestoredSession(false);
    setInternalValue(createInitialValue());
  }, [key, createInitialValue]);

  return {
    value,
    setValue,
    reset,
    hasRestoredSession,
  };
}
