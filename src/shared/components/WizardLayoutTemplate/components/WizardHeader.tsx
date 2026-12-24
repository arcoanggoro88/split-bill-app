"use client";

import React, { useEffect, useRef, useState } from "react";
import { WizardStep } from "@/shared/types/bill.types";
import { Navbar } from "../../Navbar";

interface WizardHeaderProps {
  currentStep: WizardStep;
  title: string;
  subtitle: string;
  onSelectStep?: (step: WizardStep) => void;
  maxReachableStep: number;
  compactTotal?: string;
}

export const WIZARD_HEADER_ACTION_SLOT_ID = "wizard-header-action-slot";

/**
 * Sticky flat solid orange header for Wizard screens
 * displaying Navbar, screen title, subtitle, and an optional top-right action slot.
 */
export const WizardHeader: React.FC<WizardHeaderProps> = React.memo(
  ({ title, subtitle }) => {
    const headerRef = useRef<HTMLDivElement | null>(null);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
      if (typeof window === "undefined") return;
      const onScroll = () => setIsScrolled(window.scrollY > 4);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
      const el = headerRef.current;
      if (!el || typeof document === "undefined") return;

      const updateHeight = () => {
        document.documentElement.style.setProperty(
          "--wizard-header-height",
          `${el.offsetHeight}px`,
        );
      };

      updateHeight();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(updateHeight);
      observer.observe(el);
      return () => observer.disconnect();
    }, [title, subtitle]);

    return (
      <div
        ref={headerRef}
        className={`sticky top-0 z-30 bg-orange-600 text-white px-4 pt-3 pb-4 shrink-0 transition-shadow duration-200 ${
          isScrolled ? "shadow-[0_8px_20px_rgba(24,24,27,0.14)]" : ""
        }`}
      >
        <Navbar variant="onBrand" />

        <div className="mt-3 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <h1 className="min-w-0 truncate text-[22px] sm:text-2xl font-bold tracking-tight text-white leading-snug">
              {title}
            </h1>
            <div
              id={WIZARD_HEADER_ACTION_SLOT_ID}
              className="shrink-0 empty:hidden"
            />
          </div>
          <p className="text-xs text-orange-100 leading-relaxed">{subtitle}</p>
        </div>
      </div>
    );
  },
);

WizardHeader.displayName = "WizardHeader";
