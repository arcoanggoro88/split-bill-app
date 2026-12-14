import React from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

interface ReconciliationStripProps {
  matched: boolean;
  label: string;
  badgeText: string;
  className?: string;
}

/**
 * Reusable status indicator strip molecule showing reconciliation state & right badge.
 */
export const ReconciliationStrip: React.FC<ReconciliationStripProps> =
  React.memo(({ matched, label, badgeText, className = "" }) => {
    return (
      <div
        className={`rounded-2xl px-3.5 py-2.5 border shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between gap-2 ${
          matched
            ? "bg-white border-emerald-200"
            : "bg-white border-amber-200"
        } ${className}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {matched ? (
            <CheckCircle2
              className="size-4 text-emerald-600 shrink-0"
              strokeWidth={2}
            />
          ) : (
            <AlertCircle
              className="size-4 text-amber-600 shrink-0"
              strokeWidth={2}
            />
          )}
          <span
            className={`text-xs font-semibold truncate ${
              matched ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            {label}
          </span>
        </div>

        <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-[11px] font-medium text-zinc-600 tabular-nums shrink-0">
          {badgeText}
        </span>
      </div>
    );
  });

ReconciliationStrip.displayName = "ReconciliationStrip";
