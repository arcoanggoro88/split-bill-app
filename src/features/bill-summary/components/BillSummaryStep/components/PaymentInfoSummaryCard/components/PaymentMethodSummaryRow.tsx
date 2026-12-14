"use client";

import React from "react";
import IconButton from "@mui/material/IconButton";
import { Check, Copy } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { PaymentMethodIcon } from "@/shared/components";
import { BillEntry, PaymentDestination } from "@/shared/types/bill.types";
import {
  formatAssignedBillsLabel,
  formatPaymentMethodTitle,
} from "@/shared/utils/paymentMethods";
import { COPY_ICON_BUTTON_SX } from "../../../../../constants/summaryConfig";

interface PaymentMethodSummaryRowProps {
  destination: PaymentDestination;
  bills: BillEntry[];
  isCopied: boolean;
  onCopy: (id: string, copyValue: string) => void;
}

/**
 * Single payment destination row molecule inside PaymentInfoSummaryCard.
 */
export const PaymentMethodSummaryRow: React.FC<PaymentMethodSummaryRowProps> =
  React.memo(({ destination, bills, isCopied, onCopy }) => {
    const { t } = useLanguage();
    const title = formatPaymentMethodTitle(destination, {
      bankTransfer: t.billSetup.paymentProviderBankTransfer,
      other: t.billSetup.paymentProviderOther,
    });
    const acct = destination.accountNumber.trim();
    const holder = destination.accountHolder.trim();
    const note = formatAssignedBillsLabel(
      destination,
      bills,
      t.billsList.billBadge,
    );
    const copyTarget = acct || holder || title;

    return (
      <li className="rounded-xl bg-[#FAF8F6] border border-zinc-200/70 p-2.5 flex items-center gap-3">
        <PaymentMethodIcon provider={destination.provider} size="md" active />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-zinc-700 truncate">
            {title}
          </p>
          {acct && (
            <p className="text-sm font-bold text-zinc-900 tabular-nums truncate">
              {acct}
            </p>
          )}
          {holder && (
            <p className="text-xs text-zinc-500 truncate">
              {t.summary.paymentHolderPrefix} {holder}
            </p>
          )}
          {note && (
            <p className="text-[11px] font-medium text-orange-700 truncate mt-0.5">
              {note}
            </p>
          )}
        </div>
        <IconButton
          onClick={() => onCopy(destination.id, copyTarget)}
          aria-label={`${t.common.copy} ${title}`}
          sx={COPY_ICON_BUTTON_SX}
        >
          {isCopied ? (
            <Check className="size-4 text-green-600" strokeWidth={2.25} />
          ) : (
            <Copy className="size-4" strokeWidth={1.75} />
          )}
        </IconButton>
      </li>
    );
  });

PaymentMethodSummaryRow.displayName = "PaymentMethodSummaryRow";
