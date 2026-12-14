"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  LEGACY_CACHE_PREFIXES,
  LEGACY_PWA_DISMISSED_KEY,
  LEGACY_SW_RELOAD_GUARD_KEY,
  PWA_PROMPT_READY_EVENT,
  SW_LEGACY_CLEARED_MSG,
  SW_PATH,
} from "../constants/storage";
import { detectIosSafari, isStandaloneMode } from "../utils/pwaDetection";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface Window {
    __splitzDeferredInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

interface UsePwaInstallOptions {
  onInstalled?: () => void;
  onFallbackInstall?: (isIosSafari: boolean) => void;
}

/**
 * Coordinates legacy Vite/Workbox cache eviction, network-only `/sw.js` updates,
 * and native browser PWA installation triggering without flashing in standalone PWAs.
 */
export function usePwaInstall(options?: UsePwaInstallOptions) {
  const onInstalledRef = useRef(options?.onInstalled);
  onInstalledRef.current = options?.onInstalled;

  const onFallbackInstallRef = useRef(options?.onFallbackInstall);
  onFallbackInstallRef.current = options?.onFallbackInstall;

  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [canNativeInstall, setCanNativeInstall] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Register clean network-only SW and purge leftover Vite/Workbox caches
  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("caches" in window && typeof window.caches?.keys === "function") {
      window.caches
        .keys()
        .then((keys) => {
          const legacyKeys = keys.filter((key) =>
            LEGACY_CACHE_PREFIXES.some((prefix) => key.includes(prefix)),
          );
          return Promise.all(
            legacyKeys.map((key) => window.caches.delete(key)),
          );
        })
        .catch(() => {});
    }

    if (
      !("serviceWorker" in window.navigator) ||
      typeof window.navigator.serviceWorker?.register !== "function"
    ) {
      return;
    }

    let registrationRef: ServiceWorkerRegistration | null = null;

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type !== SW_LEGACY_CLEARED_MSG) return;
      try {
        if (window.sessionStorage.getItem(LEGACY_SW_RELOAD_GUARD_KEY)) {
          return;
        }
        window.sessionStorage.setItem(LEGACY_SW_RELOAD_GUARD_KEY, "1");
      } catch {
        // Proceed with reload even if sessionStorage is restricted
      }
      window.location.reload();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void registrationRef?.update().catch(() => {});
      }
    };

    window.navigator.serviceWorker.addEventListener("message", handleSwMessage);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    window.navigator.serviceWorker
      .register(SW_PATH, { updateViaCache: "none" })
      .then((registration) => {
        registrationRef = registration;
        return registration.update().catch(() => {});
      })
      .catch(() => {});

    return () => {
      window.navigator.serviceWorker?.removeEventListener?.(
        "message",
        handleSwMessage,
      );
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Track standalone mode, deferred install prompt, and native appinstalled lifecycle
  useEffect(() => {
    if (typeof window === "undefined") return;

    setIsHydrated(true);
    setIsStandalone(isStandaloneMode());
    try {
      window.localStorage.removeItem(LEGACY_PWA_DISMISSED_KEY);
    } catch {
      // Ignore storage access errors
    }

    const syncDeferredPrompt = () => {
      if (window.__splitzDeferredInstallPrompt) {
        deferredPromptRef.current = window.__splitzDeferredInstallPrompt;
        setCanNativeInstall(true);
      }
    };

    syncDeferredPrompt();

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      deferredPromptRef.current = promptEvent;
      window.__splitzDeferredInstallPrompt = promptEvent;
      setCanNativeInstall(true);
    };

    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      window.__splitzDeferredInstallPrompt = null;
      setCanNativeInstall(false);
      setIsStandalone(true);
      onInstalledRef.current?.();
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener(PWA_PROMPT_READY_EVENT, syncDeferredPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener(PWA_PROMPT_READY_EVENT, syncDeferredPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    const promptEvent =
      deferredPromptRef.current ?? window.__splitzDeferredInstallPrompt ?? null;

    if (!promptEvent) {
      setIsDismissed(true);
      onFallbackInstallRef.current?.(detectIosSafari());
      return;
    }

    deferredPromptRef.current = null;
    window.__splitzDeferredInstallPrompt = null;
    setCanNativeInstall(false);

    const promptPromise = promptEvent.prompt();
    setIsDismissed(true);

    try {
      await promptPromise;
      const choice = await promptEvent.userChoice;

      if (choice.outcome === "accepted") {
        setIsStandalone(true);
      }
    } catch {
      // Prompt dismissed or failed cleanly after clearing references
    }
  }, []);

  const dismissInstallBanner = useCallback(() => {
    setIsDismissed(true);
  }, []);

  const showInstallBanner = isHydrated && !isStandalone && !isDismissed;

  return {
    showInstallBanner,
    canNativeInstall,
    isStandalone,
    triggerInstall,
    dismissInstallBanner,
  };
}
