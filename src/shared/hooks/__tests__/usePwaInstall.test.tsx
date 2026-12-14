import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { usePwaInstall } from "../usePwaInstall";

interface HookHarnessProps {
  onInstalled?: () => void;
  onStandaloneChange?: (standalone: boolean) => void;
}

const HookHarness: React.FC<HookHarnessProps> = ({
  onInstalled,
  onStandaloneChange,
}) => {
  const { isStandalone } = usePwaInstall({ onInstalled });

  React.useEffect(() => {
    onStandaloneChange?.(isStandalone);
  }, [isStandalone, onStandaloneChange]);

  return <div data-testid="standalone-state">{String(isStandalone)}</div>;
};

describe("usePwaInstall", () => {
  const originalMatchMedia = window.matchMedia;
  const originalCaches = window.caches;
  const originalServiceWorker = window.navigator.serviceWorker;

  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    Object.defineProperty(window, "matchMedia", {
      value: originalMatchMedia,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(window, "caches", {
      value: originalCaches,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(window.navigator, "serviceWorker", {
      value: originalServiceWorker,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it("captures beforeinstallprompt so banner Install button can trigger native browser prompt", () => {
    render(<HookHarness />);

    const preventDefaultMock = vi.fn();
    const installEvent = Object.assign(new Event("beforeinstallprompt"), {
      preventDefault: preventDefaultMock,
    });

    act(() => {
      window.dispatchEvent(installEvent);
    });

    expect(preventDefaultMock).toHaveBeenCalledTimes(1);
    expect(window.__splitzDeferredInstallPrompt).toBe(installEvent);
    window.__splitzDeferredInstallPrompt = null;
  });

  it("registers /sw.js with updateViaCache: none and evicts legacy Workbox/Vite caches", async () => {
    const deleteMock = vi.fn().mockResolvedValue(true);
    const keysMock = vi
      .fn()
      .mockResolvedValue([
        "workbox-precache-v2",
        "vite-pwa-assets",
        "custom-app-cache",
      ]);

    Object.defineProperty(window, "caches", {
      value: {
        keys: keysMock,
        delete: deleteMock,
      },
      configurable: true,
      writable: true,
    });

    const updateMock = vi.fn().mockResolvedValue(undefined);
    const registerMock = vi.fn().mockResolvedValue({ update: updateMock });
    const addEventListenerMock = vi.fn();
    const removeEventListenerMock = vi.fn();

    Object.defineProperty(window.navigator, "serviceWorker", {
      value: {
        register: registerMock,
        addEventListener: addEventListenerMock,
        removeEventListener: removeEventListenerMock,
      },
      configurable: true,
    });

    render(<HookHarness />);

    await waitFor(() => {
      expect(registerMock).toHaveBeenCalledWith("/sw.js", {
        updateViaCache: "none",
      });
    });

    await waitFor(() => {
      expect(deleteMock).toHaveBeenCalledWith("workbox-precache-v2");
      expect(deleteMock).toHaveBeenCalledWith("vite-pwa-assets");
    });
    expect(deleteMock).not.toHaveBeenCalledWith("custom-app-cache");
  });

  it("invokes onInstalled and updates isStandalone to true when appinstalled fires", async () => {
    const onInstalled = vi.fn();
    const onStandaloneChange = vi.fn();

    render(
      <HookHarness
        onInstalled={onInstalled}
        onStandaloneChange={onStandaloneChange}
      />,
    );

    expect(onStandaloneChange).toHaveBeenLastCalledWith(false);

    await act(async () => {
      window.dispatchEvent(new Event("appinstalled"));
    });

    expect(onInstalled).toHaveBeenCalledTimes(1);
    expect(onStandaloneChange).toHaveBeenLastCalledWith(true);
  });
});
