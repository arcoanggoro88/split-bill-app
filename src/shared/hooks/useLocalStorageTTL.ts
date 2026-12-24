"use client";

import { useCallback, useEffect, useState } from "react";
import { TWENTY_FOUR_HOURS_MS } from "../constants/storage";
import {
  clearStoredTTL,
  readStoredTTL,
  StoredTTLPayload,
  writeStoredTTL,
} from "../utils/localStorageTTL";

export { clearStoredTTL, readStoredTTL, TWENTY_FOUR_HOURS_MS, writeStoredTTL };
export type { StoredTTLPayload };

/**
 * Client-side persistence hook backed by localStorage with a strict 24-hour TTL.
 * Calling `reset()` immediately removes the localStorage entry without re-writing an empty payload.
 */
export function useLocalStorageTTL<T>(
  key: string,
  createInitialValue: () => T,
  ttlMs: number = TWENTY_FOUR_HOURS_MS,
  prepareFallback?: (data: T) => T,
): {
  value: T;
  setValue: (updater: T | ((prev: T) => T)) => void;
  reset: () => void;
} {
  const [value, setInternalValue] = useState<T>(() => createInitialValue());

  useEffect(() => {
    const stored = readStoredTTL<T>(key);
    if (stored !== null) {
      setInternalValue(stored);
    }
  }, [key]);

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setInternalValue((prev) => {
        const next =
          typeof updater === "function"
            ? (updater as (p: T) => T)(prev)
            : updater;
        writeStoredTTL(key, next, ttlMs, Date.now(), prepareFallback);
        return next;
      });
    },
    [key, ttlMs, prepareFallback],
  );

  const reset = useCallback(() => {
    clearStoredTTL(key);
    setInternalValue(createInitialValue());
  }, [key, createInitialValue]);

  return {
    value,
    setValue,
    reset,
  };
}
