"use client";

import React, { useCallback, useMemo, useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { FloatingActionDock, InlineBackButton } from "@/shared/components";
import {
  BillEntry,
  BillItem,
  Member,
  ReceiptComponents,
  SplitCalculationResult,
  SplitMode,
} from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";
import { BillEditorStep, ItemizedSlide } from "../../types/split.types";
import {
  filterValidMemberIds,
  toggleAllMemberIds,
  toggleMemberId,
} from "../../utils/memberSelection";
import {
  validateBillDetails,
  validateBillItems,
} from "../../utils/validateBillDraft";
import { getBillItemNetPrice } from "../../utils/billItemFactory";
import { EQUAL_SHARES_RESET, isCustomShareMode } from "../../utils/itemShares";
import {
  BillDetailsCard,
  BillOrderListCard,
  CollapsibleReceiptReference,
  EqualSplitView,
  ItemizedForm,
  SplitModeSegmentedControl,
} from "./components";

export type { ItemizedSlide };

const EDITOR_STEP_ORDER: Record<BillEditorStep, number> = {
  details: 0,
  split: 1,
  extras: 2,
};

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
      const [isMenuBoardOpen, setIsMenuBoardOpen] = useState(false);
      const [editorStep, setEditorStep] = useState<BillEditorStep>("details");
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
          setIsMenuBoardOpen(false);
        },
        [onModeChange],
      );

      const handleOpenMenuBoard = useCallback(() => {
        if (draft.items.length === 0) {
          onAddItem();
        }
        setIsMenuBoardOpen(true);
      }, [draft.items.length, onAddItem]);

      const handleCloseMenuBoard = useCallback(() => {
        setIsMenuBoardOpen(false);
      }, []);

      const handleSelectStep = useCallback(
        (nextStep: BillEditorStep) => {
          if (nextStep === editorStep) return;
          setSlideDirection(
            EDITOR_STEP_ORDER[nextStep] >= EDITOR_STEP_ORDER[editorStep]
              ? 1
              : -1,
          );
          setEditorStep(nextStep);
          if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "auto" });
          }
        },
        [editorStep],
      );

      const showItemValidationError = useCallback(
        (
          err: NonNullable<ReturnType<typeof validateBillItems>>,
        ) => {
          if (err.code === "NO_ITEMS") {
            onShowToast(t.splitCalculator.validationNoItems);
          } else if (err.code === "MISSING_NAME") {
            onShowToast(t.splitCalculator.validationItemMissingName(err.index));
          } else if (err.code === "MISSING_PRICE") {
            onShowToast(t.splitCalculator.validationItemMissingPrice(err.name));
          } else if (err.code === "MISSING_SUBITEM_NAME") {
            onShowToast(
              t.splitCalculator.validationSubItemMissingName(
                err.itemName,
                err.subIndex,
              ),
            );
          } else if (err.code === "INVALID_SHARES") {
            onShowToast(
              t.splitCalculator.validationItemInvalidShares(err.name),
            );
          } else {
            onShowToast(
              t.splitCalculator.validationItemMissingMembers(err.name),
            );
          }
        },
        [onShowToast, t],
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

      const validateItemsBasic = useCallback((): boolean => {
        setShowItemValidation(true);
        const err = validateBillItems(draft.items, validMemberIdSet, {
          requireMembers: false,
        });
        if (!err) return true;
        showItemValidationError(err);
        return false;
      }, [draft.items, showItemValidationError, validMemberIdSet]);

      const validateItemsComplete = useCallback((): boolean => {
        setShowItemValidation(true);
        const err = validateBillItems(draft.items, validMemberIdSet, {
          requireMembers: true,
        });
        if (!err) return true;
        showItemValidationError(err);
        return false;
      }, [draft.items, showItemValidationError, validMemberIdSet]);

      const handleToggleItemForMember = useCallback(
        (itemId: string, memberId: string) => {
          const target = draft.items.find((item) => item.id === itemId);
          if (!target) return;
          onUpdateItem(itemId, {
            assignedMemberIds: toggleMemberId(
              target.assignedMemberIds,
              memberId,
            ),
            ...(isCustomShareMode(target.shareMode) ? EQUAL_SHARES_RESET : {}),
          });
        },
        [draft.items, onUpdateItem],
      );

      const handleSetItemsForMember = useCallback(
        (memberId: string, itemIds: string[], selected: boolean) => {
          if (itemIds.length === 0) return;
          const targetIdSet = new Set(itemIds);
          onUpdateDraft({
            items: draft.items.map((item) => {
              if (!targetIdSet.has(item.id)) return item;
              const alreadyAssigned = item.assignedMemberIds.includes(memberId);
              if (selected) {
                return alreadyAssigned
                  ? item
                  : {
                      ...item,
                      assignedMemberIds: [...item.assignedMemberIds, memberId],
                      ...EQUAL_SHARES_RESET,
                    };
              }
              return alreadyAssigned
                ? {
                    ...item,
                    assignedMemberIds: item.assignedMemberIds.filter(
                      (id) => id !== memberId,
                    ),
                    ...EQUAL_SHARES_RESET,
                  }
                : item;
            }),
          });
        },
        [draft.items, onUpdateDraft],
      );

      const enteredItemsSubtotal = useMemo(
        () =>
          draft.items.reduce((sum, item) => sum + getBillItemNetPrice(item), 0),
        [draft.items],
      );
      const activeGlobalDiscount =
        draft.components.extraComponentsEnabled !== false &&
        draft.components.globalDiscount.enabled &&
        draft.components.globalDiscount.amount > 0
          ? draft.components.globalDiscount.amount
          : 0;
      const effectiveItemsTotal = Math.max(
        0,
        enteredItemsSubtotal - activeGlobalDiscount,
      );
      const isItemsExceedTotal =
        draft.referenceTotal > 0 && effectiveItemsTotal > draft.referenceTotal;
      const itemsExceedTotalMessage = isItemsExceedTotal
        ? t.splitCalculator.itemsExceedTotalError(
            formatRupiah(enteredItemsSubtotal),
            formatRupiah(draft.referenceTotal),
          )
        : null;

      const handleDockPrimaryClick = useCallback(() => {
        if (editorStep === "details") {
          if (!validateDetails() || !validateItemsBasic()) return;
          if (itemsExceedTotalMessage) {
            onShowToast(itemsExceedTotalMessage);
            return;
          }
          handleSelectStep("split");
          return;
        }

        if (editorStep === "split") {
          if (draft.splitMode === "equal") {
            if (assignedEqualMemberIds.length === 0) {
              setShowEqualValidation(true);
              onShowToast(t.splitCalculator.validationEqualNoMembers);
              return;
            }
            setShowEqualValidation(false);
            onConfirmBill();
            return;
          }

          if (!validateItemsBasic()) {
            handleOpenMenuBoard();
            return;
          }
          if (!validateItemsComplete()) return;
          handleSelectStep("extras");
          return;
        }

        if (!validateDetails()) {
          handleSelectStep("details");
          return;
        }
        if (!validateItemsBasic()) {
          handleOpenMenuBoard();
          return;
        }
        if (!validateItemsComplete()) {
          handleSelectStep("split");
          return;
        }

        onConfirmBill();
      }, [
        assignedEqualMemberIds.length,
        draft.items.length,
        draft.splitMode,
        editorStep,
        handleOpenMenuBoard,
        handleSelectStep,
        itemsExceedTotalMessage,
        onConfirmBill,
        onShowToast,
        t,
        validateDetails,
        validateItemsBasic,
        validateItemsComplete,
      ]);

      const handleDockBack = useCallback(() => {
        if (editorStep === "extras") {
          handleSelectStep("split");
          return;
        }
        if (editorStep === "split") {
          handleSelectStep("details");
          return;
        }
        onBack();
      }, [editorStep, handleSelectStep, onBack]);

      const isNameValid = draft.billName.trim().length > 0;
      const isTotalValid = draft.referenceTotal > 0;
      const isOrderListValid = useMemo(
        () =>
          validateBillItems(draft.items, validMemberIdSet, {
            requireMembers: false,
          }) === null,
        [draft.items, validMemberIdSet],
      );
      const isDetailsStepReady =
        isNameValid && isTotalValid && isOrderListValid && !isItemsExceedTotal;
      const isDockPrimaryDisabled =
        editorStep === "details" && !isDetailsStepReady;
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

      const showStickyStrip = editorStep !== "details";
      const dockPrimaryLabel =
        editorStep === "details"
          ? t.splitCalculator.ctaNextSplitMethod
          : editorStep === "split" && draft.splitMode === "itemized"
            ? t.splitCalculator.ctaNextExtras
            : isEditing
              ? t.billEditor.ctaSaveBill
              : t.billEditor.ctaConfirmBill;

      return (
        <div className="flex-1 flex flex-col">
          <main className="flex-1 px-4 pt-2.5 pb-32 space-y-3">
            {showStickyStrip && (
              /* Sticky Floating Reconciliation / Status Strip Card (pinned below WizardHeader) */
              <div
                className="anim-sticky-reveal sticky top-[calc(var(--wizard-header-height,124px)+8px)] z-20"
                data-open={draft.referenceTotal > 0 ? "true" : "false"}
                aria-hidden={draft.referenceTotal <= 0}
              >
                <div className="anim-sticky-reveal-inner">
                  <div className="p-0.5">
                    <div className="bg-white rounded-2xl min-h-[44px] px-4 py-2 border border-zinc-200/90 flex items-center justify-between gap-3">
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
            )}

            {receiptImage && (
              <CollapsibleReceiptReference
                receiptImage={receiptImage}
                referenceTotal={draft.referenceTotal}
              />
            )}

            <div
              key={editorStep}
              className={
                slideDirection >= 0 ? "anim-page-forward" : "anim-page-backward"
              }
            >
              {editorStep === "details" ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <InlineBackButton label={t.billsList.title} onClick={onBack} />
                    <BillDetailsCard
                      billName={draft.billName}
                      referenceTotal={draft.referenceTotal}
                      showNameError={detailsTouched && !isNameValid}
                      showTotalError={detailsTouched && !isTotalValid}
                      onBillNameChange={handleBillNameChange}
                      onReferenceTotalChange={handleReferenceTotalChange}
                    />
                  </div>

                  <hr className="border-0 border-t border-dashed border-zinc-300" />

                  <BillOrderListCard
                    items={draft.items}
                    validMemberIdSet={validMemberIdSet}
                    showValidation={showItemValidation}
                    exceedsTotalMessage={itemsExceedTotalMessage}
                    onAddItem={onAddItem}
                    onUpdateItem={onUpdateItem}
                    onRemoveItem={onRemoveItem}
                  />
                </div>
              ) : editorStep === "split" ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <InlineBackButton
                      label={t.billSetup.billDetailsTitle}
                      onClick={() => handleSelectStep("details")}
                    />

                    <SplitModeSegmentedControl
                      activeMode={draft.splitMode}
                      onSelectMode={handleSelectMode}
                    />
                  </div>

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
                        billName={draft.billName}
                        members={members}
                        items={draft.items}
                        components={draft.components}
                        calculation={calculation}
                        showItemValidation={showItemValidation}
                        isMenuBoardOpen={isMenuBoardOpen}
                        activeSlide="split"
                        slideDirection={slideDirection}
                        onOpenMenuBoard={handleOpenMenuBoard}
                        onCloseMenuBoard={handleCloseMenuBoard}
                        onAddItem={onAddItem}
                        onUpdateItem={onUpdateItem}
                        onRemoveItem={onRemoveItem}
                        onToggleItemForMember={handleToggleItemForMember}
                        onSetItemsForMember={handleSetItemsForMember}
                        onUpdateComponents={onUpdateComponents}
                      />
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <InlineBackButton
                    label={t.splitCalculator.title}
                    onClick={() => handleSelectStep("split")}
                  />

                  <ItemizedForm
                    billName={draft.billName}
                    members={members}
                    items={draft.items}
                    components={draft.components}
                    calculation={calculation}
                    showItemValidation={showItemValidation}
                    isMenuBoardOpen={isMenuBoardOpen}
                    activeSlide="extras"
                    slideDirection={slideDirection}
                    onOpenMenuBoard={handleOpenMenuBoard}
                    onCloseMenuBoard={handleCloseMenuBoard}
                    onAddItem={onAddItem}
                    onUpdateItem={onUpdateItem}
                    onRemoveItem={onRemoveItem}
                    onToggleItemForMember={handleToggleItemForMember}
                    onSetItemsForMember={handleSetItemsForMember}
                    onUpdateComponents={onUpdateComponents}
                  />
                </div>
              )}
            </div>
          </main>

          <FloatingActionDock
            onBack={handleDockBack}
            backLabel={t.common.back}
            primaryLabel={dockPrimaryLabel}
            primaryIcon={<ArrowRight className="size-4" strokeWidth={2} />}
            onPrimaryClick={handleDockPrimaryClick}
            primaryDisabled={isDockPrimaryDisabled}
          />
        </div>
      );
    },
  );

SplitCalculatorStep.displayName = "SplitCalculatorStep";
