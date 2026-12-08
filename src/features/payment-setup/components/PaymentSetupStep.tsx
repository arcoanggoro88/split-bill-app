'use client';

import React, { useState } from 'react';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import { AlertCircle, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { FloatingActionDock } from '../../../shared/components/FloatingActionDock';
import {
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
  bills: BillEntry[];
  paymentMethods: PaymentDestination[];
  onUpdatePaymentMethods: (methods: PaymentDestination[]) => void;
  onBack: () => void;
  onNext: () => void;
  onShowToast: (message: string) => void;
}

/**
 * Multi-recipient payment step.
 * Destination #1 is strictly required; any additional destinations are optional
 * (helpful when multiple bills/invoices have different recipients).
 */
export const PaymentSetupStep: React.FC<PaymentSetupStepProps> = ({
  bills,
  paymentMethods,
  onUpdatePaymentMethods,
  onBack,
  onNext,
  onShowToast,
}) => {
  const { t } = useLanguage();
  const [touched, setTouched] = useState(false);

  // Always show at least 1 destination card (card #1 = required)
  const displayedDestinations =
    paymentMethods.length > 0
      ? paymentMethods
      : [createEmptyPaymentDestination('pay-primary')];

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

  const handleAddDestination = () => {
    commitDestinations([
      ...displayedDestinations,
      createEmptyPaymentDestination(),
    ]);
  };

  const handleRemoveDestination = (index: number) => {
    if (index === 0) return;
    commitDestinations(displayedDestinations.filter((_, idx) => idx !== index));
  };

  const handleContinue = () => {
    setTouched(true);

    const primary = displayedDestinations[0];
    if (!isSinglePaymentDestinationValid(primary)) {
      onShowToast(t.paymentSetup.errorAtLeastOneRequired);
      return;
    }

    const optionals = displayedDestinations.slice(1);
    for (const opt of optionals) {
      if (!isPaymentDestinationEmpty(opt) && !isSinglePaymentDestinationValid(opt)) {
        onShowToast(t.paymentSetup.errorIncompleteOptional);
        return;
      }
    }

    // Filter out untouched optional cards cleanly
    const finalized = [
      primary,
      ...optionals.filter((opt) => !isPaymentDestinationEmpty(opt)),
    ];
    commitDestinations(finalized);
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

          return (
            <section
              key={dest.id}
              aria-label={t.paymentSetup.destinationBadge(index + 1)}
              className={`anim-enter-item bg-white rounded-2xl p-4 border shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3 ${
                showBankError || showCustomMethodError || showAccountError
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

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor={`pay-note-${dest.id}`}
                        className="text-xs font-semibold text-zinc-700"
                      >
                        {t.paymentSetup.noteLabel}
                      </label>
                      <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wide">
                        {t.common.optional}
                      </span>
                    </div>

                    {bills.length > 1 && (
                      <div className="flex flex-wrap gap-1">
                        {bills.map((b, billIdx) => {
                          const tagLabel = `${t.billsList.billBadge(billIdx + 1)}: ${b.billName.trim()}`;
                          const isTagged = (dest.note ?? '').trim() === tagLabel;
                          return (
                            <Chip
                              key={b.id}
                              label={tagLabel}
                              size="small"
                              clickable
                              variant={isTagged ? 'filled' : 'outlined'}
                              color={isTagged ? 'primary' : 'default'}
                              onClick={() =>
                                handleUpdateAt(index, {
                                  note: isTagged ? '' : tagLabel,
                                })
                              }
                              sx={{
                                borderRadius: '8px',
                                fontSize: '0.7rem',
                                fontWeight: 600,
                                backgroundColor: isTagged ? '#EA580C' : '#FFFFFF',
                              }}
                            />
                          );
                        })}
                      </div>
                    )}

                    <TextField
                      id={`pay-note-${dest.id}`}
                      fullWidth
                      size="small"
                      value={dest.note ?? ''}
                      onChange={(e) =>
                        handleUpdateAt(index, { note: e.target.value })
                      }
                      placeholder={t.paymentSetup.notePlaceholder}
                      slotProps={{
                        htmlInput: {
                          maxLength: 80,
                          'aria-label': isPrimary
                            ? t.paymentSetup.noteLabel
                            : `${t.paymentSetup.noteLabel} ${index + 1}`,
                        },
                      }}
                    />
                  </div>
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

        {/* Add Optional Extra Destination Button */}
        <button
          type="button"
          onClick={handleAddDestination}
          className="w-full min-h-[44px] py-2.5 rounded-xl border border-dashed border-orange-300 bg-orange-50/40 text-orange-600 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-orange-50 transition-colors cursor-pointer"
        >
          <Plus className="size-4" strokeWidth={2.25} />
          <span>{t.paymentSetup.addDestinationButton}</span>
        </button>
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
