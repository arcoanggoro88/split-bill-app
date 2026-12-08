'use client';

import React, { useState } from 'react';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import { AlertCircle, ArrowRight, Check, Plus, Receipt, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { FloatingActionDock } from '../../../shared/components/FloatingActionDock';
import {
  deduplicatePaymentMethods,
  formatPaymentMethodTitle,
  isPaymentDestinationEmpty,
  isSinglePaymentDestinationValid,
  PAYMENT_PROVIDERS,
  PaymentMethodIcon,
  POPULAR_BANKS,
} from '../../../shared/components/PaymentMethodIcon';
import {
  BillEntry,
  createEmptyPaymentDestination,
  PaymentDestination,
  PaymentProvider,
} from '../../../shared/types/bill.types';

interface PaymentSetupStepProps {
  memberCount: number;
  bills: BillEntry[];
  paymentMethods: PaymentDestination[];
  onUpdatePaymentMethods: (methods: PaymentDestination[]) => void;
  onBack: () => void;
  onNext: () => void;
  onShowToast: (message: string) => void;
}

/**
 * Multi-recipient payment step.
 * - Destination #1 is strictly required; extra destinations are optional.
 * - Maximum number of destinations is capped strictly to `memberCount` (min 1).
 * - Replaces free-text bill note with a multi-select bill selector ("Untuk Tagihan").
 */
export const PaymentSetupStep: React.FC<PaymentSetupStepProps> = ({
  memberCount,
  bills,
  paymentMethods,
  onUpdatePaymentMethods,
  onBack,
  onNext,
  onShowToast,
}) => {
  const { t } = useLanguage();
  const [touched, setTouched] = useState(false);

  const maxDestinations = Math.max(1, memberCount);
  const validBillIdSet = new Set(bills.map((b) => b.id));

  // Always show at least 1 card (capped at memberCount)
  const displayedDestinations =
    paymentMethods.length > 0
      ? paymentMethods.slice(0, maxDestinations)
      : [
          createEmptyPaymentDestination(
            'pay-primary',
            bills.map((b) => b.id)
          ),
        ];

  const canAddMore = displayedDestinations.length < maxDestinations;

  const getProviderChipLabel = (provider: PaymentProvider, fallback: string) => {
    if (provider === 'bank_transfer') return t.billSetup.paymentProviderBankTransfer;
    if (provider === 'other') return t.billSetup.paymentProviderOther;
    return fallback;
  };

  const commitDestinations = (next: PaymentDestination[]) => {
    onUpdatePaymentMethods(next);
  };

  const handleUpdateAt = (index: number, patch: Partial<PaymentDestination>) => {
    const next = displayedDestinations.map((dest, idx) =>
      idx === index ? { ...dest, ...patch } : dest
    );
    commitDestinations(next);
  };

  const handleSelectProvider = (index: number, provider: PaymentProvider) => {
    const target = displayedDestinations[index];
    if (!target || target.provider === provider) return;
    handleUpdateAt(index, {
      provider,
      providerLabel: '',
    });
  };

  const handleToggleBillForDestination = (destIndex: number, billId: string) => {
    const target = displayedDestinations[destIndex];
    if (!target) return;

    const currentIds = (target.billIds ?? []).filter((id) => validBillIdSet.has(id));
    const isCurrentlySelected = currentIds.includes(billId);

    const next = displayedDestinations.map((dest, idx) => {
      const cleanIds = (dest.billIds ?? []).filter((id) => validBillIdSet.has(id));
      if (idx === destIndex) {
        const updatedIds = isCurrentlySelected
          ? cleanIds.filter((id) => id !== billId)
          : [...cleanIds, billId];
        return { ...dest, billIds: updatedIds, note: '' };
      }
      // Keep bill assignment unique across recipients when selecting ON on another card
      if (!isCurrentlySelected && cleanIds.includes(billId)) {
        return {
          ...dest,
          billIds: cleanIds.filter((id) => id !== billId),
          note: '',
        };
      }
      return dest;
    });

    commitDestinations(next);
  };

  const handleToggleAllBillsForDestination = (destIndex: number) => {
    const target = displayedDestinations[destIndex];
    if (!target) return;

    const allIds = bills.map((b) => b.id);
    const currentIds = (target.billIds ?? []).filter((id) => validBillIdSet.has(id));
    const allSelected =
      allIds.length > 0 && allIds.every((id) => currentIds.includes(id));

    const next = displayedDestinations.map((dest, idx) => {
      if (idx === destIndex) {
        return { ...dest, billIds: allSelected ? [] : allIds, note: '' };
      }
      if (!allSelected) {
        return { ...dest, billIds: [], note: '' };
      }
      return dest;
    });

    commitDestinations(next);
  };

  const handleAddDestination = () => {
    if (!canAddMore) return;
    commitDestinations([
      ...displayedDestinations,
      createEmptyPaymentDestination(),
    ]);
  };

  const handleRemoveDestination = (index: number) => {
    if (index === 0) return;
    commitDestinations(displayedDestinations.filter((_, idx) => idx !== index));
  };

  const assignedAcrossDisplayed = new Set(
    displayedDestinations.flatMap((d) =>
      (d.billIds ?? []).filter((id) => validBillIdSet.has(id))
    )
  );
  const hasUnassignedBills =
    bills.length > 0 && bills.some((b) => !assignedAcrossDisplayed.has(b.id));

  const handleContinue = () => {
    setTouched(true);

    const primary = displayedDestinations[0];
    if (!isSinglePaymentDestinationValid(primary)) {
      onShowToast(t.paymentSetup.errorAtLeastOneRequired);
      return;
    }

    const primaryBillIds = (primary.billIds ?? []).filter((id) =>
      validBillIdSet.has(id)
    );
    if (bills.length > 0 && primaryBillIds.length === 0) {
      onShowToast(t.paymentSetup.errorBillSelectionRequired);
      return;
    }

    const optionals = displayedDestinations.slice(1);
    for (const opt of optionals) {
      if (!isPaymentDestinationEmpty(opt)) {
        if (!isSinglePaymentDestinationValid(opt)) {
          onShowToast(t.paymentSetup.errorIncompleteOptional);
          return;
        }
        const optBillIds = (opt.billIds ?? []).filter((id) =>
          validBillIdSet.has(id)
        );
        if (bills.length > 0 && optBillIds.length === 0) {
          onShowToast(t.paymentSetup.errorBillSelectionRequired);
          return;
        }
      }
    }

    const nonEmpty = [
      primary,
      ...optionals.filter((opt) => !isPaymentDestinationEmpty(opt)),
    ];

    const assignedAcrossFinal = new Set(
      nonEmpty.flatMap((d) =>
        (d.billIds ?? []).filter((id) => validBillIdSet.has(id))
      )
    );
    if (bills.length > 0 && bills.some((b) => !assignedAcrossFinal.has(b.id))) {
      onShowToast(t.paymentSetup.errorUnassignedBills);
      return;
    }

    const deduplicated = deduplicatePaymentMethods(nonEmpty, validBillIdSet);
    commitDestinations(deduplicated);
    onNext();
  };

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-4 pt-3.5 pb-24 space-y-3">
        {displayedDestinations.map((dest, index) => {
          const isPrimary = index === 0;
          const isBank = dest.provider === 'bank_transfer';
          const isOther = dest.provider === 'other';
          const isOptionalEmpty = !isPrimary && isPaymentDestinationEmpty(dest);
          const validateThisCard = touched && (isPrimary || !isOptionalEmpty);

          const showBankError =
            validateThisCard && isBank && dest.providerLabel.trim().length === 0;
          const showCustomMethodError =
            validateThisCard && isOther && dest.providerLabel.trim().length === 0;
          const showAccountError =
            validateThisCard && dest.accountNumber.trim().length === 0;

          const title = formatPaymentMethodTitle(dest, {
            bankTransfer: t.billSetup.paymentProviderBankTransfer,
            other: t.billSetup.paymentProviderOther,
          });
          const accountLabel =
            isBank || isOther
              ? t.billSetup.paymentAccountNumberLabel
              : t.billSetup.paymentPhoneNumberLabel;

          const selectedBillIds = (dest.billIds ?? []).filter((id) =>
            validBillIdSet.has(id)
          );
          const showBillsError =
            validateThisCard && bills.length > 0 && selectedBillIds.length === 0;
          const allBillsSelected =
            bills.length > 0 &&
            bills.every((b) => selectedBillIds.includes(b.id));

          return (
            <section
              key={dest.id}
              aria-label={t.paymentSetup.destinationBadge(index + 1)}
              className={`anim-enter-item bg-white rounded-2xl p-4 border shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3 ${
                showBankError ||
                showCustomMethodError ||
                showAccountError ||
                showBillsError
                  ? 'border-red-300'
                  : 'border-zinc-200/80'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <PaymentMethodIcon provider={dest.provider} size="md" active />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-bold text-zinc-900">
                        {t.paymentSetup.destinationBadge(index + 1)}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${
                          isPrimary
                            ? 'bg-orange-50 text-orange-700'
                            : 'bg-zinc-100 text-zinc-600'
                        }`}
                      >
                        {isPrimary
                          ? t.paymentSetup.requiredBadge
                          : t.paymentSetup.optionalBadge}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 truncate mt-0.5">{title}</p>
                  </div>
                </div>

                {!isPrimary && (
                  <IconButton
                    onClick={() => handleRemoveDestination(index)}
                    aria-label={t.billSetup.paymentRemoveAria(
                      t.paymentSetup.destinationBadge(index + 1)
                    )}
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: '12px',
                      color: '#A1A1AA',
                      '&:hover': { color: '#DC2626', backgroundColor: '#FEF2F2' },
                    }}
                  >
                    <Trash2 className="size-4" strokeWidth={1.75} />
                  </IconButton>
                )}
              </div>

              {/* Provider Picker Chips */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-zinc-700">
                  {t.billSetup.paymentPickerLabel}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PAYMENT_PROVIDERS.map((meta) => {
                    const chipLabel = getProviderChipLabel(meta.id, meta.defaultLabel);
                    const isSelected = dest.provider === meta.id;
                    return (
                      <button
                        key={meta.id}
                        type="button"
                        onClick={() => handleSelectProvider(index, meta.id)}
                        aria-pressed={isSelected}
                        style={
                          isSelected
                            ? {
                                backgroundColor: meta.tintColor,
                                borderColor: meta.badgeColor,
                              }
                            : undefined
                        }
                        className={`min-h-[38px] pl-2 pr-3 rounded-xl border text-xs inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
                          isSelected
                            ? 'font-bold text-zinc-900'
                            : 'font-semibold text-zinc-600 border-zinc-200/80 bg-[#FAF8F6] hover:bg-zinc-100'
                        }`}
                      >
                        <PaymentMethodIcon
                          provider={meta.id}
                          size="sm"
                          active={isSelected}
                        />
                        <span>{chipLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Form Fields */}
              <div className="rounded-xl border border-zinc-200/80 bg-[#FAF8F6] p-3 space-y-2.5">
                {isBank && (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR_BANKS.map((bank) => {
                        const bankSelected =
                          dest.providerLabel.trim().toLowerCase() === bank.toLowerCase();
                        return (
                          <Chip
                            key={bank}
                            label={bank}
                            clickable
                            size="small"
                            color={bankSelected ? 'primary' : 'default'}
                            variant={bankSelected ? 'filled' : 'outlined'}
                            onClick={() => handleUpdateAt(index, { providerLabel: bank })}
                            sx={{
                              borderRadius: '10px',
                              fontWeight: 600,
                              backgroundColor: bankSelected ? '#EA580C' : '#FFFFFF',
                            }}
                          />
                        );
                      })}
                    </div>

                    <TextField
                      fullWidth
                      size="small"
                      value={dest.providerLabel}
                      onChange={(e) =>
                        handleUpdateAt(index, { providerLabel: e.target.value })
                      }
                      placeholder={t.billSetup.paymentBankNamePlaceholder}
                      error={showBankError}
                      helperText={
                        showBankError ? t.billSetup.errorPaymentBankRequired : undefined
                      }
                      slotProps={{
                        htmlInput: {
                          maxLength: 30,
                          'aria-label': isPrimary
                            ? t.billSetup.paymentBankNameLabel
                            : `${t.billSetup.paymentBankNameLabel} ${index + 1}`,
                        },
                      }}
                    />
                  </div>
                )}

                {isOther && (
                  <TextField
                    fullWidth
                    size="small"
                    value={dest.providerLabel}
                    onChange={(e) =>
                      handleUpdateAt(index, { providerLabel: e.target.value })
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
                        maxLength: 40,
                        'aria-label': isPrimary
                          ? t.billSetup.paymentCustomMethodLabel
                          : `${t.billSetup.paymentCustomMethodLabel} ${index + 1}`,
                      },
                    }}
                  />
                )}

                <div className="grid grid-cols-1 gap-2.5">
                  <div className="space-y-1">
                    <label
                      htmlFor={`pay-account-${dest.id}`}
                      className="text-xs font-semibold text-zinc-700 block"
                    >
                      {accountLabel}
                    </label>
                    <TextField
                      id={`pay-account-${dest.id}`}
                      fullWidth
                      size="small"
                      value={dest.accountNumber}
                      onChange={(e) =>
                        handleUpdateAt(index, { accountNumber: e.target.value })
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
                          maxLength: 50,
                          inputMode: 'tel',
                          'aria-label': isPrimary
                            ? accountLabel
                            : `${accountLabel} ${index + 1}`,
                        },
                      }}
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor={`pay-holder-${dest.id}`}
                      className="text-xs font-semibold text-zinc-700 block"
                    >
                      {t.billSetup.paymentAccountHolderLabel}
                    </label>
                    <TextField
                      id={`pay-holder-${dest.id}`}
                      fullWidth
                      size="small"
                      value={dest.accountHolder}
                      onChange={(e) =>
                        handleUpdateAt(index, { accountHolder: e.target.value })
                      }
                      placeholder={t.billSetup.paymentAccountHolderPlaceholder}
                      slotProps={{
                        htmlInput: {
                          maxLength: 60,
                          'aria-label': isPrimary
                            ? t.billSetup.paymentAccountHolderLabel
                            : `${t.billSetup.paymentAccountHolderLabel} ${index + 1}`,
                        },
                      }}
                    />
                  </div>

                  {/* Multi-select Bill Selector ("Untuk Tagihan") */}
                  {bills.length > 0 && (
                    <div className="space-y-1.5 pt-1 border-t border-zinc-200/70">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Receipt
                            className="size-3.5 text-orange-600 shrink-0"
                            strokeWidth={1.75}
                          />
                          <span className="text-xs font-semibold text-zinc-700">
                            {t.paymentSetup.forBillsLabel}
                          </span>
                          <span className="text-[10px] font-semibold text-orange-600 uppercase tracking-wide">
                            {t.common.required}
                          </span>
                        </div>

                        {bills.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleToggleAllBillsForDestination(index)}
                            className={`min-h-[28px] px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                              allBillsSelected
                                ? 'bg-orange-600 text-white border-orange-600'
                                : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-100'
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
                          const isSelected = selectedBillIds.includes(bill.id);
                          const label = `${t.billsList.billBadge(billIdx + 1)}: ${bill.billName.trim()}`;
                          return (
                            <button
                              key={bill.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() =>
                                handleToggleBillForDestination(index, bill.id)
                              }
                              className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                                isSelected
                                  ? 'bg-orange-600 text-white border-orange-600'
                                  : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-100'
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
                      {showBillsError && (
                        <p
                          role="alert"
                          className="text-xs text-red-600 flex items-center gap-1.5 font-medium"
                        >
                          <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
                          <span>{t.paymentSetup.errorBillSelectionRequired}</span>
                        </p>
                      )}
                    </div>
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
        })}

        {touched && hasUnassignedBills && (
          <p
            role="alert"
            className="rounded-2xl px-3.5 py-2.5 bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2 font-medium"
          >
            <AlertCircle className="size-4 text-red-600 shrink-0" strokeWidth={2} />
            <span>{t.paymentSetup.errorUnassignedBills}</span>
          </p>
        )}

        {/* Add Optional Extra Destination Button (strictly capped at memberCount) */}
        {canAddMore && (
          <button
            type="button"
            onClick={handleAddDestination}
            className="w-full min-h-[44px] py-2.5 rounded-xl border border-dashed border-orange-300 bg-orange-50/40 text-orange-600 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-orange-50 transition-colors cursor-pointer"
          >
            <Plus className="size-4" strokeWidth={2.25} />
            <span>
              {t.paymentSetup.addDestinationButton} ({displayedDestinations.length}/
              {maxDestinations})
            </span>
          </button>
        )}
      </main>

      <FloatingActionDock
        onBack={onBack}
        backLabel={t.common.back}
        primaryLabel={t.paymentSetup.ctaViewSummary}
        primaryIcon={<ArrowRight className="size-4" strokeWidth={2} />}
        onPrimaryClick={handleContinue}
      />
    </div>
  );
};
