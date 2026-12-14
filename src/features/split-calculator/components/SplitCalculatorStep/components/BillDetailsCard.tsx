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
      <section className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Receipt className="size-4" strokeWidth={1.75} />
          </div>
          <h2 className="text-base font-semibold text-zinc-900">
            {t.billSetup.billDetailsTitle}
          </h2>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="bill-name-input"
              className="text-xs font-semibold text-zinc-700"
            >
              {t.billSetup.billNameLabel}
            </label>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-orange-600">
              {t.common.required}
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
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="reference-total-input"
              className="text-xs font-semibold text-zinc-700"
            >
              {t.billSetup.referenceTotalLabel}
            </label>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-orange-600">
              {t.common.required}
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
              className="text-xs text-red-600 flex items-center gap-1.5 font-medium"
            >
              <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
              <span>{t.billSetup.errorTotalRequired}</span>
            </p>
          )}
        </div>
      </section>
    );
  },
);

BillDetailsCard.displayName = "BillDetailsCard";
