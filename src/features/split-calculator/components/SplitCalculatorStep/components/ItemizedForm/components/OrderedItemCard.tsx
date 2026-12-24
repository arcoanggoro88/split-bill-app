"use client";

import React, { useMemo } from "react";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import { AlertCircle, Plus, Tag, Trash2 } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { NominalInput } from "@/shared/components";
import { BillItem, BillSubItem } from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";
import {
  DELETE_ITEM_ICON_SX,
  ITEM_NAME_MAX_LENGTH,
  ITEM_NUMBER_CHIP_SX,
} from "../../../../../constants/splitConfig";
import {
  createEmptySubItem,
  getBillItemGrossPrice,
  getBillItemNetPrice,
} from "../../../../../utils/billItemFactory";

interface OrderedItemCardProps {
  index: number;
  item: BillItem;
  validMemberIdSet: Set<string>;
  showValidation: boolean;
  onUpdateItem: (id: string, patch: Partial<BillItem>) => void;
  onRemoveItem: (id: string) => void;
}

const SUBITEM_DELETE_ICON_SX = {
  ...DELETE_ITEM_ICON_SX,
  minWidth: 40,
  minHeight: 40,
} as const;

/**
 * Editable ordered-item card for entering menu name, price, discount, and optional sub-items.
 * Per-person assignment lives in the dedicated next step.
 */
export const OrderedItemCard: React.FC<OrderedItemCardProps> = React.memo(
  ({
    index,
    item,
    validMemberIdSet,
    showValidation,
    onUpdateItem,
    onRemoveItem,
  }) => {
    const { t } = useLanguage();

    const subItems = Array.isArray(item.subItems) ? item.subItems : [];
    const grossPrice = getBillItemGrossPrice(item);
    const netPrice = getBillItemNetPrice(item);
    const assignedCount = useMemo(
      () =>
        item.assignedMemberIds.filter((id) => validMemberIdSet.has(id)).length,
      [item.assignedMemberIds, validMemberIdSet],
    );

    const nameError = showValidation && !item.name.trim();
    const priceError = showValidation && item.price <= 0;
    const hasSubItemError =
      showValidation && subItems.some((sub) => !sub.name.trim());

    const handleAddSubItem = () => {
      onUpdateItem(item.id, {
        subItems: [...subItems, createEmptySubItem()],
      });
    };

    const handleUpdateSubItem = (
      subId: string,
      patch: Partial<BillSubItem>,
    ) => {
      onUpdateItem(item.id, {
        subItems: subItems.map((sub) =>
          sub.id === subId ? { ...sub, ...patch } : sub,
        ),
      });
    };

    const handleRemoveSubItem = (subId: string) => {
      onUpdateItem(item.id, {
        subItems: subItems.filter((sub) => sub.id !== subId),
      });
    };

    return (
      <article
        className={`anim-enter-item p-4 space-y-3 ${
          nameError || priceError || hasSubItemError ? "bg-red-50/40" : "bg-white"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <Chip
              label={t.splitCalculator.itemNumberLabel(index + 1)}
              size="small"
              sx={ITEM_NUMBER_CHIP_SX}
            />
            {assignedCount > 0 && (
              <span className="bg-zinc-100 text-zinc-700 text-[11px] font-semibold px-2 py-0.5 rounded-lg tabular-nums">
                {t.splitCalculator.itemAssignedPeopleBadge(assignedCount)}
              </span>
            )}
            {grossPrice > 0 && (item.discount > 0 || subItems.length > 0) && (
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
            <Trash2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </IconButton>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-0.5">
            <label
              htmlFor={`item-name-${item.id}`}
              className="text-xs font-medium text-zinc-600"
            >
              {t.splitCalculator.itemNamePlaceholder}
            </label>
            <span
              aria-hidden="true"
              className="text-red-600 font-semibold text-xs"
            >
              *
            </span>
          </div>
          <TextField
            id={`item-name-${item.id}`}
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
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <div className="flex items-center gap-0.5">
              <label
                htmlFor={`item-price-${item.id}`}
                className="text-xs font-medium text-zinc-600"
              >
                {t.splitCalculator.itemPriceLabel}
              </label>
              <span
                aria-hidden="true"
                className="text-red-600 font-semibold text-xs"
              >
                *
              </span>
            </div>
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
              <Tag
                className="size-3 text-orange-700"
                strokeWidth={2}
                aria-hidden="true"
              />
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

        {/* Sub-items / Add-ons */}
        <div className="pt-2.5 border-t border-zinc-100 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-700">
              {t.splitCalculator.subItemsTitle}
            </span>
            <button
              type="button"
              onClick={handleAddSubItem}
              className="relative min-h-[36px] px-2.5 rounded-lg bg-orange-50/80 hover:bg-orange-50 text-orange-700 text-xs font-semibold inline-flex items-center gap-1 transition-colors before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0"
            >
              <Plus className="size-3.5 shrink-0" strokeWidth={2.25} aria-hidden="true" />
              <span>{t.splitCalculator.addSubItemButton}</span>
            </button>
          </div>

          {subItems.length > 0 && (
            <div className="pl-3 border-l-2 border-orange-200 space-y-2">
              {subItems.map((sub, subIdx) => {
                const subNameError = showValidation && !sub.name.trim();
                const subDisplayLabel =
                  sub.name.trim() ||
                  t.splitCalculator.subItemNumberLabel(subIdx + 1);
                return (
                  <div
                    key={sub.id}
                    className="grid grid-cols-[minmax(0,1fr)_110px_40px] gap-2 items-end"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-0.5">
                        <label
                          htmlFor={`sub-name-${sub.id}`}
                          className="block text-[11px] font-medium text-zinc-600 truncate"
                        >
                          {t.splitCalculator.subItemNameLabel}
                        </label>
                        <span
                          aria-hidden="true"
                          className="text-red-600 font-semibold text-[11px] shrink-0"
                        >
                          *
                        </span>
                      </div>
                      <TextField
                        id={`sub-name-${sub.id}`}
                        fullWidth
                        size="small"
                        value={sub.name}
                        onChange={(e) =>
                          handleUpdateSubItem(sub.id, { name: e.target.value })
                        }
                        placeholder={t.splitCalculator.subItemNamePlaceholder}
                        error={subNameError}
                        slotProps={{
                          htmlInput: {
                            maxLength: ITEM_NAME_MAX_LENGTH,
                            "aria-label": `${t.splitCalculator.subItemNameLabel} ${subIdx + 1}`,
                          },
                        }}
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor={`sub-price-${sub.id}`}
                        className="block text-[11px] font-medium text-zinc-600 truncate"
                      >
                        {t.splitCalculator.subItemPriceLabel}
                      </label>
                      <NominalInput
                        id={`sub-price-${sub.id}`}
                        value={sub.price}
                        onChange={(price) =>
                          handleUpdateSubItem(sub.id, { price })
                        }
                        ariaLabel={`${t.splitCalculator.subItemPriceLabel} ${subIdx + 1}`}
                        compact
                      />
                    </div>

                    <IconButton
                      onClick={() => handleRemoveSubItem(sub.id)}
                      aria-label={t.splitCalculator.removeSubItemAria(
                        subDisplayLabel,
                      )}
                      sx={SUBITEM_DELETE_ICON_SX}
                    >
                      <Trash2
                        className="size-4"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </IconButton>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {item.discount > grossPrice && grossPrice > 0 && (
          <p className="text-xs text-amber-800 flex items-center gap-1.5 font-medium">
            <AlertCircle
              className="size-3.5 shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>{t.splitCalculator.discountExceedsPrice}</span>
          </p>
        )}
      </article>
    );
  },
);

OrderedItemCard.displayName = "OrderedItemCard";
