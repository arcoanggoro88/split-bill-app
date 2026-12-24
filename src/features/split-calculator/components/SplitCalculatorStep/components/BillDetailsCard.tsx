"use client";

import React from "react";
import TextField from "@mui/material/TextField";
import { AlertCircle, Receipt } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { NominalInput } from "@/shared/components";
import { BILL_NAME_MAX_LENGTH } from "../../../constants/splitConfig";

interface BillDetailsCardProps {
  billName: string;
  referenceTotal: number;
  showNameError: boolean;
  showTotalError: boolean;
  onBillNameChange: (billName: string) => void;
  onReferenceTotalChange: (referenceTotal: number) => void;
}

/**
 * Bill details card organism containing required Bill Name and Reference Total fields.
 */
export const BillDetailsCard: React.FC<BillDetailsCardProps> = React.memo(
  ({
    billName,
    referenceTotal,
    showNameError,
    showTotalError,
    onBillNameChange,
    onReferenceTotalChange,
  }) => {
    const { t } = useLanguage();

    return (
      <section className="space-y-3">
        <div className="px-1 flex items-center gap-2.5">
          <div className="size-8 rounded-full bg-[#FFF3EB] text-orange-700 flex items-center justify-center shrink-0">
            <Receipt className="size-4" strokeWidth={2} aria-hidden="true" />
          </div>
          <h2 className="text-base font-bold tracking-tight text-zinc-900">
            {t.billSetup.billDetailsTitle}
          </h2>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
          <div className="space-y-1">
            <div className="flex items-center gap-0.5">
              <label
                htmlFor="bill-name-input"
                className="text-xs font-semibold text-zinc-700"
              >
                {t.billSetup.billNameLabel}
              </label>
              <span
                aria-hidden="true"
                className="text-red-600 font-semibold text-xs"
              >
                *
              </span>
            </div>
            <TextField
              id="bill-name-input"
              fullWidth
              size="small"
              value={billName}
              onChange={(e) => onBillNameChange(e.target.value)}
              placeholder={t.billSetup.billNamePlaceholder}
              error={showNameError}
              helperText={
                showNameError ? t.billSetup.errorBillNameRequired : undefined
              }
              slotProps={{
                htmlInput: {
                  maxLength: BILL_NAME_MAX_LENGTH,
                  "aria-label": t.billSetup.billNameLabel,
                },
              }}
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-0.5">
              <label
                htmlFor="reference-total-input"
                className="text-xs font-semibold text-zinc-700"
              >
                {t.billSetup.referenceTotalLabel}
              </label>
              <span
                aria-hidden="true"
                className="text-red-600 font-semibold text-xs"
              >
                *
              </span>
            </div>
            <NominalInput
              id="reference-total-input"
              value={referenceTotal}
              onChange={onReferenceTotalChange}
              placeholder={t.billSetup.referenceTotalPlaceholder}
              ariaLabel={t.billSetup.referenceTotalLabel}
              hasError={showTotalError}
              compact
            />
            {showTotalError && (
              <p
                role="alert"
                className="text-xs text-red-700 flex items-center gap-1.5 font-medium"
              >
                <AlertCircle
                  className="size-3.5 shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>{t.billSetup.errorTotalRequired}</span>
              </p>
            )}
          </div>
        </div>
      </section>
    );
  },
);

BillDetailsCard.displayName = "BillDetailsCard";
