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
  isValidSessionShape,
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
      if (step === 1) {
        navigateTo("members");
      } else if (step === 2 && session.members.length >= MIN_MEMBERS) {
        navigateTo("bills");
      } else if (
        step === 3 &&
        session.members.length >= MIN_MEMBERS &&
        session.bills.length >= MIN_BILLS_COUNT
      ) {
        navigateTo("payment");
      }
    },
    [navigateTo, session.members.length, session.bills.length],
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
            items: bill.items.map((item) => ({
              ...item,
              assignedMemberIds: item.assignedMemberIds.filter(
                (mid) => mid !== id,
              ),
            })),
          })),
          activeDraft: base.activeDraft
            ? {
                ...base.activeDraft,
                assignedMemberIds: base.activeDraft.assignedMemberIds?.filter(
                  (mid) => mid !== id,
                ),
                items: base.activeDraft.items.map((item) => ({
                  ...item,
                  assignedMemberIds: item.assignedMemberIds.filter(
                    (mid) => mid !== id,
                  ),
                })),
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
      const found = session.bills.find((b) => b.id === billId);
      if (!found) return;
      setScannedReceiptImage(null);
      navigateTo("bill-editor", {
        activeDraft: cloneBillEntry(found),
        editingBillId: found.id,
      });
    },
    [navigateTo, session.bills],
  );

  const handleDeleteBill = useCallback(
    (billId: string) => {
      setSession((prev) => {
        const base = isValidSessionShape(prev)
          ? prev
          : createInitialSessionState();
        const updated = removeBillFromSession(
          base.bills,
          base.paymentMethods,
          billId,
        );
        return {
          ...base,
          bills: updated.bills,
          paymentMethods: updated.paymentMethods,
        };
      });
      showToast(t.billsList.billDeletedToast);
    },
    [setSession, showToast, t.billsList.billDeletedToast],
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
        items:
          mode === "itemized" && draft.items.length === 0
            ? [createEmptyItem([])]
            : draft.items,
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

    const isEditingExisting = Boolean(session.editingBillId);
    const nextBills = isEditingExisting
      ? session.bills.map((b) => (b.id === session.editingBillId ? draft : b))
      : [...session.bills, draft];

    const alertText = isEditingExisting
      ? t.billsList.billUpdatedAlert(draft.billName.trim())
      : t.billsList.billCreatedAlert(nextBills.length, draft.billName.trim());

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
    session.activeDraft,
    session.editingBillId,
    session.bills,
    setSession,
    t,
  ]);

  const handleLeaveBillEditor = useCallback(() => {
    setScannedReceiptImage(null);
    navigateTo("bills", { activeDraft: null, editingBillId: null });
  }, [navigateTo]);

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
    session.confirmedAt,
    session.bills.length,
    session.paymentMethods,
    session.members.length,
    navigateTo,
  ]);

  const goToHome = useCallback(() => navigateTo("home"), [navigateTo]);
  const goToMembers = useCallback(() => navigateTo("members"), [navigateTo]);
  const goToBills = useCallback(() => navigateTo("bills"), [navigateTo]);
  const goToPayment = useCallback(() => navigateTo("payment"), [navigateTo]);
  const dismissBillAlert = useCallback(() => setBillAlert(null), []);
  const dismissScanError = useCallback(() => setScanError(null), []);

  const hasSavedSessionData =
    session.members.length > 0 || session.bills.length > 0;

  return {
    session,
    activeDraft,
    multiBillSummary,
    draftCalculation,
    navDirection,
    maxReachableStep,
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
