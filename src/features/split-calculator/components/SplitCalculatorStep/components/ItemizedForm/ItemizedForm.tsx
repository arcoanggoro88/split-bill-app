"use client";

import React, { useMemo } from "react";
import { Receipt } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { DashedAddButton, EmptyStateCard } from "@/shared/components";
import {
  BillItem,
  Member,
  ReceiptComponents,
  SplitCalculationResult,
} from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";
import { ItemizedSlide } from "../../../../types/split.types";
import {
  ExtraComponentsAccordion,
  ItemizedLivePreviewAccordion,
  OrderedItemCard,
} from "./components";

interface ItemizedFormProps {
  members: Member[];
  items: BillItem[];
  components: ReceiptComponents;
  calculation: SplitCalculationResult;
  showValidation: boolean;
  activeSlide: ItemizedSlide;
  slideDirection: 1 | -1;
  onAddItem: () => void;
  onUpdateItem: (id: string, patch: Partial<BillItem>) => void;
  onRemoveItem: (id: string) => void;
  onUpdateComponents: (
    updater: (prev: ReceiptComponents) => ReceiptComponents,
  ) => void;
}

/**
 * Custom split ("Khusus") form composed of Slide 1 (Ordered Items) and Slide 2
 * (Extra Components & Live Per-Member Preview).
 */
export const ItemizedForm: React.FC<ItemizedFormProps> = React.memo(
  ({
    members,
    items,
    components,
    calculation,
    showValidation,
    activeSlide,
    slideDirection,
    onAddItem,
    onUpdateItem,
    onRemoveItem,
    onUpdateComponents,
  }) => {
    const { t } = useLanguage();
    const validMemberIdSet = useMemo(
      () => new Set(members.map((m) => m.id)),
      [members],
    );

    return (
      <div className="overflow-x-clip">
        <div
          key={activeSlide}
          className={
            slideDirection >= 0 ? "anim-page-forward" : "anim-page-backward"
          }
        >
          {activeSlide === "items" ? (
            <section className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-lg font-bold tracking-tight text-zinc-900">
                  {t.splitCalculator.orderedItemsTitle}
                </h2>
                <div className="text-right">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500 block">
                    {t.splitCalculator.itemsSubtotalLabel}
                  </span>
                  <span className="text-sm font-bold text-zinc-900 tabular-nums">
                    {formatRupiah(calculation.itemsSubtotal)}
                  </span>
                </div>
              </div>

              {items.length === 0 ? (
                <EmptyStateCard
                  icon={<Receipt className="size-5" strokeWidth={1.75} />}
                  title={t.splitCalculator.emptyItemsTitle}
                  description={t.splitCalculator.emptyItemsDesc}
                />
              ) : (
                <div className="space-y-3">
                  {items.map((item, idx) => (
                    <OrderedItemCard
                      key={item.id}
                      index={idx}
                      item={item}
                      members={members}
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
            </section>
          ) : (
            <div className="space-y-4">
              <ExtraComponentsAccordion
                components={components}
                onUpdateComponents={onUpdateComponents}
              />
              <ItemizedLivePreviewAccordion calculation={calculation} />
            </div>
          )}
        </div>
      </div>
    );
  },
);

ItemizedForm.displayName = "ItemizedForm";
