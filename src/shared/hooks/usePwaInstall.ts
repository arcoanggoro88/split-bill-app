"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const INSTALL_DISMISSED_STORAGE_KEY = "splitz_pwa_install_dismissed_v1";
const LEGACY_SW_RELOAD_GUARD_KEY = "splitz_sw_legacy_reloaded_v1";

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
}

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  const matchStandalone =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(display-mode: standalone)").matches;
  const iosStandalone =
    Boolean((window.navigator as { standalone?: boolean }).standalone);
  return matchStandalone || iosStandalone;
}

function detectIosSafari(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent || "";
  const isIos = /iphone|ipad|ipod/i.test(ua);
  const isSafari =
    /safari/i.test(ua) && !/crios|fxios|edgios|opios|duckduckgo/i.test(ua);
  return isIos && isSafari;
}

/**
 * Coordinates legacy Vite/Workbox cache eviction, network-only `/sw.js` updates,
 * and cross-browser PWA install prompt detection (Chrome/Edge + iOS Safari).
 */
export function usePwaInstall(options?: UsePwaInstallOptions) {
  const onInstalledRef = useRef(options?.onInstalled);
  onInstalledRef.current = options?.onInstalled;

  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [canNativeInstall, setCanNativeInstall] = useState(false);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Register clean network-only SW and purge leftover Vite/Workbox caches
  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("caches" in window && typeof window.caches?.keys === "function") {
      window.caches
        .keys()
        .then((keys) => {
          const legacyKeys = keys.filter(
            (key) =>
              key.includes("workbox") ||
              key.includes("vite-pwa") ||
              key.includes("precache"),
          );
          return Promise.all(legacyKeys.map((key) => window.caches.delete(key)));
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
      if (event.data?.type !== "SPLITZ_LEGACY_CACHE_CLEARED") return;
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
      .register("/sw.js", { updateViaCache: "none" })
      .then((registration) => {
        registrationRef = registration;
        return registration.update().catch(() => {});
      })
      .catch(() => {});

    return () => {
      window.navigator.serviceWorker.removeEventListener(
        "message",
        handleSwMessage,
      );
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Track installability prompt & standalone state
  useEffect(() => {
    if (typeof window === "undefined") return;

    const standalone = isStandaloneMode();
    setIsStandalone(standalone);
    try {
      window.localStorage.removeItem(INSTALL_DISMISSED_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    setIsIosSafari(!standalone && detectIosSafari());

    if (window.__splitzDeferredInstallPrompt) {
      deferredPromptRef.current = window.__splitzDeferredInstallPrompt;
      setCanNativeInstall(true);
    }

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
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    setIsDismissed(true);

    const promptEvent =
      deferredPromptRef.current ?? window.__splitzDeferredInstallPrompt ?? null;
    if (!promptEvent) return;

    deferredPromptRef.current = null;
    window.__splitzDeferredInstallPrompt = null;
    setCanNativeInstall(false);

    try {
      await promptEvent.prompt();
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

  const showInstallBanner = !isStandalone && !isDismissed;

  return {
    showInstallBanner,
    canNativeInstall,
    isIosSafari,
    triggerInstall,
    dismissInstallBanner,
  };
}
