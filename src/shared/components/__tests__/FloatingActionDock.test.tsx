import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { LanguageProvider } from "../../../app/providers/LanguageProvider";
import { FloatingActionDock } from "../FloatingActionDock";
import { MainNavProvider } from "../MainNavContext";

describe("FloatingActionDock", () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.cookie = "splitz_lang=; max-age=0; path=/";
  });

  it("renders a borderless bottom CTA button with no top Back button when MainNavProvider is absent", () => {
    const onPrimaryClick = vi.fn();

    render(
      <FloatingActionDock
        onBack={vi.fn()}
        backLabel="Kembali"
        primaryLabel="Lanjut"
        onPrimaryClick={onPrimaryClick}
      />,
    );

    const primaryBtn = screen.getByRole("button", { name: "Lanjut" });
    expect(primaryBtn).toHaveClass("w-full");
    expect(primaryBtn.parentElement).toHaveClass(
      "fixed",
      "bottom-3",
      "flex-col",
      "items-end",
    );
    expect(primaryBtn.parentElement).not.toHaveClass("bg-white");
    expect(
      screen.queryByRole("button", { name: "Kembali" }),
    ).not.toBeInTheDocument();

    fireEvent.click(primaryBtn);
    expect(onPrimaryClick).toHaveBeenCalledTimes(1);
  });

  it("opens the floating main-navigation menu (excluding detail pages), enforces reachability, and closes on Escape", () => {
    const onGoHome = vi.fn();
    const onSelectStep = vi.fn();

    render(
      <LanguageProvider initialLanguage="id">
        <MainNavProvider
          value={{
            currentScreen: "bills",
            maxReachableStep: 2,
            onGoHome,
            onSelectStep,
          }}
        >
          <FloatingActionDock
            primaryLabel="Lanjut ke Pembayaran"
            onPrimaryClick={vi.fn()}
          />
        </MainNavProvider>
      </LanguageProvider>,
    );

    const navTrigger = screen.getByRole("button", {
      name: "Menu navigasi utama",
    });
    expect(navTrigger).toHaveAttribute("aria-haspopup", "menu");
    expect(navTrigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(navTrigger);
    expect(navTrigger).toHaveAttribute("aria-expanded", "true");

    const menu = screen.getByRole("menu", { name: "Menu navigasi utama" });
    expect(menu).toHaveClass("absolute", "right-0", "bottom-[calc(100%+8px)]");
    const membersItem = within(menu).getByRole("menuitem", { name: "Anggota" });
    const billsItem = within(menu).getByRole("menuitem", {
      name: "Daftar Tagihan",
    });
    const paymentItem = within(menu).getByRole("menuitem", {
      name: "Pembayaran",
    });

    expect(billsItem).toHaveAttribute("aria-current", "page");
    expect(paymentItem).toBeDisabled();
    expect(
      within(menu).queryByRole("menuitem", { name: /Detail Tagihan/i }),
    ).not.toBeInTheDocument();

    fireEvent.click(membersItem);
    expect(onSelectStep).toHaveBeenCalledWith(1);
    expect(
      screen.queryByRole("menu", { name: "Menu navigasi utama" }),
    ).not.toBeInTheDocument();

    // Reopen and close via Escape
    fireEvent.click(navTrigger);
    expect(
      screen.getByRole("menu", { name: "Menu navigasi utama" }),
    ).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("menu", { name: "Menu navigasi utama" }),
    ).not.toBeInTheDocument();

    // Reopen and close via viewport backdrop click
    fireEvent.click(navTrigger);
    const backdrop = document.querySelector(
      'div[aria-hidden="true"].fixed.inset-0',
    ) as HTMLElement | null;
    expect(backdrop).not.toBeNull();
    fireEvent.click(backdrop!);
    expect(
      screen.queryByRole("menu", { name: "Menu navigasi utama" }),
    ).not.toBeInTheDocument();

    // Navigate Home
    fireEvent.click(navTrigger);
    fireEvent.click(screen.getByRole("menuitem", { name: "Beranda" }));
    expect(onGoHome).toHaveBeenCalledTimes(1);
  });
});
