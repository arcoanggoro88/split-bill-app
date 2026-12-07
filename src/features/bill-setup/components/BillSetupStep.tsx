import React, { useState } from 'react';
import { AlertCircle, ArrowRight, ChevronDown, Plus, Receipt, Wallet, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { FloatingActionDock } from '../../../shared/components/FloatingActionDock';
import { NominalInput } from '../../../shared/components/NominalInput';
import {
  formatPaymentMethodTitle,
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

  const isNameValid = bill.billName.trim().length > 0;
  const isTotalValid = bill.referenceTotal > 0;

  const showNameError = touched && !isNameValid;
  const showTotalError = touched && !isTotalValid;

  const paymentMethods = bill.paymentMethods ?? [];
  const collapsedPaymentSummary =
    paymentMethods.length > 0
      ? t.billSetup.paymentCollapsedCount(paymentMethods.length)
      : bill.paymentInfo.trim()
        ? t.billSetup.paymentCollapsedNoteAdded
        : t.billSetup.paymentCollapsedEmpty;

  const getProviderChipLabel = (provider: PaymentProvider, fallback: string) => {
    if (provider === 'bank_transfer') return t.billSetup.paymentProviderBankTransfer;
    if (provider === 'other') return t.billSetup.paymentProviderOther;
    return fallback;
  };

  const handleAddPaymentMethod = (provider: PaymentProvider) => {
    const newMethod: PaymentDestination = {
      id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      provider,
      providerLabel: '',
      accountNumber: '',
      accountHolder: '',
    };
    onUpdate({ paymentMethods: [...paymentMethods, newMethod] });
  };

  const handleUpdatePaymentMethod = (
    id: string,
    patch: Partial<PaymentDestination>
  ) => {
    onUpdate({
      paymentMethods: paymentMethods.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });
  };

  const handleRemovePaymentMethod = (id: string) => {
    onUpdate({
      paymentMethods: paymentMethods.filter((m) => m.id !== id),
    });
  };

  const handleContinue = () => {
    setTouched(true);
    if (!isNameValid || !isTotalValid) return;
    onNext();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleContinue();
  };

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 px-4 pt-3.5 pb-24">
        <form id="bill-setup-form" onSubmit={handleSubmit} noValidate className="space-y-2.5">
          {/* Bill Details Card (Compact 1-viewport layout) */}
          <section className="bg-white rounded-2xl p-3.5 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Receipt className="size-4" strokeWidth={1.75} />
              </div>
              <h2 className="text-sm font-semibold text-zinc-900">
                {t.billSetup.billDetailsTitle}
              </h2>
            </div>

            {/* Bill Name */}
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
              <input
                id="bill-name-input"
                type="text"
                value={bill.billName}
                onChange={(e) => onUpdate({ billName: e.target.value })}
                placeholder={t.billSetup.billNamePlaceholder}
                maxLength={80}
                className={`w-full h-10 rounded-xl px-3 text-sm font-medium text-zinc-900 placeholder:text-zinc-400 border transition-colors duration-150 focus:outline-none ${
                  showNameError
                    ? 'bg-red-50/40 border-red-400 focus:ring-2 focus:ring-red-500/30 focus:bg-white'
                    : 'bg-zinc-100 border-transparent focus:bg-white focus:border-orange-300 focus:ring-2 focus:ring-orange-500/40'
                }`}
              />
              {showNameError && (
                <p
                  role="alert"
                  className="text-xs text-red-600 flex items-center gap-1.5 font-medium"
                >
                  <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
                  <span>{t.billSetup.errorBillNameRequired}</span>
                </p>
              )}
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

          {/* Payment / Transfer Info Card (Collapsed by default for 1-viewport one-handed use) */}
          <section className="bg-white rounded-2xl border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
            <button
              type="button"
              aria-expanded={isPaymentOpen}
              onClick={() => setIsPaymentOpen((prev) => !prev)}
              className="w-full p-3.5 flex items-center gap-3 text-left hover:bg-zinc-50/70 transition-colors cursor-pointer"
            >
              <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Wallet className="size-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-zinc-900 truncate">
                    {t.billSetup.paymentCardTitle}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500 text-[10px] font-semibold uppercase tracking-wide shrink-0">
                    {t.common.optional}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 truncate mt-0.5">
                  {collapsedPaymentSummary}
                </p>
              </div>
              <ChevronDown
                className={`size-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                  isPaymentOpen ? 'rotate-180' : ''
                }`}
                strokeWidth={2}
              />
            </button>

            <AnimatePresence initial={false}>
              {isPaymentOpen && (
                <motion.div
                  key="payment-accordion-body"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-3.5 pb-3.5 pt-3 space-y-3 border-t border-zinc-100">
              {/* Quick-Add Payment Destination Chips */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-zinc-700">
                  {t.billSetup.paymentPickerLabel}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PAYMENT_PROVIDERS.map((meta) => {
                    const chipLabel = getProviderChipLabel(meta.id, meta.defaultLabel);
                    return (
                      <button
                        key={meta.id}
                        type="button"
                        onClick={() => handleAddPaymentMethod(meta.id)}
                        className="min-h-[44px] pl-2 pr-3 rounded-xl border border-zinc-200/80 bg-[#FAF8F6] hover:bg-orange-50/70 hover:border-orange-300 text-xs font-semibold text-zinc-800 inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer"
                      >
                        <PaymentMethodIcon provider={meta.id} size="sm" />
                        <span>{chipLabel}</span>
                        <Plus className="size-3.5 text-zinc-400" strokeWidth={2.25} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Added Payment Destinations Stack */}
              <AnimatePresence initial={false}>
                {paymentMethods.map((dest) => {
                  const title = formatPaymentMethodTitle(dest, {
                    bankTransfer: t.billSetup.paymentProviderBankTransfer,
                    other: t.billSetup.paymentProviderOther,
                  });
                  const isBank = dest.provider === 'bank_transfer';
                  const isOther = dest.provider === 'other';

                  return (
                    <motion.div
                      key={dest.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18, ease: [0.32, 0.72, 0, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-xl border border-zinc-200/80 bg-[#FAF8F6] p-3 space-y-2.5">
                        {/* Destination Header Row */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <PaymentMethodIcon provider={dest.provider} size="md" />
                            <span className="text-sm font-semibold text-zinc-900 truncate">
                              {title}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemovePaymentMethod(dest.id)}
                            aria-label={t.billSetup.paymentRemoveAria(title)}
                            className="size-11 -mr-1.5 -my-1.5 rounded-xl text-zinc-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                          >
                            <X className="size-4" strokeWidth={2} />
                          </button>
                        </div>

                        {/* Popular Indonesian Bank Quick-Picks + Bank Name Input */}
                        {isBank && (
                          <div className="space-y-2">
                            <div className="flex flex-wrap gap-1.5">
                              {POPULAR_BANKS.map((bank) => {
                                const selected =
                                  dest.providerLabel.trim().toLowerCase() === bank.toLowerCase();
                                return (
                                  <button
                                    key={bank}
                                    type="button"
                                    onClick={() =>
                                      handleUpdatePaymentMethod(dest.id, { providerLabel: bank })
                                    }
                                    aria-pressed={selected}
                                    className={`min-h-[36px] px-2.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                                      selected
                                        ? 'bg-orange-600 text-white border-orange-600'
                                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-orange-300'
                                    }`}
                                  >
                                    {bank}
                                  </button>
                                );
                              })}
                            </div>
                            <div className="space-y-1">
                              <label
                                htmlFor={`pay-bank-${dest.id}`}
                                className="text-[11px] font-semibold text-zinc-600 block"
                              >
                                {t.billSetup.paymentBankNameLabel}
                              </label>
                              <input
                                id={`pay-bank-${dest.id}`}
                                type="text"
                                value={dest.providerLabel}
                                onChange={(e) =>
                                  handleUpdatePaymentMethod(dest.id, {
                                    providerLabel: e.target.value,
                                  })
                                }
                                placeholder={t.billSetup.paymentBankNamePlaceholder}
                                maxLength={40}
                                className="w-full h-10 rounded-xl px-3 bg-white text-sm font-medium text-zinc-900 placeholder:text-zinc-400 border border-zinc-200 focus:border-orange-300 focus:ring-2 focus:ring-orange-500/40 focus:outline-none transition-colors"
                              />
                            </div>
                          </div>
                        )}

                        {/* Custom Method Label Input */}
                        {isOther && (
                          <div className="space-y-1">
                            <label
                              htmlFor={`pay-other-${dest.id}`}
                              className="text-[11px] font-semibold text-zinc-600 block"
                            >
                              {t.billSetup.paymentCustomMethodLabel}
                            </label>
                            <input
                              id={`pay-other-${dest.id}`}
                              type="text"
                              value={dest.providerLabel}
                              onChange={(e) =>
                                handleUpdatePaymentMethod(dest.id, {
                                  providerLabel: e.target.value,
                                })
                              }
                              placeholder={t.billSetup.paymentCustomMethodPlaceholder}
                              maxLength={40}
                              className="w-full h-10 rounded-xl px-3 bg-white text-sm font-medium text-zinc-900 placeholder:text-zinc-400 border border-zinc-200 focus:border-orange-300 focus:ring-2 focus:ring-orange-500/40 focus:outline-none transition-colors"
                            />
                          </div>
                        )}

                        {/* Account / Phone Number & Optional Account Holder */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label
                              htmlFor={`pay-number-${dest.id}`}
                              className="text-[11px] font-semibold text-zinc-600 block"
                            >
                              {isBank || isOther
                                ? t.billSetup.paymentAccountNumberLabel
                                : t.billSetup.paymentPhoneNumberLabel}
                            </label>
                            <input
                              id={`pay-number-${dest.id}`}
                              type="text"
                              inputMode={isOther ? 'text' : 'numeric'}
                              value={dest.accountNumber}
                              onChange={(e) =>
                                handleUpdatePaymentMethod(dest.id, {
                                  accountNumber: e.target.value,
                                })
                              }
                              placeholder={
                                isBank || isOther
                                  ? t.billSetup.paymentAccountPlaceholder
                                  : t.billSetup.paymentPhonePlaceholder
                              }
                              maxLength={40}
                              className="w-full h-10 rounded-xl px-3 bg-white text-sm font-medium text-zinc-900 placeholder:text-zinc-400 border border-zinc-200 focus:border-orange-300 focus:ring-2 focus:ring-orange-500/40 focus:outline-none transition-colors tabular-nums"
                            />
                          </div>
                          <div className="space-y-1">
                            <label
                              htmlFor={`pay-holder-${dest.id}`}
                              className="text-[11px] font-semibold text-zinc-600 block"
                            >
                              {t.billSetup.paymentAccountHolderLabel}
                            </label>
                            <input
                              id={`pay-holder-${dest.id}`}
                              type="text"
                              value={dest.accountHolder}
                              onChange={(e) =>
                                handleUpdatePaymentMethod(dest.id, {
                                  accountHolder: e.target.value,
                                })
                              }
                              placeholder={t.billSetup.paymentAccountHolderPlaceholder}
                              maxLength={50}
                              className="w-full h-10 rounded-xl px-3 bg-white text-sm font-medium text-zinc-900 placeholder:text-zinc-400 border border-zinc-200 focus:border-orange-300 focus:ring-2 focus:ring-orange-500/40 focus:outline-none transition-colors"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Optional Proof-of-Payment / Additional Transfer Note */}
              <div className="space-y-1.5 pt-1">
                <label
                  htmlFor="payment-info-input"
                  className="text-xs font-semibold text-zinc-700 block"
                >
                  {t.billSetup.paymentNotesLabel}
                </label>
                <textarea
                  id="payment-info-input"
                  rows={2}
                  value={bill.paymentInfo}
                  onChange={(e) => onUpdate({ paymentInfo: e.target.value })}
                  placeholder={t.billSetup.paymentPlaceholder}
                  maxLength={240}
                  aria-label={t.billSetup.paymentCardTitle}
                  className="w-full rounded-xl p-3 bg-zinc-100 text-sm font-medium text-zinc-900 placeholder:text-zinc-400 border border-transparent focus:bg-white focus:border-orange-300 focus:ring-2 focus:ring-orange-500/40 focus:outline-none transition-colors duration-150 resize-none"
                />
                <p className="text-xs text-zinc-500 leading-relaxed">{t.billSetup.paymentHint}</p>
              </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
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
