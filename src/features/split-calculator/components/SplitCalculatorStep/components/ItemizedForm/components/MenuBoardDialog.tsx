"use client";

import React, { useId, useMemo } from "react";
import Dialog from "@mui/material/Dialog";
import { Check, Receipt, X } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { DashedAddButton, EmptyStateCard } from "@/shared/components";
import { BillItem } from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";
import { getBillItemNetPrice } from "../../../../../utils/billItemFactory";
import { OrderedItemCard } from "./OrderedItemCard";

interface MenuBoardDialogProps {
  open: boolean;
  billName: string;
  items: BillItem[];
  validMemberIdSet: Set<string>;
  showValidation: boolean;
  onClose: () => void;
  onAddItem: () => void;
  onUpdateItem: (id: string, patch: Partial<BillItem>) => void;
  onRemoveItem: (id: string) => void;
}

const MENU_BOARD_PAPER_SX = {
  borderRadius: "24px",
  width: "calc(100% - 24px)",
  maxWidth: 420,
  maxHeight: "86dvh",
  margin: "12px",
  backgroundColor: "#FAF8F6",
  border: "1px solid #E4E4E7",
  boxShadow: "0 20px 48px rgba(24, 24, 27, 0.16)",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
} as const;

const OrderListIllustration: React.FC = () => (
  <svg
    width="44"
    height="44"
    viewBox="0 0 44 44"
    fill="none"
    aria-hidden="true"
    className="shrink-0"
  >
    <rect
      x="1"
      y="1"
      width="42"
      height="42"
      rx="12"
      fill="#FFF3EB"
      stroke="#FDBA74"
      strokeWidth="1.25"
    />
    <rect
      x="12"
      y="11"
      width="20"
      height="24"
      rx="3"
      fill="#FFFFFF"
      stroke="#C53C00"
      strokeWidth="1.5"
    />
    <rect
      x="17"
      y="8.5"
      width="10"
      height="4.5"
      rx="2"
      fill="#EA580C"
    />
    <circle cx="16.5" cy="18" r="1.25" fill="#C53C00" />
    <line
      x1="20"
      y1="18"
      x2="28"
      y2="18"
      stroke="#EA580C"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="16.5" cy="23.5" r="1.25" fill="#C53C00" />
    <line
      x1="20"
      y1="23.5"
      x2="28"
      y2="23.5"
      stroke="#D4D4D8"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="16.5" cy="29" r="1.25" fill="#C53C00" />
    <line
      x1="20"
      y1="29"
      x2="26"
      y2="29"
      stroke="#D4D4D8"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Editable order-list modal opened from the floating Daftar Pesanan pill.
 * Keeps item entry, pricing, and discounts cleanly tucked inside an illustrated sheet.
 */
export const MenuBoardDialog: React.FC<MenuBoardDialogProps> = React.memo(
  ({
    open,
    billName,
    items,
    validMemberIdSet,
    showValidation,
    onClose,
    onAddItem,
    onUpdateItem,
    onRemoveItem,
  }) => {
    const { t } = useLanguage();
    const titleId = useId();

    const enteredItemsSubtotal = useMemo(
      () => items.reduce((sum, item) => sum + getBillItemNetPrice(item), 0),
      [items],
    );

    return (
      <Dialog
        open={open}
        onClose={onClose}
        aria-labelledby={titleId}
        slotProps={{
          paper: {
            sx: MENU_BOARD_PAPER_SX,
          },
        }}
      >
        <header className="shrink-0 bg-[#FFF9F2] border-b border-dashed border-orange-300/90 px-4 pt-4 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <OrderListIllustration />
              <div className="min-w-0 flex-1">
                <h2
                  id={titleId}
                  className="text-lg font-bold tracking-tight text-zinc-900 truncate"
                >
                  {t.splitCalculator.menuBoardTitle}
                </h2>
                <p className="text-xs text-zinc-600 truncate mt-0.5">
                  {billName.trim() || t.splitCalculator.menuBoardSubtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.close}
              className="size-11 -mr-1.5 -mt-1 rounded-full text-zinc-600 hover:bg-orange-100/60 hover:text-zinc-900 flex items-center justify-center shrink-0 transition-colors"
            >
              <X className="size-5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 pt-2.5 border-t border-dashed border-orange-200/90 flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-zinc-600 tabular-nums">
              {t.splitCalculator.menuBoardCount(items.length)}
            </span>
            <span className="font-bold text-orange-700 tabular-nums">
              {formatRupiah(enteredItemsSubtotal)}
            </span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3">
          {items.length === 0 ? (
            <EmptyStateCard
              icon={
                <Receipt
                  className="size-5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              }
              title={t.splitCalculator.emptyItemsTitle}
              description={t.splitCalculator.emptyItemsDesc}
            />
          ) : (
            <div className="bg-white rounded-2xl border border-zinc-200/90 divide-y divide-dashed divide-zinc-200/90 overflow-hidden">
              {items.map((item, idx) => (
                <OrderedItemCard
                  key={item.id}
                  index={idx}
                  item={item}
                  validMemberIdSet={validMemberIdSet}
                  showValidation={showValidation}
                  onUpdateItem={onUpdateItem}
                  onRemoveItem={onRemoveItem}
                />
              ))}
            </div>
          )}

          <DashedAddButton
            label={t.splitCalculator.addItemButton}
            onClick={onAddItem}
          />
        </div>

        <footer className="shrink-0 bg-white border-t border-zinc-200/90 px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 block leading-none">
              {t.splitCalculator.menuBoardSubtotalLabel}
            </span>
            <span className="text-base font-bold text-zinc-900 tabular-nums mt-0.5 block">
              {formatRupiah(enteredItemsSubtotal)}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="anim-press min-h-[44px] px-6 rounded-full bg-orange-700 hover:bg-orange-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
          >
            <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />
            <span>{t.splitCalculator.menuBoardDone}</span>
          </button>
        </footer>
      </Dialog>
    );
  },
);

MenuBoardDialog.displayName = "MenuBoardDialog";
