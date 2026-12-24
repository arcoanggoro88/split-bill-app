"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { MemberAvatar, NominalInput } from "@/shared/components";
import { BillItem, Member } from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";
import { getBillItemNetPrice } from "../../../../../utils/billItemFactory";
import {
  SHARE_TOLERANCE,
  convertItemShares,
  getItemShareTarget,
} from "../../../../../utils/itemShares";

type CustomShareMode = "percent" | "amount";

export interface ItemSharePatch {
  shareMode: CustomShareMode;
  shares: Record<string, number>;
}

interface ItemShareSheetProps {
  item: BillItem;
  members: Member[];
  onClose: () => void;
  onSave: (itemId: string, patch: ItemSharePatch) => void;
}

const SHARE_MODES: CustomShareMode[] = ["percent", "amount"];
const EXIT_DURATION_MS = 280;

function formatNumberText(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "";
  return String(Math.round(value * 100) / 100).replace(".", ",");
}

function parsePercentText(text: string): number {
  const parsed = parseFloat(text.replace(",", "."));
  if (!Number.isFinite(parsed)) return 0;
  return Math.min(100, Math.max(0, parsed));
}

/**
 * Pure-Tailwind GPU-accelerated bottom sheet sliding smoothly from the bottom
 * for splitting one ordered item by percentage ("Persentase") or exact price ("Harga").
 */
export const ItemShareSheet: React.FC<ItemShareSheetProps> = React.memo(
  ({ item, members, onClose, onSave }) => {
    const { t } = useLanguage();
    const titleId = useId();

    const [isVisible, setIsVisible] = useState(false);
    const closeTimerRef = useRef<number | null>(null);

    const net = getBillItemNetPrice(item);
    const participants = useMemo(
      () => members.filter((m) => item.assignedMemberIds.includes(m.id)),
      [members, item.assignedMemberIds],
    );
    const ids = useMemo(() => participants.map((m) => m.id), [participants]);

    const initialMode: CustomShareMode =
      item.shareMode === "amount" ? "amount" : "percent";

    const [mode, setMode] = useState<CustomShareMode>(initialMode);
    const [values, setValues] = useState<Record<string, number>>(() =>
      item.shareMode && item.shareMode !== "equal" && item.shares
        ? { ...item.shares }
        : convertItemShares(net, ids, "equal", undefined, initialMode),
    );
    const [editing, setEditing] = useState<{ id: string; text: string } | null>(
      null,
    );

    const handleRequestClose = useCallback(() => {
      if (closeTimerRef.current !== null) return;
      setIsVisible(false);
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        onClose();
      }, EXIT_DURATION_MS);
    }, [onClose]);

    useEffect(() => {
      if (typeof window === "undefined") return;

      let frameTwo = 0;
      const frameOne = window.requestAnimationFrame(() => {
        frameTwo = window.requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      return () => {
        window.cancelAnimationFrame(frameOne);
        if (frameTwo) window.cancelAnimationFrame(frameTwo);
        if (closeTimerRef.current !== null) {
          window.clearTimeout(closeTimerRef.current);
          closeTimerRef.current = null;
        }
        document.body.style.overflow = previousOverflow;
      };
    }, []);

    useEffect(() => {
      if (typeof window === "undefined") return;
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          handleRequestClose();
        }
      };
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }, [handleRequestClose]);

    const target = getItemShareTarget(mode, net);
    const sum = ids.reduce((acc, id) => acc + (values[id] ?? 0), 0);
    const diff = target - sum;
    const isValid = Math.abs(diff) <= SHARE_TOLERANCE;

    const handleSelectMode = (next: CustomShareMode) => {
      if (next === mode) return;
      setValues(convertItemShares(net, ids, mode, values, next));
      setMode(next);
      setEditing(null);
    };

    const setMemberValue = (id: string, value: number) => {
      setValues((prev) => {
        const next = { ...prev, [id]: value };
        if (ids.length === 2) {
          const other = ids.find((x) => x !== id);
          if (other) next[other] = Math.max(0, target - value);
        }
        return next;
      });
    };

    const handleEven = () => {
      const each = target / Math.max(1, ids.length);
      const next: Record<string, number> = {};
      for (const id of ids) next[id] = each;
      setValues(next);
      setEditing(null);
    };

    const handleSave = () => {
      if (!isValid) return;
      const shares: Record<string, number> = {};
      for (const id of ids) shares[id] = values[id] ?? 0;
      onSave(item.id, { shareMode: mode, shares });
    };

    const modeLabel: Record<CustomShareMode, string> = {
      percent: t.splitCalculator.shareModePercent,
      amount: t.splitCalculator.shareModeAmount,
    };

    const statusText = isValid
      ? t.splitCalculator.shareStatusOk
      : mode === "percent"
        ? diff > 0
          ? t.splitCalculator.shareShortPercent(formatNumberText(diff))
          : t.splitCalculator.shareOverPercent(formatNumberText(-diff))
        : diff > 0
          ? t.splitCalculator.shareShortAmount(formatRupiah(diff))
          : t.splitCalculator.shareOverAmount(formatRupiah(-diff));

    const secondaryText = (id: string): string => {
      const value = values[id] ?? 0;
      if (mode === "percent") return formatRupiah((net * value) / 100);
      const pct = net > 0 ? (value / net) * 100 : 0;
      return `${formatNumberText(pct) || "0"}%`;
    };

    if (typeof document === "undefined") {
      return null;
    }

    return createPortal(
      <div className="fixed inset-0 z-50 flex items-end justify-center">
        <div
          aria-hidden="true"
          onClick={handleRequestClose}
          className={`fixed inset-0 bg-zinc-950/45 transition-opacity duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
            isVisible ? "opacity-100" : "opacity-0"
          }`}
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={`relative z-10 w-full max-w-[450px] max-h-[88dvh] rounded-t-[20px] bg-[#FAF8F6] border border-b-0 border-zinc-200 shadow-[0_-12px_36px_rgba(24,24,27,0.16)] flex flex-col overflow-hidden transform-gpu will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
            isVisible ? "translate-y-0" : "translate-y-full"
          }`}
        >
          <header className="shrink-0 bg-white border-b border-zinc-200/90 px-4 pb-3">
            <div
              aria-hidden="true"
              className="w-9 h-1 rounded-full bg-zinc-200 mx-auto mt-2.5 mb-2"
            />
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="text-base font-bold tracking-tight text-zinc-900"
                >
                  {t.splitCalculator.shareSheetTitle}
                </h2>
                <p className="text-xs text-zinc-600 truncate mt-0.5 tabular-nums">
                  {item.name.trim()} - {formatRupiah(net)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRequestClose}
                aria-label={t.common.close}
                className="size-11 -mr-2 -mt-2 rounded-full text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="size-5" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3">
            <div
              role="radiogroup"
              aria-label={t.splitCalculator.shareModeAria}
              className="relative bg-zinc-200/65 p-[3px] rounded-full grid grid-cols-2"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] rounded-full bg-white shadow-[0_1px_2px_rgba(24,24,27,0.08)] pointer-events-none transition-transform duration-200 ease-out ${
                  mode === "percent" ? "translate-x-0" : "translate-x-full"
                }`}
              />
              {SHARE_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  onClick={() => handleSelectMode(m)}
                  className={`relative z-10 min-h-[36px] rounded-full text-xs font-semibold transition-colors duration-150 ${
                    mode === m
                      ? "text-zinc-900"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {modeLabel[m]}
                </button>
              ))}
            </div>

            <ul className="bg-white rounded-2xl border border-zinc-200/90 divide-y divide-zinc-100 overflow-hidden">
              {participants.map((member) => {
                const inputId = `share-${item.id}-${member.id}`;
                const label = t.splitCalculator.shareMemberInputLabel(
                  member.name,
                );
                const value = values[member.id] ?? 0;
                return (
                  <li
                    key={member.id}
                    className="px-3 py-2.5 flex items-center gap-3"
                  >
                    <MemberAvatar name={member.name} size="md" tone="orange" />
                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor={inputId}
                        className="block text-sm font-semibold text-zinc-900 truncate"
                      >
                        {member.name}
                      </label>
                      <p className="text-xs text-zinc-600 tabular-nums">
                        {secondaryText(member.id)}
                      </p>
                    </div>

                    {mode === "percent" && (
                      <div className="flex items-center bg-zinc-100 rounded-xl h-10 px-3 gap-1.5 w-[116px] focus-within:ring-2 focus-within:ring-orange-500/40 focus-within:bg-white transition-colors">
                        <input
                          id={inputId}
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          aria-label={label}
                          value={
                            editing?.id === member.id
                              ? editing.text
                              : formatNumberText(value)
                          }
                          onFocus={(e) => {
                            setEditing({
                              id: member.id,
                              text: formatNumberText(value),
                            });
                            e.target.select();
                          }}
                          onBlur={() => setEditing(null)}
                          onChange={(e) => {
                            const text = e.target.value;
                            setEditing({ id: member.id, text });
                            setMemberValue(member.id, parsePercentText(text));
                          }}
                          className="w-full min-w-0 bg-transparent text-sm font-medium text-zinc-900 text-right focus:outline-none tabular-nums"
                        />
                        <span
                          aria-hidden="true"
                          className="text-sm font-medium text-zinc-500"
                        >
                          %
                        </span>
                      </div>
                    )}

                    {mode === "amount" && (
                      <div className="w-[140px]">
                        <NominalInput
                          id={inputId}
                          value={value}
                          onChange={(next) => setMemberValue(member.id, next)}
                          ariaLabel={label}
                          compact
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center justify-between gap-2">
              <p
                role="status"
                className={`text-xs font-semibold flex items-center gap-1.5 ${
                  isValid ? "text-green-700" : "text-amber-800"
                }`}
              >
                {isValid ? (
                  <CheckCircle2
                    className="size-4 shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                ) : (
                  <AlertCircle
                    className="size-4 shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                )}
                <span>{statusText}</span>
              </p>
              <button
                type="button"
                onClick={handleEven}
                className="min-h-[44px] px-2.5 -mr-1 rounded-lg text-xs font-semibold text-orange-700 hover:bg-orange-50 transition-colors shrink-0"
              >
                {t.splitCalculator.shareEvenButton}
              </button>
            </div>
          </div>

          <footer className="shrink-0 bg-white border-t border-zinc-200/90 px-4 py-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={!isValid}
              className="anim-press w-full min-h-[44px] rounded-full bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold disabled:bg-zinc-200 disabled:text-zinc-600 disabled:cursor-not-allowed"
            >
              {t.splitCalculator.shareSaveButton}
            </button>
          </footer>
        </div>
      </div>,
      document.body,
    );
  },
);

ItemShareSheet.displayName = "ItemShareSheet";

