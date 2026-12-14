"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft } from "lucide-react";

interface FloatingActionDockProps {
  onBack?: () => void;
  backLabel?: string;
  primaryLabel: string;
  primaryIcon?: React.ReactNode;
  onPrimaryClick: () => void;
  primaryDisabled?: boolean;
  primaryVariant?: "brand" | "subtle";
}

/**
 * Floating bottom pill action dock for linear wizard navigation & primary CTA.
 * Portaled to document.body after client mount so SSR stays clean.
 */
export const FloatingActionDock: React.FC<FloatingActionDockProps> = React.memo(
  ({
    onBack,
    backLabel = "Back",
    primaryLabel,
    primaryIcon,
    onPrimaryClick,
    primaryDisabled = false,
    primaryVariant = "brand",
  }) => {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
      setMounted(true);
    }, []);

    if (!mounted || typeof document === "undefined") {
      return null;
    }

    return createPortal(
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[418px] bg-white rounded-full p-1.5 border border-zinc-200/90 shadow-[0_8px_24px_rgba(24,24,27,0.08)] flex items-center gap-2 z-40">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label={backLabel}
            className="anim-press size-11 rounded-full bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="size-5" strokeWidth={1.75} />
          </button>
        )}
        <button
          type="button"
          onClick={onPrimaryClick}
          disabled={primaryDisabled}
          className={`anim-press flex-1 h-11 px-5 rounded-full text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            primaryVariant === "brand"
              ? "bg-orange-600 hover:bg-orange-700 text-white"
              : "bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200"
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
