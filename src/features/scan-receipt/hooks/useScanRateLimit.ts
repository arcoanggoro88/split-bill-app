"use client";

import { useCallback, useEffect, useState } from "react";
import { checkScanAvailability } from "../actions/extractReceipt";
import {
  DEFAULT_SCAN_LIMIT_COOLDOWN_MS,
  SCAN_LIMIT_STORAGE_KEY,
} from "../constants/scanConfig";

/**
 * Coordinates AI scan rate-limit cooldown persistence and automatic expiration timers
 * without calling impure `Date.now()` during SSR or React render.
 */
export function useScanRateLimit(activeScreen: string) {
  const [scanLimitUntil, setScanLimitUntil] = useState<number | null>(null);
  const [isScanLimitReached, setIsScanLimitReached] = useState(false);

  const activateScanLimitCooldown = useCallback((retryAfterMs?: number) => {
    const durationMs =
      retryAfterMs && retryAfterMs > 0
        ? retryAfterMs
        : DEFAULT_SCAN_LIMIT_COOLDOWN_MS;
    const until = Date.now() + durationMs;
    setScanLimitUntil((prev) => (prev && prev > until ? prev : until));
    setIsScanLimitReached(true);

    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(SCAN_LIMIT_STORAGE_KEY, String(until));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, []);

  // Hydrate cooldown from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(SCAN_LIMIT_STORAGE_KEY);
      if (!raw) return;
      const until = Number(raw);
      if (Number.isFinite(until) && until > Date.now()) {
        setScanLimitUntil(until);
        setIsScanLimitReached(true);
      } else {
        window.localStorage.removeItem(SCAN_LIMIT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  // Auto-clear cooldown timer when limit expires
  useEffect(() => {
    if (!scanLimitUntil) {
      setIsScanLimitReached(false);
      return;
    }

    const remainingMs = scanLimitUntil - Date.now();
    if (remainingMs <= 0) {
      setScanLimitUntil(null);
      setIsScanLimitReached(false);
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(SCAN_LIMIT_STORAGE_KEY);
      }
      return;
    }

    setIsScanLimitReached(true);
    const timer = window.setTimeout(() => {
      setScanLimitUntil(null);
      setIsScanLimitReached(false);
      window.localStorage.removeItem(SCAN_LIMIT_STORAGE_KEY);
    }, remainingMs);

    return () => window.clearTimeout(timer);
  }, [scanLimitUntil]);

  // Probe server-side rate-limit state when visiting bills list
  useEffect(() => {
    if (activeScreen !== "bills") return;
    let active = true;
    void checkScanAvailability()
      .then((res) => {
        if (active && !res.available) {
          activateScanLimitCooldown(res.retryAfterMs);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [activeScreen, activateScanLimitCooldown]);

  return {
    isScanLimitReached,
    activateScanLimitCooldown,
  };
}
