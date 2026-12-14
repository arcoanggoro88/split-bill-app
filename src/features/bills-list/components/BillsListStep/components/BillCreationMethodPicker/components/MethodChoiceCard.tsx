"use client";

import React from "react";
import { ArrowRight } from "lucide-react";

interface MethodChoiceCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  disabled?: boolean;
  disabledBadge?: string;
}

/**
 * Interactive bill creation method card molecule (Manual Entry / Scan Receipt).
 */
export const MethodChoiceCard: React.FC<MethodChoiceCardProps> = React.memo(
  ({
    icon,
    title,
    description,
    onClick,
    disabled = false,
    disabledBadge,
  }) => {
    return (
      <button
        type="button"
        disabled={disabled}
        aria-disabled={disabled || undefined}
        onClick={disabled ? undefined : onClick}
        className={`w-full text-left rounded-2xl p-4 border shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-start gap-3 ${
          disabled
            ? "bg-zinc-50 border-zinc-200 opacity-80 cursor-not-allowed"
            : "anim-press bg-white hover:bg-orange-50/40 border-orange-300 cursor-pointer"
        }`}
      >
        <div
          className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${
            disabled
              ? "bg-zinc-100 text-zinc-400"
              : "bg-orange-50 text-orange-600"
          }`}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[15px] font-semibold ${
                disabled ? "text-zinc-500" : "text-zinc-900"
              }`}
            >
              {title}
            </span>
            {disabled && disabledBadge ? (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold uppercase tracking-wide shrink-0">
                {disabledBadge}
              </span>
            ) : (
              <ArrowRight
                className="size-4 text-orange-600 shrink-0"
                strokeWidth={2}
              />
            )}
          </div>
          <p
            className={`text-xs leading-relaxed mt-1 ${
              disabled ? "text-amber-800 font-medium" : "text-zinc-500"
            }`}
          >
            {description}
          </p>
        </div>
      </button>
    );
  },
);

MethodChoiceCard.displayName = "MethodChoiceCard";
