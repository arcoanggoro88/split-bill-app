"use client";

import React, { useCallback, useMemo, useState } from "react";
import { AlertCircle, ArrowRight } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import {
  DashedAddButton,
  FloatingActionDock,
  InlineBackButton,
} from "@/shared/components";
import {
  BillEntry,
  createEmptyPaymentDestination,
  PaymentDestination,
  PaymentProvider,
} from "@/shared/types/bill.types";
import { PRIMARY_DESTINATION_ID } from "../../constants/paymentLimits";
import {
  getAssignedBillIdSet,
  toggleAllBillsForDestination,
  toggleBillForDestination,
} from "../../utils/paymentBillAssignment";
import { validateAndNormalizePaymentDestinations } from "../../utils/validatePaymentSetup";
import { PaymentDestinationCard } from "./components";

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
 * - Destination #1 is required; extra destinations are optional and capped at `memberCount`.
 * - Each bill is assigned via a multi-select bill selector ("Untuk Tagihan").
 */
export const PaymentSetupStep: React.FC<PaymentSetupStepProps> = React.memo(
  ({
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
    const validBillIdSet = useMemo(
      () => new Set(bills.map((b) => b.id)),
      [bills],
    );

    const fallbackPrimary = useMemo(
      () =>
        createEmptyPaymentDestination(
          PRIMARY_DESTINATION_ID,
          bills.map((b) => b.id),
        ),
      [bills],
    );

    const displayedDestinations = useMemo(
      () =>
        paymentMethods.length > 0
          ? paymentMethods.slice(0, maxDestinations)
          : [fallbackPrimary],
      [fallbackPrimary, maxDestinations, paymentMethods],
    );

    const canAddMore = displayedDestinations.length < maxDestinations;

    const handleUpdateAt = useCallback(
      (index: number, patch: Partial<PaymentDestination>) => {
        onUpdatePaymentMethods(
          displayedDestinations.map((dest, idx) =>
            idx === index ? { ...dest, ...patch } : dest,
          ),
        );
      },
      [displayedDestinations, onUpdatePaymentMethods],
    );

    const handleSelectProvider = useCallback(
      (index: number, provider: PaymentProvider) => {
        const target = displayedDestinations[index];
        if (!target || target.provider === provider) return;
        handleUpdateAt(index, { provider, providerLabel: "" });
      },
      [displayedDestinations, handleUpdateAt],
    );

    const handleToggleBillForDestination = useCallback(
      (destIndex: number, billId: string) => {
        onUpdatePaymentMethods(
          toggleBillForDestination(
            displayedDestinations,
            destIndex,
            billId,
            validBillIdSet,
          ),
        );
      },
      [displayedDestinations, onUpdatePaymentMethods, validBillIdSet],
    );

    const handleToggleAllBillsForDestination = useCallback(
      (destIndex: number) => {
        onUpdatePaymentMethods(
          toggleAllBillsForDestination(
            displayedDestinations,
            destIndex,
            bills,
            validBillIdSet,
          ),
        );
      },
      [bills, displayedDestinations, onUpdatePaymentMethods, validBillIdSet],
    );

    const handleAddDestination = useCallback(() => {
      if (!canAddMore) return;
      onUpdatePaymentMethods([
        ...displayedDestinations,
        createEmptyPaymentDestination(),
      ]);
    }, [canAddMore, displayedDestinations, onUpdatePaymentMethods]);

    const handleRemoveDestination = useCallback(
      (index: number) => {
        if (index === 0) return;
        onUpdatePaymentMethods(
          displayedDestinations.filter((_, idx) => idx !== index),
        );
      },
      [displayedDestinations, onUpdatePaymentMethods],
    );

    const assignedAcrossDisplayed = useMemo(
      () => getAssignedBillIdSet(displayedDestinations, validBillIdSet),
      [displayedDestinations, validBillIdSet],
    );

    const hasUnassignedBills =
      bills.length > 0 && bills.some((b) => !assignedAcrossDisplayed.has(b.id));

    const handleContinue = useCallback(() => {
      setTouched(true);
      const result = validateAndNormalizePaymentDestinations(
        displayedDestinations,
        bills,
        validBillIdSet,
      );

      if (!result.ok) {
        const errorMessages = {
          PRIMARY_REQUIRED: t.paymentSetup.errorAtLeastOneRequired,
          BILL_SELECTION_REQUIRED: t.paymentSetup.errorBillSelectionRequired,
          INCOMPLETE_OPTIONAL: t.paymentSetup.errorIncompleteOptional,
          UNASSIGNED_BILLS: t.paymentSetup.errorUnassignedBills,
        } as const;
        onShowToast(errorMessages[result.error]);
        return;
      }

      onUpdatePaymentMethods(result.destinations);
      onNext();
    }, [
      bills,
      displayedDestinations,
      onNext,
      onShowToast,
      onUpdatePaymentMethods,
      t,
      validBillIdSet,
    ]);

    return (
      <div className="flex-1 flex flex-col">
        <main className="flex-1 px-4 pt-2 pb-32 space-y-3">
          <InlineBackButton label={t.billsList.title} onClick={onBack} />

          {displayedDestinations.map((dest, index) => (
            <PaymentDestinationCard
              key={dest.id}
              index={index}
              destination={dest}
              bills={bills}
              validBillIdSet={validBillIdSet}
              touched={touched}
              onUpdate={handleUpdateAt}
              onSelectProvider={handleSelectProvider}
              onToggleBill={handleToggleBillForDestination}
              onToggleAllBills={handleToggleAllBillsForDestination}
              onRemove={handleRemoveDestination}
            />
          ))}

          {touched && hasUnassignedBills && (
            <p
              role="alert"
              className="rounded-2xl px-3.5 py-2.5 bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2 font-medium"
            >
              <AlertCircle
                className="size-4 text-red-600 shrink-0"
                strokeWidth={2}
              />
              <span>{t.paymentSetup.errorUnassignedBills}</span>
            </p>
          )}

          {canAddMore && (
            <DashedAddButton
              label={`${t.paymentSetup.addDestinationButton} (${displayedDestinations.length}/${maxDestinations})`}
              onClick={handleAddDestination}
            />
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
  },
);

PaymentSetupStep.displayName = "PaymentSetupStep";
