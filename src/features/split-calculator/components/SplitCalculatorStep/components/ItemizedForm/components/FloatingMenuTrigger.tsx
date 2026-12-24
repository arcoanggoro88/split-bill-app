"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ClipboardList } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { WIZARD_HEADER_ACTION_SLOT_ID } from "@/shared/components";

interface FloatingMenuTriggerProps {
  itemCount: number;
  hasValidationError: boolean;
  isOpen: boolean;
  onClick: () => void;
}

/**
 * Floating pill trigger rendered top-right inside the sticky WizardHeader action
 * slot (with a top-right fixed fallback when rendered standalone) to open the
 * editable Order List dialog.
 */
export const FloatingMenuTrigger: React.FC<FloatingMenuTriggerProps> =
  React.memo(({ itemCount, hasValidationError, isOpen, onClick }) => {
    const { t } = useLanguage();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
      setMounted(true);
    }, []);

    if (!mounted || typeof document === "undefined") {
      return null;
    }

    const badgeClass = hasValidationError
      ? "bg-red-700 text-white"
      : itemCount > 0
        ? "bg-orange-700 text-white"
        : "bg-zinc-100 text-zinc-700";

    const iconWrapClass = hasValidationError
      ? "bg-red-50 text-red-700"
      : "bg-[#FFF3EB] text-orange-700";

    const triggerButton = (
      <button
        type="button"
        onClick={onClick}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={t.splitCalculator.floatingMenuAria(itemCount)}
        className={`pointer-events-auto anim-press relative min-h-[36px] pl-1.5 pr-2.5 py-1 rounded-full bg-white hover:bg-orange-50 text-zinc-900 border shadow-[0_4px_14px_rgba(24,24,27,0.16)] flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap transition-colors before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${
          hasValidationError ? "border-red-300" : "border-white/80"
        }`}
      >
        <span
          aria-hidden="true"
          className={`size-6 rounded-full flex items-center justify-center shrink-0 ${iconWrapClass}`}
        >
          <ClipboardList className="size-3.5" strokeWidth={2} />
        </span>
        <span>{t.splitCalculator.floatingMenuButton}</span>
        <span
          aria-hidden="true"
          className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums flex items-center justify-center shrink-0 ${badgeClass}`}
        >
          {itemCount}
        </span>
      </button>
    );

    const headerSlot = document.getElementById(WIZARD_HEADER_ACTION_SLOT_ID);
    if (headerSlot) {
      return createPortal(triggerButton, headerSlot);
    }

    return createPortal(
      <div className="fixed top-3 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[418px] pointer-events-none flex justify-end z-40">
        {triggerButton}
      </div>,
      document.body,
    );
  });

FloatingMenuTrigger.displayName = "FloatingMenuTrigger";
