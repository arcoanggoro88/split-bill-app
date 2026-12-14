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
        className="relative bg-zinc-200/70 p-1 rounded-2xl grid grid-cols-2 gap-1"
      >
        <span
          aria-hidden="true"
          data-position={activeMode === "equal" ? "start" : "end"}
          className="anim-segment-thumb"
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
              className={`relative z-10 min-h-[40px] rounded-xl text-sm font-semibold transition-colors duration-150 cursor-pointer ${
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
