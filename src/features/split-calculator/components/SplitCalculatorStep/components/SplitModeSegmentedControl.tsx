"use client";

import React from "react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { SplitMode } from "@/shared/types/bill.types";
import { SPLIT_MODES } from "../../../constants/splitConfig";

interface SplitModeSegmentedControlProps {
  activeMode: SplitMode;
  onSelectMode: (mode: SplitMode) => void;
}

/**
 * Pure CSS sliding segmented tab control molecule for switching Equal vs Itemized split.
 */
export const SplitModeSegmentedControl: React.FC<SplitModeSegmentedControlProps> =
  React.memo(({ activeMode, onSelectMode }) => {
    const { t } = useLanguage();

    return (
      <div
        role="tablist"
        aria-label={t.splitCalculator.title}
        className="relative bg-zinc-200/65 p-[3px] rounded-full inline-grid grid-cols-2 shrink-0"
      >
        <span
          aria-hidden="true"
          className={`absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] rounded-full bg-white shadow-[0_1px_2px_rgba(24,24,27,0.08)] pointer-events-none transition-transform duration-200 ease-out ${
            activeMode === "equal" ? "translate-x-0" : "translate-x-full"
          }`}
        />
        {SPLIT_MODES.map((mode) => {
          const active = activeMode === mode;
          const label =
            mode === "equal"
              ? t.splitCalculator.modeEqual
              : t.splitCalculator.modeItemized;
          return (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectMode(mode)}
              className={`relative z-10 h-8 px-2.5 sm:px-3 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors duration-150 before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${
                active ? "text-zinc-900" : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    );
  });

SplitModeSegmentedControl.displayName = "SplitModeSegmentedControl";
