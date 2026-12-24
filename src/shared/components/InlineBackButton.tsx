"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";

interface InlineBackButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Compact inline back-navigation link with a 44px minimum touch target.
 */
export const InlineBackButton: React.FC<InlineBackButtonProps> = React.memo(
  ({ label, onClick, disabled = false, className = "" }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`min-h-[44px] min-w-0 py-1.5 inline-flex items-center gap-1.5 px-1 text-xs font-semibold text-zinc-700 hover:text-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      <ArrowLeft
        className="size-3.5 shrink-0"
        strokeWidth={2}
        aria-hidden="true"
      />
      <span className="truncate">{label}</span>
    </button>
  ),
);

InlineBackButton.displayName = "InlineBackButton";
