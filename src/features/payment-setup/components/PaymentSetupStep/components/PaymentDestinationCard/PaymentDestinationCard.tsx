"use client";

import React, { useMemo } from "react";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import { AlertCircle, Trash2 } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { PaymentMethodIcon } from "@/shared/components";
import {
  BillEntry,
  PaymentDestination,
  PaymentProvider,
} from "@/shared/types/bill.types";
import {
  formatPaymentMethodTitle,
  isPaymentDestinationEmpty,
} from "@/shared/utils/paymentMethods";
import {
  ACCOUNT_HOLDER_MAX_LENGTH,
  ACCOUNT_NUMBER_MAX_LENGTH,
  CUSTOM_METHOD_MAX_LENGTH,
  REMOVE_DESTINATION_ICON_SX,
} from "../../../../constants/paymentLimits";
import {
  BankSelectorField,
  BillAssignmentSelector,
  PaymentProviderPicker,
} from "./components";

interface PaymentDestinationCardProps {
  index: number;
  destination: PaymentDestination;
  bills: BillEntry[];
  validBillIdSet: Set<string>;
  touched: boolean;
  onUpdate: (index: number, patch: Partial<PaymentDestination>) => void;
  onSelectProvider: (index: number, provider: PaymentProvider) => void;
  onToggleBill: (index: number, billId: string) => void;
  onToggleAllBills: (index: number) => void;
  onRemove: (index: number) => void;
}

/**
 * Payment recipient destination card organism composed of provider picker,
 * bank/custom label field, account details, and bill assignments.
 */
export const PaymentDestinationCard: React.FC<PaymentDestinationCardProps> =
  React.memo(
    ({
      index,
      destination,
      bills,
      validBillIdSet,
      touched,
      onUpdate,
      onSelectProvider,
      onToggleBill,
      onToggleAllBills,
      onRemove,
    }) => {
      const { t } = useLanguage();
      const isPrimary = index === 0;
      const isBank = destination.provider === "bank_transfer";
      const isOther = destination.provider === "other";
      const isOptionalEmpty =
        !isPrimary && isPaymentDestinationEmpty(destination);
      const validateThisCard = touched && (isPrimary || !isOptionalEmpty);

      const showBankError =
        validateThisCard && isBank && destination.providerLabel.trim() === "";
      const showCustomMethodError =
        validateThisCard && isOther && destination.providerLabel.trim() === "";
      const showAccountError =
        validateThisCard && destination.accountNumber.trim() === "";

      const selectedBillIds = useMemo(
        () =>
          (destination.billIds ?? []).filter((id) => validBillIdSet.has(id)),
        [destination.billIds, validBillIdSet],
      );

      const showBillsError =
        validateThisCard && bills.length > 0 && selectedBillIds.length === 0;

      const title = formatPaymentMethodTitle(destination, {
        bankTransfer: t.billSetup.paymentProviderBankTransfer,
        other: t.billSetup.paymentProviderOther,
      });

      const accountLabel =
        isBank || isOther
          ? t.billSetup.paymentAccountNumberLabel
          : t.billSetup.paymentPhoneNumberLabel;

      return (
        <section
          aria-label={t.paymentSetup.destinationBadge(index + 1)}
          className={`anim-enter-item bg-white rounded-2xl p-4 border shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3 ${
            showBankError ||
            showCustomMethodError ||
            showAccountError ||
            showBillsError
              ? "border-red-300"
              : "border-zinc-200/80"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <PaymentMethodIcon
                provider={destination.provider}
                size="md"
                active
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-sm font-bold text-zinc-900">
                    {t.paymentSetup.destinationBadge(index + 1)}
                  </span>
                  {isPrimary ? (
                    <span
                      aria-hidden="true"
                      className="text-red-600 font-bold text-sm leading-none"
                    >
                      *
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-zinc-100 text-zinc-600">
                      {t.paymentSetup.optionalBadge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 truncate mt-0.5">{title}</p>
              </div>
            </div>

            {!isPrimary && (
              <IconButton
                onClick={() => onRemove(index)}
                aria-label={t.billSetup.paymentRemoveAria(
                  t.paymentSetup.destinationBadge(index + 1),
                )}
                sx={REMOVE_DESTINATION_ICON_SX}
              >
                <Trash2 className="size-4" strokeWidth={1.75} />
              </IconButton>
            )}
          </div>

          <PaymentProviderPicker
            selectedProvider={destination.provider}
            onSelect={(provider) => onSelectProvider(index, provider)}
          />

          <div className="rounded-xl border border-zinc-200/80 bg-[#FAF8F6] p-3 space-y-2.5">
            {isBank && (
              <BankSelectorField
                bankName={destination.providerLabel}
                showError={showBankError}
                ariaLabel={
                  isPrimary
                    ? t.billSetup.paymentBankNameLabel
                    : `${t.billSetup.paymentBankNameLabel} ${index + 1}`
                }
                onChange={(providerLabel) =>
                  onUpdate(index, { providerLabel })
                }
              />
            )}

            {isOther && (
              <TextField
                fullWidth
                size="small"
                value={destination.providerLabel}
                onChange={(e) =>
                  onUpdate(index, { providerLabel: e.target.value })
                }
                placeholder={t.billSetup.paymentCustomMethodPlaceholder}
                error={showCustomMethodError}
                helperText={
                  showCustomMethodError
                    ? t.billSetup.errorPaymentCustomMethodRequired
                    : undefined
                }
                slotProps={{
                  htmlInput: {
                    maxLength: CUSTOM_METHOD_MAX_LENGTH,
                    "aria-label": isPrimary
                      ? t.billSetup.paymentCustomMethodLabel
                      : `${t.billSetup.paymentCustomMethodLabel} ${index + 1}`,
                  },
                }}
              />
            )}

            <div className="grid grid-cols-1 gap-2.5">
              <div className="space-y-1">
                <label
                  htmlFor={`pay-account-${destination.id}`}
                  className="text-xs font-semibold text-zinc-700 block"
                >
                  {accountLabel}
                </label>
                <TextField
                  id={`pay-account-${destination.id}`}
                  fullWidth
                  size="small"
                  value={destination.accountNumber}
                  onChange={(e) =>
                    onUpdate(index, { accountNumber: e.target.value })
                  }
                  placeholder={
                    isBank || isOther
                      ? t.billSetup.paymentAccountPlaceholder
                      : t.billSetup.paymentPhonePlaceholder
                  }
                  error={showAccountError}
                  helperText={
                    showAccountError
                      ? t.billSetup.errorPaymentAccountRequired
                      : undefined
                  }
                  slotProps={{
                    htmlInput: {
                      maxLength: ACCOUNT_NUMBER_MAX_LENGTH,
                      inputMode: "tel",
                      "aria-label": isPrimary
                        ? accountLabel
                        : `${accountLabel} ${index + 1}`,
                    },
                  }}
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`pay-holder-${destination.id}`}
                  className="text-xs font-semibold text-zinc-700 block"
                >
                  {t.billSetup.paymentAccountHolderLabel}
                </label>
                <TextField
                  id={`pay-holder-${destination.id}`}
                  fullWidth
                  size="small"
                  value={destination.accountHolder}
                  onChange={(e) =>
                    onUpdate(index, { accountHolder: e.target.value })
                  }
                  placeholder={t.billSetup.paymentAccountHolderPlaceholder}
                  slotProps={{
                    htmlInput: {
                      maxLength: ACCOUNT_HOLDER_MAX_LENGTH,
                      "aria-label": isPrimary
                        ? t.billSetup.paymentAccountHolderLabel
                        : `${t.billSetup.paymentAccountHolderLabel} ${index + 1}`,
                    },
                  }}
                />
              </div>

              {bills.length > 0 && (
                <BillAssignmentSelector
                  bills={bills}
                  selectedBillIds={selectedBillIds}
                  showError={showBillsError}
                  onToggleBill={(billId) => onToggleBill(index, billId)}
                  onToggleAllBills={() => onToggleAllBills(index)}
                />
              )}
            </div>
          </div>

          {validateThisCard &&
            (showBankError || showCustomMethodError || showAccountError) && (
              <p
                role="alert"
                className="text-xs text-red-600 flex items-center gap-1.5 font-medium"
              >
                <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
                <span>
                  {isPrimary
                    ? t.paymentSetup.errorAtLeastOneRequired
                    : t.paymentSetup.errorIncompleteOptional}
                </span>
              </p>
            )}
        </section>
      );
    },
  );

PaymentDestinationCard.displayName = "PaymentDestinationCard";
