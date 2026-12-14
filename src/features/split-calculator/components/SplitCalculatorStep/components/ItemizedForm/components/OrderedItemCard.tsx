"use client";

import React, { useCallback, useMemo } from "react";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import { AlertCircle, Tag, Trash2 } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { MemberChipSelector, NominalInput } from "@/shared/components";
import { BillItem, Member } from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";
import {
  DELETE_ITEM_ICON_SX,
  ITEM_NAME_MAX_LENGTH,
  ITEM_NUMBER_CHIP_SX,
} from "../../../../../constants/splitConfig";
import {
  toggleAllMemberIds,
  toggleMemberId,
} from "../../../../../utils/memberSelection";

interface OrderedItemCardProps {
  index: number;
  item: BillItem;
  members: Member[];
  validMemberIdSet: Set<string>;
  showValidation: boolean;
  onUpdateItem: (id: string, patch: Partial<BillItem>) => void;
  onRemoveItem: (id: string) => void;
}

/**
 * Editable ordered-item card organism with O(1) member validation and shared MemberChipSelector.
 */
export const OrderedItemCard: React.FC<OrderedItemCardProps> = React.memo(
  ({
    index,
    item,
    members,
    validMemberIdSet,
    showValidation,
    onUpdateItem,
    onRemoveItem,
  }) => {
    const { t } = useLanguage();

    const netPrice = Math.max(0, item.price - item.discount);
    const assignedCount = useMemo(
      () =>
        item.assignedMemberIds.filter((id) => validMemberIdSet.has(id)).length,
      [item.assignedMemberIds, validMemberIdSet],
    );

    const allSelected =
      members.length > 0 &&
      members.every((m) => item.assignedMemberIds.includes(m.id));
    const perPersonShare = assignedCount > 0 ? netPrice / assignedCount : 0;

    const nameError = showValidation && !item.name.trim();
    const priceError = showValidation && item.price <= 0;
    const assignError = showValidation && assignedCount === 0;

    const handleToggleMember = useCallback(
      (memberId: string) => {
        onUpdateItem(item.id, {
          assignedMemberIds: toggleMemberId(item.assignedMemberIds, memberId),
        });
      },
      [item.assignedMemberIds, item.id, onUpdateItem],
    );

    const handleToggleAll = useCallback(() => {
      onUpdateItem(item.id, {
        assignedMemberIds: toggleAllMemberIds(item.assignedMemberIds, members),
      });
    }, [item.assignedMemberIds, item.id, members, onUpdateItem]);

    return (
      <article
        className={`anim-enter-item bg-white rounded-2xl p-5 border shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3.5 ${
          nameError || priceError || assignError
            ? "border-red-300"
            : "border-zinc-200/80"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Chip
              label={t.splitCalculator.itemNumberLabel(index + 1)}
              size="small"
              sx={ITEM_NUMBER_CHIP_SX}
            />
            {item.price > 0 && item.discount > 0 && (
              <span className="text-xs font-semibold text-zinc-600 tabular-nums truncate">
                {t.splitCalculator.netPriceLabel}: {formatRupiah(netPrice)}
              </span>
            )}
          </div>
          <IconButton
            onClick={() => onRemoveItem(item.id)}
            aria-label={`${t.common.delete} ${
              item.name || t.splitCalculator.itemNumberLabel(index + 1)
            }`}
            sx={DELETE_ITEM_ICON_SX}
          >
            <Trash2 className="size-4" strokeWidth={1.75} />
          </IconButton>
        </div>

        <TextField
          fullWidth
          size="small"
          value={item.name}
          onChange={(e) => onUpdateItem(item.id, { name: e.target.value })}
          placeholder={t.splitCalculator.itemNamePlaceholder}
          error={nameError}
          slotProps={{
            htmlInput: {
              maxLength: ITEM_NAME_MAX_LENGTH,
              "aria-label": t.splitCalculator.itemNamePlaceholder,
            },
          }}
        />

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label
              htmlFor={`item-price-${item.id}`}
              className="text-xs font-medium text-zinc-600 block"
            >
              {t.splitCalculator.itemPriceLabel}
            </label>
            <NominalInput
              id={`item-price-${item.id}`}
              value={item.price}
              onChange={(price) => onUpdateItem(item.id, { price })}
              ariaLabel={t.splitCalculator.itemPriceLabel}
              hasError={priceError}
              compact
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor={`item-discount-${item.id}`}
              className="text-xs font-medium text-zinc-600 flex items-center gap-1"
            >
              <Tag className="size-3 text-orange-500" strokeWidth={2} />
              <span>{t.splitCalculator.itemDiscountLabel}</span>
            </label>
            <NominalInput
              id={`item-discount-${item.id}`}
              value={item.discount}
              onChange={(discount) => onUpdateItem(item.id, { discount })}
              ariaLabel={t.splitCalculator.itemDiscountLabel}
              compact
            />
          </div>
        </div>

        {item.discount > item.price && item.price > 0 && (
          <p className="text-xs text-amber-600 flex items-center gap-1.5 font-medium">
            <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
            <span>{t.splitCalculator.discountExceedsPrice}</span>
          </p>
        )}

        <div className="pt-2.5 border-t border-zinc-100 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-700">
              {t.splitCalculator.assignMembersLabel}
            </span>
            {assignedCount > 0 && netPrice > 0 && (
              <span className="text-xs font-semibold text-orange-600 tabular-nums">
                {t.splitCalculator.sharedPerPerson(formatRupiah(perPersonShare))}
              </span>
            )}
          </div>

          <MemberChipSelector
            members={members}
            selectedMemberIds={item.assignedMemberIds}
            onToggleMember={handleToggleMember}
            variant="solid"
            showSelectAllChip
            allSelected={allSelected}
            selectAllLabel={t.splitCalculator.selectAll}
            onToggleAll={handleToggleAll}
          />

          {assignError && (
            <p
              role="alert"
              className="text-xs text-red-600 flex items-center gap-1.5 font-medium"
            >
              <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
              <span>{t.splitCalculator.unassignedWarning}</span>
            </p>
          )}
        </div>
      </article>
    );
  },
);

OrderedItemCard.displayName = "OrderedItemCard";
