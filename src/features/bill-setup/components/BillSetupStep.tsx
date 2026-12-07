import React, { useState } from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import { AlertCircle, ArrowRight, ChevronDown, Receipt, Wallet } from 'lucide-react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { FloatingActionDock } from '../../../shared/components/FloatingActionDock';
import { NominalInput } from '../../../shared/components/NominalInput';
import {
  formatPaymentMethodTitle,
  isPaymentDestinationValid,
  PAYMENT_PROVIDERS,
  PaymentMethodIcon,
  POPULAR_BANKS,
} from '../../../shared/components/PaymentMethodIcon';
import {
  BillState,
  PaymentDestination,
  PaymentProvider,
} from '../../../shared/types/bill.types';

interface BillSetupStepProps {
  bill: BillState;
  onUpdate: (patch: Partial<BillState>) => void;
  onNext: () => void;
}

export const BillSetupStep: React.FC<BillSetupStepProps> = ({
  bill,
  onUpdate,
  onNext,
}) => {
  const { t } = useLanguage();
  const [touched, setTouched] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const selectedPayment = bill.paymentMethods?.[0] ?? null;

  const isNameValid = bill.billName.trim().length > 0;
  const isTotalValid = bill.referenceTotal > 0;
  const isPaymentValid = isPaymentDestinationValid(bill.paymentMethods);

  const showNameError = touched && !isNameValid;
  const showTotalError = touched && !isTotalValid;
  const showPaymentError = touched && !isPaymentValid;

  const getProviderChipLabel = (provider: PaymentProvider, fallback: string) => {
    if (provider === 'bank_transfer') return t.billSetup.paymentProviderBankTransfer;
    if (provider === 'other') return t.billSetup.paymentProviderOther;
    return fallback;
  };

  const handleSelectProvider = (provider: PaymentProvider) => {
    if (selectedPayment?.provider === provider) return;

    const nextDestination: PaymentDestination = {
      id: selectedPayment?.id ?? `pay-${Date.now()}`,
      provider,
      providerLabel: '',
      accountNumber: selectedPayment?.accountNumber ?? '',
      accountHolder: selectedPayment?.accountHolder ?? '',
    };

    onUpdate({
      paymentMethods: [nextDestination],
      paymentInfo: '',
    });
  };

  const handleUpdateSelectedPayment = (patch: Partial<PaymentDestination>) => {
    if (!selectedPayment) return;
    onUpdate({
      paymentMethods: [{ ...selectedPayment, ...patch }],
      paymentInfo: '',
    });
  };

  const handleContinue = () => {
    setTouched(true);
    if (!isPaymentValid) {
      setIsPaymentOpen(true);
    }
    if (!isNameValid || !isTotalValid || !isPaymentValid) return;
    onNext();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleContinue();
  };

  const selectedTitle = selectedPayment
    ? formatPaymentMethodTitle(selectedPayment, {
        bankTransfer: t.billSetup.paymentProviderBankTransfer,
        other: t.billSetup.paymentProviderOther,
      })
    : '';

  const collapsedSummaryText = selectedPayment
    ? selectedPayment.accountNumber.trim()
      ? `${selectedTitle} • ${selectedPayment.accountNumber.trim()}`
      : selectedTitle
    : showPaymentError
      ? t.billSetup.errorPaymentMethodRequired
      : t.billSetup.paymentCollapsedEmpty;

  const isBank = selectedPayment?.provider === 'bank_transfer';
  const isOther = selectedPayment?.provider === 'other';

  const showMethodRequiredError = touched && !selectedPayment;
  const showBankError =
    touched && isBank && selectedPayment.providerLabel.trim().length === 0;
  const showCustomMethodError =
    touched && isOther && selectedPayment.providerLabel.trim().length === 0;
  const showAccountError =
    touched && Boolean(selectedPayment) && selectedPayment!.accountNumber.trim().length === 0;

  const accountLabel =
    isBank || isOther
      ? t.billSetup.paymentAccountNumberLabel
      : t.billSetup.paymentPhoneNumberLabel;

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-4 pt-3.5 pb-24">
        <form id="bill-setup-form" onSubmit={handleSubmit} noValidate className="space-y-2.5">
          {/* Bill Details Card */}
          <section className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Receipt className="size-4" strokeWidth={1.75} />
              </div>
              <h2 className="text-base font-semibold text-zinc-900">
                {t.billSetup.billDetailsTitle}
              </h2>
            </div>

            {/* Bill Name (MUI TextField) */}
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
                value={bill.billName}
                onChange={(e) => onUpdate({ billName: e.target.value })}
                placeholder={t.billSetup.billNamePlaceholder}
                error={showNameError}
                helperText={showNameError ? t.billSetup.errorBillNameRequired : undefined}
                slotProps={{
                  htmlInput: {
                    maxLength: 80,
                    'aria-label': t.billSetup.billNameLabel,
                  },
                }}
              />
            </div>

            {/* Reference Total Amount */}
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
                value={bill.referenceTotal}
                onChange={(referenceTotal) => onUpdate({ referenceTotal })}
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

          {/* Required Single-Method Payment Accordion (MUI Accordion) */}
          <Accordion
            expanded={isPaymentOpen}
            onChange={(_, expanded) => setIsPaymentOpen(expanded)}
            sx={
              showPaymentError
                ? { borderColor: '#FCA5A5 !important' }
                : undefined
            }
          >
            <AccordionSummary
              expandIcon={<ChevronDown className="size-4 text-zinc-500" strokeWidth={2} />}
              aria-controls="payment-method-panel"
              id="payment-method-header"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1 pr-2">
                {selectedPayment ? (
                  <PaymentMethodIcon provider={selectedPayment.provider} size="md" active />
                ) : (
                  <div className="size-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                    <Wallet className="size-4.5" strokeWidth={1.75} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold text-zinc-900 truncate">
                      {t.billSetup.paymentCardTitle}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 text-[10px] font-semibold uppercase tracking-wide shrink-0">
                      {t.common.required}
                    </span>
                  </div>
                  <p
                    className={`text-xs truncate mt-0.5 ${
                      showPaymentError ? 'text-red-600 font-medium' : 'text-zinc-500'
                    }`}
                  >
                    {collapsedSummaryText}
                  </p>
                </div>
              </div>
            </AccordionSummary>

            <AccordionDetails id="payment-method-panel">
              <div className="space-y-3">
                {/* Single-Method Picker Chips */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-zinc-700">
                    {t.billSetup.paymentPickerLabel}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {PAYMENT_PROVIDERS.map((meta) => {
                      const chipLabel = getProviderChipLabel(meta.id, meta.defaultLabel);
                      const isSelected = selectedPayment?.provider === meta.id;

                      return (
                        <button
                          key={meta.id}
                          type="button"
                          onClick={() => handleSelectProvider(meta.id)}
                          aria-pressed={isSelected}
                          style={
                            isSelected
                              ? {
                                  backgroundColor: meta.tintColor,
                                  borderColor: meta.badgeColor,
                                }
                              : undefined
                          }
                          className={`min-h-[40px] pl-2 pr-3 rounded-xl border text-xs inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer ${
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

                  {showMethodRequiredError && (
                    <p
                      role="alert"
                      className="text-xs text-red-600 flex items-center gap-1.5 font-medium"
                    >
                      <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
                      <span>{t.billSetup.errorPaymentMethodRequired}</span>
                    </p>
                  )}
                </div>

                {/* Single Selected Method Form */}
                {selectedPayment && (
                  <div className="rounded-xl border border-zinc-200/80 bg-[#FAF8F6] p-3 space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <PaymentMethodIcon
                        provider={selectedPayment.provider}
                        size="md"
                        active
                      />
                      <span className="text-sm font-bold text-zinc-900 truncate">
                        {selectedTitle}
                      </span>
                    </div>

                    {isBank && (
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-1.5">
                          {POPULAR_BANKS.map((bank) => {
                            const bankSelected =
                              selectedPayment.providerLabel.trim().toLowerCase() ===
                              bank.toLowerCase();
                            return (
                              <Chip
                                key={bank}
                                label={bank}
                                clickable
                                size="small"
                                color={bankSelected ? 'primary' : 'default'}
                                variant={bankSelected ? 'filled' : 'outlined'}
                                aria-pressed={bankSelected}
                                onClick={() =>
                                  handleUpdateSelectedPayment({ providerLabel: bank })
                                }
                                sx={
                                  bankSelected
                                    ? undefined
                                    : { backgroundColor: '#FFFFFF', borderColor: '#E4E4E7' }
                                }
                              />
                            );
                          })}
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor="pay-bank-input"
                            className="text-[11px] font-semibold text-zinc-600 block"
                          >
                            {t.billSetup.paymentBankNameLabel}
                          </label>
                          <TextField
                            id="pay-bank-input"
                            fullWidth
                            size="small"
                            value={selectedPayment.providerLabel}
                            onChange={(e) =>
                              handleUpdateSelectedPayment({ providerLabel: e.target.value })
                            }
                            placeholder={t.billSetup.paymentBankNamePlaceholder}
                            error={showBankError}
                            helperText={
                              showBankError ? t.billSetup.errorPaymentBankRequired : undefined
                            }
                            slotProps={{
                              htmlInput: {
                                maxLength: 40,
                                'aria-label': t.billSetup.paymentBankNameLabel,
                              },
                            }}
                            sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#FFFFFF' } }}
                          />
                        </div>
                      </div>
                    )}

                    {isOther && (
                      <div className="space-y-1">
                        <label
                          htmlFor="pay-other-input"
                          className="text-[11px] font-semibold text-zinc-600 block"
                        >
                          {t.billSetup.paymentCustomMethodLabel}
                        </label>
                        <TextField
                          id="pay-other-input"
                          fullWidth
                          size="small"
                          value={selectedPayment.providerLabel}
                          onChange={(e) =>
                            handleUpdateSelectedPayment({ providerLabel: e.target.value })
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
                              'aria-label': t.billSetup.paymentCustomMethodLabel,
                            },
                          }}
                          sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#FFFFFF' } }}
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label
                          htmlFor="pay-number-input"
                          className="text-[11px] font-semibold text-zinc-600 block"
                        >
                          {accountLabel}
                        </label>
                        <TextField
                          id="pay-number-input"
                          fullWidth
                          size="small"
                          value={selectedPayment.accountNumber}
                          onChange={(e) =>
                            handleUpdateSelectedPayment({ accountNumber: e.target.value })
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
                              inputMode: isOther ? 'text' : 'numeric',
                              maxLength: 40,
                              'aria-label': accountLabel,
                              className: 'tabular-nums',
                            },
                          }}
                          sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#FFFFFF' } }}
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="pay-holder-input"
                          className="text-[11px] font-semibold text-zinc-600 block"
                        >
                          {t.billSetup.paymentAccountHolderLabel}
                        </label>
                        <TextField
                          id="pay-holder-input"
                          fullWidth
                          size="small"
                          value={selectedPayment.accountHolder}
                          onChange={(e) =>
                            handleUpdateSelectedPayment({ accountHolder: e.target.value })
                          }
                          placeholder={t.billSetup.paymentAccountHolderPlaceholder}
                          slotProps={{
                            htmlInput: {
                              maxLength: 50,
                              'aria-label': t.billSetup.paymentAccountHolderLabel,
                            },
                          }}
                          sx={{ '& .MuiOutlinedInput-root': { backgroundColor: '#FFFFFF' } }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </AccordionDetails>
          </Accordion>
        </form>
      </main>

      <FloatingActionDock
        primaryLabel={t.billSetup.ctaContinue}
        primaryIcon={<ArrowRight className="size-4" strokeWidth={2} />}
        onPrimaryClick={handleContinue}
      />
    </div>
  );
};
