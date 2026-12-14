import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { LanguageProvider } from "../../../app/providers/LanguageProvider";
import { splitzMuiTheme } from "../../../app/theme";
import { usePwaInstall } from "../../hooks/usePwaInstall";
import { PwaInstallBanner } from "../PwaInstallBanner";

interface PwaBannerHarnessProps {
  onInstalled?: () => void;
  onFallbackInstall?: (isIosSafari: boolean) => void;
}

const PwaBannerHarness: React.FC<PwaBannerHarnessProps> = ({
  onInstalled,
  onFallbackInstall,
}) => {
  const { showInstallBanner, triggerInstall, dismissInstallBanner } =
    usePwaInstall({ onInstalled, onFallbackInstall });

  if (!showInstallBanner) return null;

  return (
    <PwaInstallBanner
      onInstall={triggerInstall}
      onDismiss={dismissInstallBanner}
    />
  );
};

function renderHarness(props: PwaBannerHarnessProps = {}) {
  return render(
    <ThemeProvider theme={splitzMuiTheme}>
      <LanguageProvider>
        <PwaBannerHarness {...props} />
      </LanguageProvider>
    </ThemeProvider>,
  );
}

describe("PwaInstallBanner & usePwaInstall", () => {
  const originalUserAgent = navigator.userAgent;
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.__splitzDeferredInstallPrompt = null;
  });

  afterEach(() => {
    cleanup();
    window.__splitzDeferredInstallPrompt = null;
    Object.defineProperty(navigator, "userAgent", {
      value: originalUserAgent,
      configurable: true,
    });
    Object.defineProperty(window, "matchMedia", {
      value: originalMatchMedia,
      configurable: true,
      writable: true,
    });
    vi.restoreAllMocks();
  });

  it("renders upfront with Install and Close buttons, and invokes onFallbackInstall when Install is clicked without native prompt", async () => {
    const onFallbackInstall = vi.fn();
    renderHarness({ onFallbackInstall });

    const banner = await screen.findByRole("status", {
      name: "Install Aplikasi Splitz",
    });
    expect(banner).toBeInTheDocument();
    expect(banner).toHaveTextContent(/Pasang Splitz di layar utama/i);
    expect(screen.getByRole("button", { name: "Tutup" })).toBeInTheDocument();

    const installBtn = screen.getByRole("button", { name: /^Install$/i });
    expect(installBtn).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(installBtn);
    });

    expect(onFallbackInstall).toHaveBeenCalledWith(false);
    await waitFor(() => {
      expect(
        screen.queryByRole("status", { name: "Install Aplikasi Splitz" }),
      ).not.toBeInTheDocument();
    });
  });

  it("stays hidden when already running in standalone PWA mode", () => {
    Object.defineProperty(window, "matchMedia", {
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === "(display-mode: standalone)",
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
      configurable: true,
      writable: true,
    });

    renderHarness();
    expect(
      screen.queryByRole("status", { name: /Install Aplikasi Splitz/i }),
    ).not.toBeInTheDocument();
  });

  it("triggers built-in native prompt() directly when Install is clicked after beforeinstallprompt", async () => {
    const onFallbackInstall = vi.fn();
    renderHarness({ onFallbackInstall });

    const promptMock = vi.fn().mockResolvedValue(undefined);
    const installEvent = Object.assign(new Event("beforeinstallprompt"), {
      preventDefault: vi.fn(),
      prompt: promptMock,
      userChoice: Promise.resolve({
        outcome: "accepted" as const,
        platform: "web",
      }),
    });

    await act(async () => {
      window.dispatchEvent(installEvent);
    });

    expect(installEvent.preventDefault).toHaveBeenCalled();

    const installBtn = await screen.findByRole("button", {
      name: /^Install$/i,
    });
    await act(async () => {
      fireEvent.click(installBtn);
    });

    expect(promptMock).toHaveBeenCalledTimes(1);
    expect(onFallbackInstall).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(
        screen.queryByRole("status", { name: "Install Aplikasi Splitz" }),
      ).not.toBeInTheDocument();
    });
  });

  it("triggers pre-hydration __splitzDeferredInstallPrompt directly when Install is clicked", async () => {
    const onFallbackInstall = vi.fn();
    const promptMock = vi.fn().mockResolvedValue(undefined);
    window.__splitzDeferredInstallPrompt = Object.assign(
      new Event("beforeinstallprompt"),
      {
        preventDefault: vi.fn(),
        prompt: promptMock,
        userChoice: Promise.resolve({
          outcome: "dismissed" as const,
          platform: "web",
        }),
      },
    );

    renderHarness({ onFallbackInstall });

    const installBtn = await screen.findByRole("button", {
      name: /^Install$/i,
    });
    await act(async () => {
      fireEvent.click(installBtn);
    });

    expect(promptMock).toHaveBeenCalledTimes(1);
    expect(onFallbackInstall).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(
        screen.queryByRole("status", { name: "Install Aplikasi Splitz" }),
      ).not.toBeInTheDocument();
    });
    expect(window.__splitzDeferredInstallPrompt).toBeNull();
  });

  it("dismisses banner on Close for the current visit only and shows it again on reopen", async () => {
    window.localStorage.setItem(
      "splitz_pwa_install_dismissed_v1",
      "9999999999999",
    );
    const { unmount } = renderHarness();

    expect(
      await screen.findByRole("status", { name: "Install Aplikasi Splitz" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tutup" }));

    expect(
      screen.queryByRole("status", { name: "Install Aplikasi Splitz" }),
    ).not.toBeInTheDocument();
    expect(
      window.localStorage.getItem("splitz_pwa_install_dismissed_v1"),
    ).toBeNull();

    unmount();
    renderHarness();

    expect(
      await screen.findByRole("status", { name: "Install Aplikasi Splitz" }),
    ).toBeInTheDocument();
  });

  it("passes isIosSafari=true to fallback handler on iOS Safari when native prompt is unavailable", async () => {
    Object.defineProperty(navigator, "userAgent", {
      value:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
      configurable: true,
    });

    const onFallbackInstall = vi.fn();
    renderHarness({ onFallbackInstall });

    const installBtn = await screen.findByRole("button", {
      name: /^Install$/i,
    });
    await act(async () => {
      fireEvent.click(installBtn);
    });

    expect(onFallbackInstall).toHaveBeenCalledWith(true);
    await waitFor(() => {
      expect(
        screen.queryByRole("status", { name: "Install Aplikasi Splitz" }),
      ).not.toBeInTheDocument();
    });
  });
});
