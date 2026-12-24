"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Translations } from "../../app/i18n/types";
import { MIN_BILLS_COUNT, removeBillFromSession } from "../../features/bills-list";
import { MIN_MEMBERS } from "../../features/member-select";
import {
  buildDraftFromExtractedReceipt,
  extractReceiptData,
  useScanRateLimit,
} from "../../features/scan-receipt";
import { isQuotaOrRateLimitError } from "../../features/scan-receipt/utils/aiError";
import {
  calculateMultiBillSplit,
  calculateSplit,
  createEmptyItem,
  removeMemberFromItemShares,
} from "../../features/split-calculator";
import {
  BILL_STORAGE_KEY,
  SCREEN_ORDER,
  TWENTY_FOUR_HOURS_MS,
} from "../constants/storage";
import {
  AppScreen,
  BillEntry,
  BillItem,
  PaymentDestination,
  ReceiptComponents,
  SplitMode,
  SplitSessionState,
  WizardStep,
} from "../types/bill.types";
import { generateId } from "../utils/id";
import { isPaymentDestinationValid } from "../utils/paymentMethods";
import {
  cloneBillEntry,
  createEmptyBillEntry,
  createInitialSessionState,
  EMPTY_DRAFT_FALLBACK,
  hasBillDraftContent,
  isValidSessionShape,
  stripSessionReceiptImages,
} from "../utils/sessionFactories";
import { useLocalStorageTTL } from "./useLocalStorageTTL";

/**
 * Manages persisted multi-bill wizard session state, split calculations,
 * AI scan rate limits, and memoized navigation/mutation handlers.
 */
export function useSplitSession(
  t: Translations,
  showToast: (message: string) => void,
) {
  const {
    value: rawSession,
    setValue: setSession,
    reset: resetSessionStorage,
  } = useLocalStorageTTL<SplitSessionState>(
    BILL_STORAGE_KEY,
    createInitialSessionState,
    TWENTY_FOUR_HOURS_MS,
    stripSessionReceiptImages,
  );

  const session = useMemo<SplitSessionState>(
    () =>
      isValidSessionShape(rawSession)
        ? rawSession
        : createInitialSessionState(),
    [rawSession],
  );

  const [billAlert, setBillAlert] = useState<string | null>(null);
  const [navDirection, setNavDirection] = useState<1 | -1>(1);
  const [scannedReceiptImage, setScannedReceiptImage] = useState<string | null>(
    null,
  );
  const [isAnalyzingReceipt, setIsAnalyzingReceipt] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const { isScanLimitReached, activateScanLimitCooldown } = useScanRateLimit(
    session.screen,
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [session.screen]);

  const navigateTo = useCallback(
    (nextScreen: AppScreen, patch?: Partial<SplitSessionState>) => {
      setNavDirection(
        SCREEN_ORDER[nextScreen] >= SCREEN_ORDER[session.screen] ? 1 : -1,
      );
      if (nextScreen !== "bills") {
        setBillAlert(null);
      }
      setSession((prev) => {
        const base = isValidSessionShape(prev)
          ? prev
          : createInitialSessionState();
        return {
          ...base,
          ...patch,
          screen: nextScreen,
        };
      });
    },
    [session.screen, setSession],
  );

  const multiBillSummary = useMemo(
    () => calculateMultiBillSplit(session.members, session.bills),
    [session.members, session.bills],
  );

  const activeDraft = session.activeDraft ?? EMPTY_DRAFT_FALLBACK;

  const draftCalculation = useMemo(
    () =>
      session.screen === "bill-editor"
        ? calculateSplit({
            mode: activeDraft.splitMode,
            referenceTotal: activeDraft.referenceTotal,
            members: session.members,
            assignedMemberIds: activeDraft.assignedMemberIds,
            items: activeDraft.items,
            components: activeDraft.components,
          })
        : calculateSplit({
            mode: "equal",
            referenceTotal: 0,
            members: [],
            assignedMemberIds: [],
            items: [],
            components: EMPTY_DRAFT_FALLBACK.components,
          }),
    [
      session.screen,
      activeDraft.splitMode,
      activeDraft.referenceTotal,
      activeDraft.assignedMemberIds,
      activeDraft.items,
      activeDraft.components,
      session.members,
    ],
  );

  const maxReachableStep = useMemo<number>(() => {
    if (session.members.length < MIN_MEMBERS) return 1;
    if (session.bills.length < MIN_BILLS_COUNT) return 2;
    return 3;
  }, [session.members.length, session.bills.length]);

  const handleHeaderStepSelect = useCallback(
    (step: WizardStep) => {
      const preserveDraft = hasBillDraftContent(session.activeDraft);
      const shouldClearDraft =
        !preserveDraft && session.screen !== "scan-receipt";
      const clearPatch = shouldClearDraft
        ? { activeDraft: null, editingBillId: null }
        : undefined;

      if (step === 1) {
        if (shouldClearDraft) setScannedReceiptImage(null);
        navigateTo("members", clearPatch);
      } else if (step === 2 && session.members.length >= MIN_MEMBERS) {
        if (shouldClearDraft) setScannedReceiptImage(null);
        navigateTo("bills", clearPatch);
      } else if (
        step === 3 &&
        session.members.length >= MIN_MEMBERS &&
        session.bills.length >= MIN_BILLS_COUNT
      ) {
        if (shouldClearDraft) setScannedReceiptImage(null);
        navigateTo("payment", clearPatch);
      }
    },
    [
      navigateTo,
      session.activeDraft,
      session.screen,
      session.members.length,
      session.bills.length,
    ],
  );

  // Member actions
  const handleAddMember = useCallback(
    (name: string) => {
      const id = generateId("member");
      setSession((prev) => {
        const base = isValidSessionShape(prev)
          ? prev
          : createInitialSessionState();
        return {
          ...base,
          members: [...base.members, { id, name }],
        };
      });
    },
    [setSession],
  );

  const handleRenameMember = useCallback(
    (id: string, name: string) => {
      setSession((prev) => {
        const base = isValidSessionShape(prev)
          ? prev
          : createInitialSessionState();
        return {
          ...base,
          members: base.members.map((m) => (m.id === id ? { ...m, name } : m)),
        };
      });
    },
    [setSession],
  );

  const handleRemoveMember = useCallback(
    (id: string) => {
      setSession((prev) => {
        const base = isValidSessionShape(prev)
          ? prev
          : createInitialSessionState();
        const nextMembers = base.members.filter((m) => m.id !== id);
        const maxDest = Math.max(1, nextMembers.length);

        return {
          ...base,
          members: nextMembers,
          paymentMethods: base.paymentMethods.slice(0, maxDest),
          bills: base.bills.map((bill) => ({
            ...bill,
            assignedMemberIds: bill.assignedMemberIds?.filter(
              (mid) => mid !== id,
            ),
            items: bill.items.map((item) =>
              removeMemberFromItemShares(
                {
                  ...item,
                  assignedMemberIds: item.assignedMemberIds.filter(
                    (mid) => mid !== id,
                  ),
                },
                id,
              ),
            ),
          })),
          activeDraft: base.activeDraft
            ? {
                ...base.activeDraft,
                assignedMemberIds: base.activeDraft.assignedMemberIds?.filter(
                  (mid) => mid !== id,
                ),
                items: base.activeDraft.items.map((item) =>
                  removeMemberFromItemShares(
                    {
                      ...item,
                      assignedMemberIds: item.assignedMemberIds.filter(
                        (mid) => mid !== id,
                      ),
                    },
                    id,
                  ),
                ),
              }
            : null,
        };
      });
    },
    [setSession],
  );

  // Bill list & draft editor actions
  const handleStartManualBill = useCallback(() => {
    setScannedReceiptImage(null);
    navigateTo("bill-editor", {
      activeDraft: createEmptyBillEntry(
        "bill",
        session.members.map((m) => m.id),
      ),
      editingBillId: null,
    });
  }, [navigateTo, session.members]);

  const handleStartScanReceipt = useCallback(() => {
    if (isScanLimitReached) {
      showToast(t.billsList.scanLimitDesc);
      return;
    }
    setScannedReceiptImage(null);
    setScanError(null);
    navigateTo("scan-receipt");
  }, [isScanLimitReached, navigateTo, showToast, t.billsList.scanLimitDesc]);

  const handleConfirmScannedPhoto = useCallback(
    async (imageDataUrl: string) => {
      if (isAnalyzingReceipt) return;
      setScannedReceiptImage(imageDataUrl);
      setScanError(null);
      setIsAnalyzingReceipt(true);

      try {
        const result = await extractReceiptData(imageDataUrl);
        if (!result.ok) {
          if (result.errorCode === "NOT_A_RECEIPT") {
            setScanError(t.scanReceipt.notReceiptError);
            return;
          }
          if (result.errorCode === "RATE_LIMIT_EXCEEDED") {
            activateScanLimitCooldown(result.retryAfterMs);
            setScannedReceiptImage(null);
            showToast(t.scanReceipt.quotaExceededToast);
            navigateTo("bills");
            return;
          }
          showToast(t.scanReceipt.analyzeError);
          return;
        }

        const populatedDraft = buildDraftFromExtractedReceipt(
          result.data,
          session.members.map((m) => m.id),
          imageDataUrl,
        );

        navigateTo("bill-editor", {
          activeDraft: populatedDraft,
          editingBillId: null,
        });
      } catch (error) {
        console.error("[ScanReceipt] extractReceiptData threw:", error);
        if (isQuotaOrRateLimitError(error)) {
          activateScanLimitCooldown();
          setScannedReceiptImage(null);
          showToast(t.scanReceipt.quotaExceededToast);
          navigateTo("bills");
        } else {
          showToast(t.scanReceipt.analyzeError);
        }
      } finally {
        setIsAnalyzingReceipt(false);
      }
    },
    [
      activateScanLimitCooldown,
      isAnalyzingReceipt,
      navigateTo,
      session.members,
      showToast,
      t.scanReceipt.analyzeError,
      t.scanReceipt.notReceiptError,
      t.scanReceipt.quotaExceededToast,
    ],
  );

  const handleEditBill = useCallback(
    (billId: string) => {
      if (session.editingBillId === billId && session.activeDraft) {
        setScannedReceiptImage(session.activeDraft.receiptImage ?? null);
        navigateTo("bill-editor");
        return;
      }
      const found = session.bills.find((b) => b.id === billId);
      if (!found) return;
      setScannedReceiptImage(found.receiptImage ?? null);
      navigateTo("bill-editor", {
        activeDraft: cloneBillEntry(found),
        editingBillId: found.id,
      });
    },
    [navigateTo, session.activeDraft, session.bills, session.editingBillId],
  );

  const handleDeleteBill = useCallback(
    (billId: string) => {
      if (session.editingBillId === billId) {
        setScannedReceiptImage(null);
      }
      setSession((prev) => {
        const base = isValidSessionShape(prev)
          ? prev
          : createInitialSessionState();
        const updated = removeBillFromSession(
          base.bills,
          base.paymentMethods,
          billId,
        );
        const deletingActiveEdit = base.editingBillId === billId;
        return {
          ...base,
          bills: updated.bills,
          paymentMethods: updated.paymentMethods,
          ...(deletingActiveEdit
            ? { activeDraft: null, editingBillId: null }
            : {}),
        };
      });
      showToast(t.billsList.billDeletedToast);
    },
    [
      session.editingBillId,
      setSession,
      showToast,
      t.billsList.billDeletedToast,
    ],
  );

  const updateActiveDraft = useCallback(
    (updater: (draft: BillEntry) => BillEntry) => {
      setSession((prev) => {
        const base = isValidSessionShape(prev)
          ? prev
          : createInitialSessionState();
        const current = base.activeDraft ?? createEmptyBillEntry("bill");
        return {
          ...base,
          activeDraft: updater(current),
        };
      });
    },
    [setSession],
  );

  const handleUpdateDraft = useCallback(
    (patch: Partial<BillEntry>) => {
      updateActiveDraft((draft) => ({ ...draft, ...patch }));
    },
    [updateActiveDraft],
  );

  const handleDraftModeChange = useCallback(
    (mode: SplitMode) => {
      updateActiveDraft((draft) => ({
        ...draft,
        splitMode: mode,
      }));
    },
    [updateActiveDraft],
  );

  const handleDraftAddItem = useCallback(() => {
    updateActiveDraft((draft) => ({
      ...draft,
      items: [...draft.items, createEmptyItem([])],
    }));
  }, [updateActiveDraft]);

  const handleDraftUpdateItem = useCallback(
    (id: string, patch: Partial<BillItem>) => {
      updateActiveDraft((draft) => ({
        ...draft,
        items: draft.items.map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      }));
    },
    [updateActiveDraft],
  );

  const handleDraftRemoveItem = useCallback(
    (id: string) => {
      updateActiveDraft((draft) => ({
        ...draft,
        items: draft.items.filter((item) => item.id !== id),
      }));
    },
    [updateActiveDraft],
  );

  const handleDraftUpdateComponents = useCallback(
    (updater: (prev: ReceiptComponents) => ReceiptComponents) => {
      updateActiveDraft((draft) => ({
        ...draft,
        components: updater(draft.components),
      }));
    },
    [updateActiveDraft],
  );

  const handleConfirmDraftBill = useCallback(() => {
    const draft = session.activeDraft;
    if (!draft) return;

    const confirmedDraft: BillEntry = {
      ...draft,
      receiptImage: draft.receiptImage ?? scannedReceiptImage ?? null,
    };

    const isEditingExisting = Boolean(session.editingBillId);
    const nextBills = isEditingExisting
      ? session.bills.map((b) =>
          b.id === session.editingBillId ? confirmedDraft : b,
        )
      : [...session.bills, confirmedDraft];

    const alertText = isEditingExisting
      ? t.billsList.billUpdatedAlert(confirmedDraft.billName.trim())
      : t.billsList.billCreatedAlert(
          nextBills.length,
          confirmedDraft.billName.trim(),
        );

    setNavDirection(-1);
    setScannedReceiptImage(null);
    setSession((prev) => {
      const base = isValidSessionShape(prev)
        ? prev
        : createInitialSessionState();
      return {
        ...base,
        screen: "bills",
        bills: nextBills,
        activeDraft: null,
        editingBillId: null,
      };
    });
    setBillAlert(alertText);
  }, [
    scannedReceiptImage,
    session.activeDraft,
    session.editingBillId,
    session.bills,
    setSession,
    t,
  ]);

  const handleLeaveBillEditor = useCallback(() => {
    if (hasBillDraftContent(session.activeDraft)) {
      navigateTo("bills");
      return;
    }
    setScannedReceiptImage(null);
    navigateTo("bills", { activeDraft: null, editingBillId: null });
  }, [navigateTo, session.activeDraft]);

  const handleResumeDraftBill = useCallback(() => {
    if (!session.activeDraft) return;
    setScannedReceiptImage(session.activeDraft.receiptImage ?? null);
    navigateTo("bill-editor");
  }, [navigateTo, session.activeDraft]);

  const handleDiscardDraftBill = useCallback(() => {
    setScannedReceiptImage(null);
    setSession((prev) => {
      const base = isValidSessionShape(prev)
        ? prev
        : createInitialSessionState();
      return {
        ...base,
        activeDraft: null,
        editingBillId: null,
      };
    });
  }, [setSession]);

  const handleUpdatePaymentMethods = useCallback(
    (paymentMethods: PaymentDestination[]) => {
      setSession((prev) => {
        const base = isValidSessionShape(prev)
          ? prev
          : createInitialSessionState();
        return {
          ...base,
          paymentMethods,
        };
      });
    },
    [setSession],
  );

  const handleConfirmPaymentAndSummary = useCallback(() => {
    navigateTo("summary", { confirmedAt: Date.now() });
  }, [navigateTo]);

  const handleResetAll = useCallback(() => {
    setNavDirection(-1);
    setBillAlert(null);
    setScannedReceiptImage(null);
    resetSessionStorage();
  }, [resetSessionStorage]);

  const handleResumeSession = useCallback(() => {
    if (
      hasBillDraftContent(session.activeDraft) &&
      session.members.length >= MIN_MEMBERS
    ) {
      setScannedReceiptImage(session.activeDraft?.receiptImage ?? null);
      navigateTo("bill-editor");
    } else if (
      session.confirmedAt &&
      session.bills.length > 0 &&
      isPaymentDestinationValid(session.paymentMethods)
    ) {
      navigateTo("summary");
    } else if (session.members.length >= MIN_MEMBERS) {
      navigateTo("bills");
    } else {
      navigateTo("members");
    }
  }, [
    session.activeDraft,
    session.confirmedAt,
    session.bills.length,
    session.paymentMethods,
    session.members.length,
    navigateTo,
  ]);

  const goToHome = useCallback(() => {
    const preserveDraft = hasBillDraftContent(session.activeDraft);
    const shouldClearDraft =
      !preserveDraft && session.screen !== "scan-receipt";
    if (shouldClearDraft) {
      setScannedReceiptImage(null);
      navigateTo("home", { activeDraft: null, editingBillId: null });
      return;
    }
    navigateTo("home");
  }, [navigateTo, session.activeDraft, session.screen]);
  const goToMembers = useCallback(() => navigateTo("members"), [navigateTo]);
  const goToBills = useCallback(() => navigateTo("bills"), [navigateTo]);
  const goToPayment = useCallback(() => navigateTo("payment"), [navigateTo]);
  const dismissBillAlert = useCallback(() => setBillAlert(null), []);
  const dismissScanError = useCallback(() => setScanError(null), []);

  const hasPendingDraft = hasBillDraftContent(session.activeDraft);
  const hasSavedSessionData =
    session.members.length > 0 || session.bills.length > 0 || hasPendingDraft;

  return {
    session,
    activeDraft,
    multiBillSummary,
    draftCalculation,
    navDirection,
    maxReachableStep,
    hasPendingDraft,
    hasSavedSessionData,
    billAlert,
    scannedReceiptImage,
    isAnalyzingReceipt,
    scanError,
    isScanLimitReached,
    handleHeaderStepSelect,
    handleAddMember,
    handleRenameMember,
    handleRemoveMember,
    handleStartManualBill,
    handleStartScanReceipt,
    handleConfirmScannedPhoto,
    handleEditBill,
    handleDeleteBill,
    handleUpdateDraft,
    handleDraftModeChange,
    handleDraftAddItem,
    handleDraftUpdateItem,
    handleDraftRemoveItem,
    handleDraftUpdateComponents,
    handleConfirmDraftBill,
    handleLeaveBillEditor,
    handleResumeDraftBill,
    handleDiscardDraftBill,
    handleUpdatePaymentMethods,
    handleConfirmPaymentAndSummary,
    handleResetAll,
    handleResumeSession,
    goToHome,
    goToMembers,
    goToBills,
    goToPayment,
    dismissBillAlert,
    dismissScanError,
  };
}
