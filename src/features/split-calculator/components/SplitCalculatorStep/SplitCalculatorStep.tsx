"use client";

import React, { useCallback, useMemo, useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { FloatingActionDock } from "@/shared/components";
import {
  BillEntry,
  BillItem,
  Member,
  ReceiptComponents,
  SplitCalculationResult,
  SplitMode,
} from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";
import { ItemizedSlide } from "../../types/split.types";
import {
  filterValidMemberIds,
  toggleAllMemberIds,
  toggleMemberId,
} from "../../utils/memberSelection";
import {
  validateBillDetails,
  validateBillItems,
} from "../../utils/validateBillDraft";
import {
  BillDetailsCard,
  CollapsibleReceiptReference,
  EqualSplitView,
  ItemizedForm,
  SplitModeSegmentedControl,
} from "./components";

export type { ItemizedSlide };

interface SplitCalculatorStepProps {
  members: Member[];
  draft: BillEntry;
  isEditing: boolean;
  receiptImage?: string | null;
  calculation: SplitCalculationResult;
  onUpdateDraft: (patch: Partial<BillEntry>) => void;
  onModeChange: (mode: SplitMode) => void;
  onAddItem: () => void;
  onUpdateItem: (id: string, patch: Partial<BillItem>) => void;
  onRemoveItem: (id: string) => void;
  onUpdateComponents: (
    updater: (prev: ReceiptComponents) => ReceiptComponents,
  ) => void;
  onBack: () => void;
  onConfirmBill: () => void;
  onShowToast: (message: string) => void;
}

export const SplitCalculatorStep: React.FC<SplitCalculatorStepProps> =
  React.memo(
    ({
      members,
      draft,
      isEditing,
      receiptImage,
      calculation,
      onUpdateDraft,
      onModeChange,
      onAddItem,
      onUpdateItem,
      onRemoveItem,
      onUpdateComponents,
      onBack,
      onConfirmBill,
      onShowToast,
    }) => {
      const { t } = useLanguage();
      const [detailsTouched, setDetailsTouched] = useState(false);
      const [showEqualValidation, setShowEqualValidation] = useState(false);
      const [showItemValidation, setShowItemValidation] = useState(false);
      const [itemizedSlide, setItemizedSlide] =
        useState<ItemizedSlide>("items");
      const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

      const validMemberIdSet = useMemo(
        () => new Set(members.map((m) => m.id)),
        [members],
      );

      const assignedEqualMemberIds = useMemo(
        () =>
          filterValidMemberIds(
            draft.assignedMemberIds,
            members,
            validMemberIdSet,
            true,
          ),
        [draft.assignedMemberIds, members, validMemberIdSet],
      );

      const handleToggleEqualMember = useCallback(
        (memberId: string) => {
          onUpdateDraft({
            assignedMemberIds: toggleMemberId(assignedEqualMemberIds, memberId),
          });
        },
        [assignedEqualMemberIds, onUpdateDraft],
      );

      const handleToggleAllEqualMembers = useCallback(() => {
        onUpdateDraft({
          assignedMemberIds: toggleAllMemberIds(
            assignedEqualMemberIds,
            members,
          ),
        });
      }, [assignedEqualMemberIds, members, onUpdateDraft]);

      const handleBillNameChange = useCallback(
        (billName: string) => onUpdateDraft({ billName }),
        [onUpdateDraft],
      );

      const handleReferenceTotalChange = useCallback(
        (referenceTotal: number) => onUpdateDraft({ referenceTotal }),
        [onUpdateDraft],
      );

      const handleSelectMode = useCallback(
        (mode: SplitMode) => {
          onModeChange(mode);
          setShowEqualValidation(false);
          setShowItemValidation(false);
          setItemizedSlide("items");
          setSlideDirection(1);
        },
        [onModeChange],
      );

      const handleSelectItemizedSlide = useCallback(
        (nextSlide: ItemizedSlide) => {
          if (nextSlide === itemizedSlide) return;
          setSlideDirection(nextSlide === "extras" ? 1 : -1);
          setItemizedSlide(nextSlide);
          if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "auto" });
          }
        },
        [itemizedSlide],
      );

      const validateDetails = useCallback((): boolean => {
        setDetailsTouched(true);
        const err = validateBillDetails(draft.billName, draft.referenceTotal);
        if (err === "NAME_REQUIRED") {
          onShowToast(t.billSetup.errorBillNameRequired);
          return false;
        }
        if (err === "TOTAL_REQUIRED") {
          onShowToast(t.billSetup.errorTotalRequired);
          return false;
        }
        return true;
      }, [draft.billName, draft.referenceTotal, onShowToast, t]);

      const validateItems = useCallback((): boolean => {
        setShowItemValidation(true);
        const err = validateBillItems(draft.items, validMemberIdSet);
        if (!err) return true;
        if (err.code === "NO_ITEMS") {
          onShowToast(t.splitCalculator.validationNoItems);
        } else if (err.code === "MISSING_NAME") {
          onShowToast(t.splitCalculator.validationItemMissingName(err.index));
        } else if (err.code === "MISSING_PRICE") {
          onShowToast(t.splitCalculator.validationItemMissingPrice(err.name));
        } else {
          onShowToast(t.splitCalculator.validationItemMissingMembers(err.name));
        }
        return false;
      }, [draft.items, onShowToast, t, validMemberIdSet]);

      const handleDockPrimaryClick = useCallback(() => {
        if (draft.splitMode === "equal") {
          if (!validateDetails()) return;
          if (assignedEqualMemberIds.length === 0) {
            setShowEqualValidation(true);
            onShowToast(t.splitCalculator.validationEqualNoMembers);
            return;
          }
          setShowEqualValidation(false);
          onConfirmBill();
          return;
        }

        if (itemizedSlide === "items") {
          if (!validateDetails() || !validateItems()) return;
          handleSelectItemizedSlide("extras");
          return;
        }

        if (!validateDetails() || !validateItems()) {
          handleSelectItemizedSlide("items");
          return;
        }

        onConfirmBill();
      }, [
        assignedEqualMemberIds.length,
        draft.splitMode,
        handleSelectItemizedSlide,
        itemizedSlide,
        onConfirmBill,
        onShowToast,
        t,
        validateDetails,
        validateItems,
      ]);

      const handleDockBack = useCallback(() => {
        if (draft.splitMode === "itemized" && itemizedSlide === "extras") {
          handleSelectItemizedSlide("items");
          return;
        }
        onBack();
      }, [draft.splitMode, handleSelectItemizedSlide, itemizedSlide, onBack]);

      const isNameValid = draft.billName.trim().length > 0;
      const isTotalValid = draft.referenceTotal > 0;
      const equalSelectedCount = assignedEqualMemberIds.length;
      const equalBadgeLabel =
        equalSelectedCount === 0
          ? t.splitCalculator.equalModeBadgeNone
          : equalSelectedCount === members.length
            ? t.splitCalculator.equalModeBadgeAll(equalSelectedCount)
            : t.splitCalculator.equalModeBadgeSubset(
                equalSelectedCount,
                members.length,
              );
      const isEqualStripValid =
        draft.splitMode === "equal"
          ? equalSelectedCount > 0
          : calculation.isReconciled;
      const diffAbs = Math.abs(calculation.reconciliationDiff);
      const diffLabel = calculation.isReconciled
        ? t.splitCalculator.matchesReceipt
        : calculation.reconciliationDiff > 0
          ? t.splitCalculator.differenceOver(formatRupiah(diffAbs))
          : t.splitCalculator.differenceUnder(formatRupiah(diffAbs));

      const showDetailsCard =
        draft.splitMode === "equal" || itemizedSlide === "items";
      const dockPrimaryLabel =
        draft.splitMode === "itemized" && itemizedSlide === "items"
          ? t.splitCalculator.ctaNextExtras
          : isEditing
            ? t.billEditor.ctaSaveBill
            : t.billEditor.ctaConfirmBill;

      return (
        <div className="flex-1 flex flex-col">
          <main className="flex-1 px-4 pt-3.5 pb-24 space-y-3">
            {/* Sticky Floating Reconciliation / Status Strip Card (visible once bill total > 0) */}
            <div
              className="anim-sticky-reveal sticky top-3 z-30"
              data-open={draft.referenceTotal > 0 ? "true" : "false"}
              aria-hidden={draft.referenceTotal <= 0}
            >
              <div className="anim-sticky-reveal-inner">
                <div className="p-0.5">
                  <div className="bg-white rounded-2xl px-3.5 py-2.5 border border-zinc-200/90 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      {isEqualStripValid ? (
                        <CheckCircle2
                          className="size-4 text-green-600 shrink-0"
                          strokeWidth={2}
                        />
                      ) : (
                        <AlertCircle
                          className="size-4 text-amber-600 shrink-0"
                          strokeWidth={2}
                        />
                      )}
                      <span
                        className={`text-xs font-semibold truncate ${
                          isEqualStripValid
                            ? "text-green-700"
                            : "text-amber-700"
                        }`}
                      >
                        {draft.splitMode === "equal"
                          ? equalBadgeLabel
                          : diffLabel}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400 block leading-none">
                        {t.splitCalculator.referenceTotalLabel}
                      </span>
                      <span className="text-xs font-bold text-zinc-700 tabular-nums">
                        {formatRupiah(draft.referenceTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {receiptImage && (
              <CollapsibleReceiptReference
                receiptImage={receiptImage}
                referenceTotal={draft.referenceTotal}
              />
            )}

            {showDetailsCard && (
              <BillDetailsCard
                billName={draft.billName}
                referenceTotal={draft.referenceTotal}
                showNameError={detailsTouched && !isNameValid}
                showTotalError={detailsTouched && !isTotalValid}
                onBillNameChange={handleBillNameChange}
                onReferenceTotalChange={handleReferenceTotalChange}
              />
            )}

            <SplitModeSegmentedControl
              activeMode={draft.splitMode}
              onSelectMode={handleSelectMode}
            />

            <div key={draft.splitMode} className="anim-fade-up">
              {draft.splitMode === "equal" ? (
                <EqualSplitView
                  members={members}
                  assignedMemberIds={assignedEqualMemberIds}
                  calculation={calculation}
                  showValidation={showEqualValidation}
                  onToggleMember={handleToggleEqualMember}
                  onToggleAllMembers={handleToggleAllEqualMembers}
                />
              ) : (
                <ItemizedForm
                  members={members}
                  items={draft.items}
                  components={draft.components}
                  calculation={calculation}
                  showValidation={showItemValidation}
                  activeSlide={itemizedSlide}
                  slideDirection={slideDirection}
                  onAddItem={onAddItem}
                  onUpdateItem={onUpdateItem}
                  onRemoveItem={onRemoveItem}
                  onUpdateComponents={onUpdateComponents}
                />
              )}
            </div>
          </main>

          <FloatingActionDock
            onBack={handleDockBack}
            backLabel={t.common.back}
            primaryLabel={dockPrimaryLabel}
            primaryIcon={<ArrowRight className="size-4" strokeWidth={2} />}
            onPrimaryClick={handleDockPrimaryClick}
          />
        </div>
      );
    },
  );

SplitCalculatorStep.displayName = "SplitCalculatorStep";
