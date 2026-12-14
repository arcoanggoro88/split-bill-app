"use client";

import React, { useCallback } from "react";
import {
  formatNominalInput,
  parseNominalInput,
} from "../utils/formatCurrency";

interface NominalInputProps {
  id?: string;
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  hasError?: boolean;
  compact?: boolean;
}

/**
 * Standardized fixed-nominal Indonesian Rupiah (Rp) input atom.
 */
export const NominalInput: React.FC<NominalInputProps> = React.memo(
  ({
    id,
    value,
    onChange,
    placeholder = "0",
    disabled = false,
    ariaLabel,
    hasError = false,
    compact = false,
  }) => {
    const displayValue = formatNominalInput(value);

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange(parseNominalInput(e.target.value));
      },
      [onChange],
    );

    return (
      <div
        className={`${
          compact ? "h-10" : "h-11"
        } bg-zinc-100 rounded-xl px-3 flex items-center gap-2 border transition-colors duration-150 ${
          hasError
            ? "border-red-400 bg-red-50/40 focus-within:ring-2 focus-within:ring-red-500/25 focus-within:bg-white"
            : "border-transparent focus-within:ring-2 focus-within:ring-orange-500/25 focus-within:border-orange-500 focus-within:bg-white"
        } ${disabled ? "opacity-50 pointer-events-none" : ""}`}
      >
        <span className="text-sm font-medium text-zinc-400 select-none shrink-0">
          Rp
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={displayValue}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={ariaLabel}
          className="w-full bg-transparent text-sm font-medium text-zinc-900 placeholder:text-zinc-400 focus:outline-none tabular-nums"
        />
      </div>
    );
  },
);

NominalInput.displayName = "NominalInput";
