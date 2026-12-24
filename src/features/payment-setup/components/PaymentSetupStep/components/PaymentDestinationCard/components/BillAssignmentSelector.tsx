"use client";

import React from "react";
import { AlertCircle, Check, Receipt } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { BillEntry } from "@/shared/types/bill.types";

interface BillAssignmentSelectorProps {
  bills: BillEntry[];
  selectedBillIds: string[];
  showError: boolean;
  onToggleBill: (billId: string) => void;
  onToggleAllBills: () => void;
}

/**
 * Multi-bill assignment selector ("Untuk Tagihan") molecule on PaymentDestinationCard.
 */
export const BillAssignmentSelector: React.FC<BillAssignmentSelectorProps> =
  React.memo(
    ({ bills, selectedBillIds, showError, onToggleBill, onToggleAllBills }) => {
      const { t } = useLanguage();
      const selectedSet = new Set(selectedBillIds);
      const allBillsSelected =
        bills.length > 0 && bills.every((b) => selectedSet.has(b.id));

      return (
        <div className="space-y-1.5 pt-1 border-t border-zinc-200/70">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Receipt
                className="size-3.5 text-orange-600 shrink-0"
                strokeWidth={1.75}
              />
              <span className="text-xs font-semibold text-zinc-700 inline-flex items-center gap-0.5">
                {t.paymentSetup.forBillsLabel}
                <span
                  aria-hidden="true"
                  className="text-red-600 font-semibold text-xs"
                >
                  *
                </span>
              </span>
            </div>

            {bills.length > 1 && (
              <button
                type="button"
                onClick={onToggleAllBills}
                className={`min-h-[28px] px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  allBillsSelected
                    ? "bg-orange-600 text-white border-orange-600"
                    : "bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-100"
                }`}
              >
                {allBillsSelected && (
                  <Check className="size-3" strokeWidth={2.5} />
                )}
                <span>{t.splitCalculator.selectAll}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {bills.map((bill, billIdx) => {
              const isSelected = selectedSet.has(bill.id);
              const label = `${t.billsList.billBadge(billIdx + 1)}: ${bill.billName.trim()}`;
              return (
                <button
                  key={bill.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onToggleBill(bill.id)}
                  className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? "bg-orange-600 text-white border-orange-600"
                      : "bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-100"
                  }`}
                >
                  {isSelected && (
                    <Check className="size-3.5 shrink-0" strokeWidth={2.5} />
                  )}
                  <span className="truncate max-w-[240px]">{label}</span>
                </button>
              );
            })}
          </div>

          {showError && (
            <p
              role="alert"
              className="text-xs text-red-600 flex items-center gap-1.5 font-medium"
            >
              <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
              <span>{t.paymentSetup.errorBillSelectionRequired}</span>
            </p>
          )}
        </div>
      );
    },
  );

BillAssignmentSelector.displayName = "BillAssignmentSelector";
