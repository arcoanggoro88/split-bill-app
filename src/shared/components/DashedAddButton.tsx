import React from "react";
import { Plus } from "lucide-react";

interface DashedAddButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Standardized flat dashed secondary action button used across list/form sections.
 */
export const DashedAddButton: React.FC<DashedAddButtonProps> = React.memo(
  ({ label, onClick, disabled = false, className = "" }) => {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`anim-press w-full min-h-[44px] px-4 rounded-2xl border border-dashed border-orange-300 bg-white hover:bg-orange-50/70 text-orange-700 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      >
        <Plus className="size-4" strokeWidth={2.25} />
        <span>{label}</span>
      </button>
    );
  },
);

DashedAddButton.displayName = "DashedAddButton";
