"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeProvider } from "@mui/material/styles";
import Snackbar from "@mui/material/Snackbar";
import { HomeScreen } from "../features/home";
import { MemberSelectStep } from "../features/member-select";
import { BillsListStep } from "../features/bills-list";
import { ScanReceiptStep } from "../features/scan-receipt";
import {
  calculateMultiBillSplit,
  calculateSplit,
  SplitCalculatorStep,
} from "../features/split-calculator";
import { PaymentSetupStep } from "../features/payment-setup";
import { BillSummaryStep } from "../features/bill-summary";
import { MobileShell } from "../shared/components/MobileShell";
import { PageTransition } from "../shared/components/PageTransition";
import { isPaymentDestinationValid } from "../shared/components/PaymentMethodIcon";
import { PwaInstallBanner } from "../shared/components/PwaInstallBanner";
import { WizardHeader } from "../shared/components/WizardHeader";
import {
  TWENTY_FOUR_HOURS_MS,
  useLocalStorageTTL,
} from "../shared/hooks/useLocalStorageTTL";
import { usePwaInstall } from "../shared/hooks/usePwaInstall";
import {
  AppScreen,
  BillEntry,
  BillItem,
  createEmptyBillEntry,
  createInitialSessionState,
  PaymentDestination,
  ReceiptComponents,
  SplitMode,
  SplitSessionState,
} from "../shared/types/bill.types";
import { formatRupiah } from "../shared/utils/formatCurrency";
import { LanguageProvider, useLanguage } from "./providers/LanguageProvider";
import { splitzMuiTheme } from "./theme";
import { checkScanAvailability, extractReceiptData } from "../shared/utils/ai";
import {
  DEFAULT_SCAN_LIMIT_COOLDOWN_MS,
  isQuotaOrRateLimitError,
} from "../shared/utils/aiError";
import { buildDraftFromExtractedReceipt } from "../shared/utils/receiptMapper";

const BILL_STORAGE_KEY = "splitz_active_bill_v1";
const SCAN_LIMIT_STORAGE_KEY = "splitz_scan_limit_until_v1";

const SCREEN_ORDER: Record<AppScreen, number> = {
  home: 0,
  members: 1,
  bills: 2,
  "scan-receipt": 3,
  "bill-editor": 4,
  payment: 5,
  summary: 6,
};

function createEmptyItem(): BillItem {
  return {
    id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: "",
    price: 0,
    discount: 0,
    assignedMemberIds: [],
  };
}

function isValidSessionShape(raw: unknown): raw is SplitSessionState {
  if (!raw || typeof raw !== "object") return false;
  const candidate = raw as Partial<SplitSessionState>;
  return (
    typeof candidate.screen === "string" &&
    candidate.screen in SCREEN_ORDER &&
    Array.isArray(candidate.members) &&
    Array.isArray(candidate.bills) &&
    Array.isArray(candidate.paymentMethods)
  );
}

const SplitzWorkflow: React.FC = () => {
  const { t } = useLanguage();
  const {
    value: rawSession,
    setValue: setSession,
    reset: resetSessionStorage,
  } = useLocalStorageTTL<SplitSessionState>(
    BILL_STORAGE_KEY,
    createInitialSessionState,
    TWENTY_FOUR_HOURS_MS,
  );

  // Guard against legacy single-bill localStorage payloads
  const session = useMemo<SplitSessionState>(
    () =>
      isValidSessionShape(rawSession)
        ? rawSession
        : createInitialSessionState(),
    [rawSession],
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [billAlert, setBillAlert] = useState<string | null>(null);
  const [navDirection, setNavDirection] = useState<1 | -1>(1);
  const [scannedReceiptImage, setScannedReceiptImage] = useState<string | null>(
    null,
  );
  const [isAnalyzingReceipt, setIsAnalyzingReceipt] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanLimitUntil, setScanLimitUntil] = useState<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  const {
    showInstallBanner,
    triggerInstall,
    dismissInstallBanner,
  } = usePwaInstall({
    onInstalled: () => showToast(t.pwa.installedToast),
  });

  const activateScanLimitCooldown = useCallback((retryAfterMs?: number) => {
    const durationMs =
      retryAfterMs && retryAfterMs > 0
        ? retryAfterMs
        : DEFAULT_SCAN_LIMIT_COOLDOWN_MS;
    const until = Date.now() + durationMs;
    setScanLimitUntil((prev) => (prev && prev > until ? prev : until));
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(SCAN_LIMIT_STORAGE_KEY, String(until));
      } catch {
        // ignore storage quota errors
      }
    }
  }, []);

  // Hydrate persisted API cooldown after client mount to avoid SSR hydration mismatch
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(SCAN_LIMIT_STORAGE_KEY);
      if (!raw) return;
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > Date.now()) {
        setScanLimitUntil(parsed);
      } else {
        window.localStorage.removeItem(SCAN_LIMIT_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Auto-clear scan cooldown once timer expires
  useEffect(() => {
    if (scanLimitUntil === null) return;
    const remainingMs = scanLimitUntil - Date.now();
    if (remainingMs <= 0) {
      setScanLimitUntil(null);
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(SCAN_LIMIT_STORAGE_KEY);
      }
      return;
    }

    const timer = window.setTimeout(() => {
      setScanLimitUntil(null);
      window.localStorage.removeItem(SCAN_LIMIT_STORAGE_KEY);
    }, remainingMs);

    return () => window.clearTimeout(timer);
  }, [scanLimitUntil]);

  const isScanLimitReached =
    scanLimitUntil !== null && scanLimitUntil > Date.now();

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [session.screen]);

  // Sync server-side API rate-limit status when entering the bills selection screen
  useEffect(() => {
    if (session.screen !== "bills") return;
    let cancelled = false;
    checkScanAvailability()
      .then((status) => {
        if (!cancelled && !status.available) {
          activateScanLimitCooldown(status.retryAfterMs);
        }
      })
      .catch(() => {
        // Keep current client availability state if availability probe fails
      });
    return () => {
      cancelled = true;
    };
  }, [session.screen, activateScanLimitCooldown]);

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

  const activeDraft = session.activeDraft ?? createEmptyBillEntry("draft");

  const draftCalculation = useMemo(
    () =>
      calculateSplit({
        mode: activeDraft.splitMode,
        referenceTotal: activeDraft.referenceTotal,
        members: session.members,
        assignedMemberIds: activeDraft.assignedMemberIds,
        items: activeDraft.items,
        components: activeDraft.components,
      }),
    [
      activeDraft.splitMode,
      activeDraft.referenceTotal,
      activeDraft.assignedMemberIds,
      activeDraft.items,
      activeDraft.components,
      session.members,
    ],
  );

  const maxReachableStep = useMemo<number>(() => {
    if (session.members.length < 2) return 1;
    if (session.bills.length < 1) return 2;
    return 3;
  }, [session.members.length, session.bills.length]);

  const handleHeaderStepSelect = useCallback(
    (step: 1 | 2 | 3) => {
      if (step === 1) {
        navigateTo("members");
      } else if (step === 2 && session.members.length >= 2) {
        navigateTo("bills");
      } else if (
        step === 3 &&
        session.members.length >= 2 &&
        session.bills.length >= 1
      ) {
        navigateTo("payment");
      }
    },
    [navigateTo, session.members.length, session.bills.length],
  );

  // Member actions
  const handleAddMember = useCallback(
    (name: string) => {
      const id = `member-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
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
        activeDraft: JSON.parse(JSON.stringify(found)) as BillEntry,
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
        const nextBills = base.bills.filter((b) => b.id !== billId);
        const nextPaymentMethods = base.paymentMethods.map((dest) => ({
          ...dest,
          billIds: dest.billIds?.filter((id) => id !== billId),
        }));

        return {
          ...base,
          bills: nextBills,
          paymentMethods: nextPaymentMethods,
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
            ? [createEmptyItem()]
            : draft.items,
      }));
    },
    [updateActiveDraft],
  );

  const handleDraftAddItem = useCallback(() => {
    updateActiveDraft((draft) => ({
      ...draft,
      items: [...draft.items, createEmptyItem()],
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

    const createdNumber = nextBills.length;
    const alertText = isEditingExisting
      ? t.billsList.billUpdatedAlert(draft.billName.trim())
      : t.billsList.billCreatedAlert(createdNumber, draft.billName.trim());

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
    navigateTo("summary", {
      confirmedAt: Date.now(),
    });
  }, [navigateTo]);

  const handleResetAll = useCallback(() => {
    setNavDirection(-1);
    setBillAlert(null);
    setScannedReceiptImage(null);
    resetSessionStorage();
  }, [resetSessionStorage]);

  // Resume target if returning via Home screen saved-session card
  const handleResumeSession = useCallback(() => {
    if (
      session.confirmedAt &&
      session.bills.length > 0 &&
      isPaymentDestinationValid(session.paymentMethods)
    ) {
      navigateTo("summary");
    } else if (session.members.length >= 2 && session.bills.length > 0) {
      navigateTo("bills");
    } else if (session.members.length >= 2) {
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

  const hasSavedSessionData =
    session.members.length > 0 || session.bills.length > 0;

  const wizardHeaderMeta = useMemo(() => {
    if (session.screen === "members") {
      return {
        step: 1 as const,
        title: t.memberSelect.title,
        subtitle: t.memberSelect.subtitle,
        compactTotal: undefined,
      };
    }
    if (session.screen === "bills") {
      return {
        step: 2 as const,
        title: t.billsList.title,
        subtitle: t.billsList.subtitle,
        compactTotal:
          session.bills.length > 0
            ? formatRupiah(multiBillSummary.grandTotal)
            : undefined,
      };
    }
    if (session.screen === "scan-receipt") {
      return {
        step: 2 as const,
        title: t.scanReceipt.title,
        subtitle: t.scanReceipt.subtitle,
        compactTotal: undefined,
      };
    }
    if (session.screen === "bill-editor") {
      const nextIndex = session.bills.length + 1;
      return {
        step: 2 as const,
        title: session.editingBillId
          ? t.billEditor.editTitle
          : t.billEditor.createTitle(nextIndex),
        subtitle: t.billEditor.subtitle,
        compactTotal: formatRupiah(draftCalculation.grandTotal),
      };
    }
    return {
      step: 3 as const,
      title: t.paymentSetup.title,
      subtitle: t.paymentSetup.subtitle,
      compactTotal: formatRupiah(multiBillSummary.grandTotal),
    };
  }, [
    session.screen,
    session.bills.length,
    session.editingBillId,
    multiBillSummary.grandTotal,
    draftCalculation.grandTotal,
    t,
  ]);

  return (
    <MobileShell>
      {session.screen === "home" ? (
        <PageTransition key="home" stepKey="home" direction={navDirection}>
          <HomeScreen
            hasActiveSession={hasSavedSessionData}
            memberCount={session.members.length}
            billCount={session.bills.length}
            combinedTotal={multiBillSummary.grandTotal}
            installBanner={
              showInstallBanner ? (
                <PwaInstallBanner
                  onInstall={triggerInstall}
                  onDismiss={dismissInstallBanner}
                />
              ) : undefined
            }
            onStartNewOrContinue={() => navigateTo("members")}
            onResumeSession={handleResumeSession}
            onResetSession={handleResetAll}
          />
        </PageTransition>
      ) : session.screen === "summary" ? (
        <PageTransition
          key="summary"
          stepKey="summary"
          direction={navDirection}
        >
          <BillSummaryStep
            session={session}
            summary={multiBillSummary}
            onEditPayment={() => navigateTo("payment")}
            onResetSession={handleResetAll}
            onShowToast={showToast}
          />
        </PageTransition>
      ) : (
        <div className="flex-1 flex flex-col">
          <WizardHeader
            currentStep={wizardHeaderMeta.step}
            title={wizardHeaderMeta.title}
            subtitle={wizardHeaderMeta.subtitle}
            onSelectStep={handleHeaderStepSelect}
            maxReachableStep={maxReachableStep}
            compactTotal={wizardHeaderMeta.compactTotal}
          />

          <div className="flex-1 flex flex-col relative overflow-x-clip bg-[#FAF8F6]">
            <PageTransition
              key={session.screen}
              stepKey={session.screen}
              direction={navDirection}
            >
              {session.screen === "members" && (
                <MemberSelectStep
                  members={session.members}
                  onAddMember={handleAddMember}
                  onRenameMember={handleRenameMember}
                  onRemoveMember={handleRemoveMember}
                  onBack={() => navigateTo("home")}
                  onNext={() => navigateTo("bills")}
                />
              )}

              {session.screen === "bills" && (
                <BillsListStep
                  members={session.members}
                  bills={session.bills}
                  summary={multiBillSummary}
                  alertMessage={billAlert}
                  onDismissAlert={() => setBillAlert(null)}
                  onStartManualBill={handleStartManualBill}
                  onStartScanReceipt={handleStartScanReceipt}
                  scanDisabled={isScanLimitReached}
                  scanDisabledDesc={t.billsList.scanLimitDesc}
                  onEditBill={handleEditBill}
                  onDeleteBill={handleDeleteBill}
                  onBack={() => navigateTo("members")}
                  onNext={() => navigateTo("payment")}
                  onShowToast={showToast}
                />
              )}

              {session.screen === "scan-receipt" && (
                <ScanReceiptStep
                  initialImage={scannedReceiptImage}
                  isAnalyzing={isAnalyzingReceipt}
                  errorMessage={scanError}
                  onDismissError={() => setScanError(null)}
                  onBack={() => navigateTo("bills")}
                  onConfirmPhoto={handleConfirmScannedPhoto}
                  onShowToast={showToast}
                />
              )}

              {session.screen === "bill-editor" && (
                <SplitCalculatorStep
                  members={session.members}
                  draft={activeDraft}
                  isEditing={Boolean(session.editingBillId)}
                  receiptImage={scannedReceiptImage}
                  calculation={draftCalculation}
                  onUpdateDraft={handleUpdateDraft}
                  onModeChange={handleDraftModeChange}
                  onAddItem={handleDraftAddItem}
                  onUpdateItem={handleDraftUpdateItem}
                  onRemoveItem={handleDraftRemoveItem}
                  onUpdateComponents={handleDraftUpdateComponents}
                  onBack={() => {
                    setScannedReceiptImage(null);
                    navigateTo("bills", {
                      activeDraft: null,
                      editingBillId: null,
                    });
                  }}
                  onConfirmBill={handleConfirmDraftBill}
                  onShowToast={showToast}
                />
              )}

              {session.screen === "payment" && (
                <PaymentSetupStep
                  memberCount={session.members.length}
                  bills={session.bills}
                  paymentMethods={session.paymentMethods}
                  onUpdatePaymentMethods={handleUpdatePaymentMethods}
                  onBack={() => navigateTo("bills")}
                  onNext={handleConfirmPaymentAndSummary}
                  onShowToast={showToast}
                />
              )}
            </PageTransition>
          </div>
        </div>
      )}

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3200}
        onClose={() => setToastMessage(null)}
        message={toastMessage ?? ""}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      />
    </MobileShell>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider theme={splitzMuiTheme}>
      <LanguageProvider>
        <SplitzWorkflow />
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
