"use client";

import React from "react";
import IconButton from "@mui/material/IconButton";
import { Pencil, Trash2 } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { BillEntry, SplitCalculationResult } from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";
import {
  BILL_DELETE_ICON_SX,
  BILL_EDIT_ICON_SX,
} from "../../../constants/billsConfig";

interface BillEntryCardProps {
  index: number;
  bill: BillEntry;
  calculation: SplitCalculationResult;
  onEdit: (billId: string) => void;
  onDelete: (billId: string) => void;
}

/**
 * Created bill summary card molecule inside BillsListStep.
 */
export const BillEntryCard: React.FC<BillEntryCardProps> = React.memo(
  ({ index, bill, calculation, onEdit, onDelete }) => {
    const { t } = useLanguage();

    const itemCountLabel =
      bill.splitMode === "itemized"
        ? `${bill.items.length} ${
            bill.items.length === 1 ? t.common.item : t.common.items
          }`
        : t.splitCalculator.modeEqual;

    return (
      <article className="anim-enter-item bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 text-[10px] font-bold uppercase tracking-wide">
                {t.billsList.billBadge(index + 1)}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[10px] font-semibold">
                {bill.splitMode === "equal"
                  ? t.summary.modeEqualLabel
                  : t.summary.modeItemizedLabel}
              </span>
            </div>
            <h2 className="text-[15px] font-semibold text-zinc-900 truncate">
              {bill.billName.trim()}
            </h2>
          </div>

          <div className="flex items-center gap-0.5 shrink-0 -mr-1">
            <IconButton
              onClick={() => onEdit(bill.id)}
              aria-label={t.billsList.editBillAria(bill.billName)}
              sx={BILL_EDIT_ICON_SX}
            >
              <Pencil className="size-4" strokeWidth={1.75} />
            </IconButton>
            <IconButton
              onClick={() => onDelete(bill.id)}
              aria-label={t.billsList.deleteBillAria(bill.billName)}
              sx={BILL_DELETE_ICON_SX}
            >
              <Trash2 className="size-4" strokeWidth={1.75} />
            </IconButton>
          </div>
        </div>

        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-xs">
          <span className="text-zinc-500">{itemCountLabel}</span>
          <span className="text-sm font-bold text-zinc-900 tabular-nums">
            {formatRupiah(calculation.grandTotal)}
          </span>
        </div>
      </article>
    );
  },
);

BillEntryCard.displayName = "BillEntryCard";
