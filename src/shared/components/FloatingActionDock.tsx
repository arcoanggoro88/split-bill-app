"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Home, Menu, Receipt, Users, Wallet, X } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { MainNavContextValue, useMainNav } from "./MainNavContext";

interface FloatingActionDockProps {
  onBack?: () => void;
  backLabel?: string;
  primaryLabel: string;
  primaryIcon?: React.ReactNode;
  onPrimaryClick: () => void;
  primaryDisabled?: boolean;
  primaryVariant?: "brand" | "subtle";
}

interface FloatingMainNavButtonProps {
  mainNav: MainNavContextValue;
}

const FloatingMainNavButton: React.FC<FloatingMainNavButtonProps> = React.memo(
  ({ mainNav }) => {
    const { t } = useLanguage();
    const [menuOpen, setMenuOpen] = useState(false);
    const triggerRef = useRef<HTMLButtonElement | null>(null);

    const closeMenu = useCallback((restoreFocus = false) => {
      setMenuOpen(false);
      if (restoreFocus) {
        triggerRef.current?.focus();
      }
    }, []);

    useEffect(() => {
      if (!menuOpen || typeof window === "undefined") return;
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          closeMenu(true);
        }
      };
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }, [closeMenu, menuOpen]);

    const items = [
      {
        key: "home",
        label: t.common.home,
        icon: Home,
        active: mainNav.currentScreen === "home",
        disabled: false,
        onSelect: () => {
          closeMenu();
          mainNav.onGoHome();
        },
      },
      {
        key: "members",
        label: t.steps.members,
        icon: Users,
        active: mainNav.currentScreen === "members",
        disabled: false,
        onSelect: () => {
          closeMenu();
          mainNav.onSelectStep(1);
        },
      },
      {
        key: "bills",
        label: t.billsList.title,
        icon: Receipt,
        active: mainNav.currentScreen === "bills",
        disabled: mainNav.maxReachableStep < 2,
        onSelect: () => {
          closeMenu();
          mainNav.onSelectStep(2);
        },
      },
      {
        key: "payment",
        label: t.steps.payment,
        icon: Wallet,
        active: mainNav.currentScreen === "payment",
        disabled: mainNav.maxReachableStep < 3,
        onSelect: () => {
          closeMenu();
          mainNav.onSelectStep(3);
        },
      },
    ];

    return (
      <div className="relative pointer-events-none">
        {menuOpen &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              className="fixed inset-0 z-[39]"
              aria-hidden="true"
              onClick={() => closeMenu(false)}
            />,
            document.body,
          )}

        {menuOpen && (
          <div
            role="menu"
            aria-label={t.common.navMenuAria}
            className="pointer-events-auto anim-fade-up absolute bottom-[calc(100%+8px)] right-0 z-10 w-56 bg-white rounded-2xl border border-zinc-200/90 shadow-[0_12px_32px_rgba(24,24,27,0.16)] p-1.5 space-y-0.5"
          >
            <p className="px-3 pt-1.5 pb-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              {t.common.navMenuTitle}
            </p>
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  aria-current={item.active ? "page" : undefined}
                  onClick={item.onSelect}
                  className={`w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-sm font-semibold text-left transition-colors ${
                    item.active
                      ? "bg-orange-50 text-orange-700"
                      : item.disabled
                        ? "bg-zinc-50/70 text-zinc-500 cursor-not-allowed"
                        : "text-zinc-800 hover:bg-zinc-100"
                  }`}
                >
                  <Icon
                    className="size-4 shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <button
          ref={triggerRef}
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label={t.common.navMenuAria}
          className={`pointer-events-auto anim-press size-11 rounded-full border shadow-[0_6px_18px_rgba(24,24,27,0.12)] flex items-center justify-center shrink-0 transition-colors ${
            menuOpen
              ? "bg-orange-700 text-white border-orange-700"
              : "bg-white hover:bg-orange-50 text-zinc-800 border-zinc-200/90"
          }`}
        >
          {menuOpen ? (
            <X className="size-4.5" strokeWidth={2.25} aria-hidden="true" />
          ) : (
            <Menu className="size-4.5" strokeWidth={2} aria-hidden="true" />
          )}
        </button>
      </div>
    );
  },
);

FloatingMainNavButton.displayName = "FloatingMainNavButton";

/**
 * Floating bottom action dock with a borderless primary CTA pill and an
 * optional compact floating button for top-level main menu navigation.
 * Portaled to document.body after client mount so SSR stays clean.
 */
export const FloatingActionDock: React.FC<FloatingActionDockProps> = React.memo(
  ({
    primaryLabel,
    primaryIcon,
    onPrimaryClick,
    primaryDisabled = false,
    primaryVariant = "brand",
  }) => {
    const mainNav = useMainNav();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
      setMounted(true);
    }, []);

    if (!mounted || typeof document === "undefined") {
      return null;
    }

    return createPortal(
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[418px] pointer-events-none flex flex-col items-end gap-2.5 z-40">
        {mainNav && <FloatingMainNavButton mainNav={mainNav} />}

        <button
          type="button"
          onClick={onPrimaryClick}
          disabled={primaryDisabled}
          className={`pointer-events-auto anim-press w-full h-11 px-5 rounded-full text-sm font-semibold shadow-[0_6px_18px_rgba(24,24,27,0.14)] flex items-center justify-center gap-2 disabled:bg-zinc-200 disabled:text-zinc-600 disabled:border-transparent disabled:shadow-none disabled:hover:bg-zinc-200 disabled:cursor-not-allowed ${
            primaryVariant === "brand"
              ? "bg-orange-600 hover:bg-orange-700 text-white"
              : "bg-white hover:bg-orange-50 text-orange-700 border border-orange-200"
          }`}
        >
          <span>{primaryLabel}</span>
          {primaryIcon}
        </button>
      </div>,
      document.body,
    );
  },
);

FloatingActionDock.displayName = "FloatingActionDock";
