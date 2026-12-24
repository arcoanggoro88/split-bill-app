"use client";

import React, { useMemo, useState } from "react";
import {
  BillItem,
  Member,
  ReceiptComponents,
  SplitCalculationResult,
} from "@/shared/types/bill.types";
import { ItemizedSlide } from "../../../../types/split.types";
import {
  ExtraComponentsAccordion,
  FloatingMenuTrigger,
  ItemizedLivePreviewAccordion,
  MemberMenuAssignmentView,
  MenuBoardDialog,
} from "./components";
import { ItemShareSheet } from "./components/ItemShareSheet";

interface ItemizedFormProps {
  billName: string;
  members: Member[];
  items: BillItem[];
  components: ReceiptComponents;
  calculation: SplitCalculationResult;
  showItemValidation: boolean;
  isMenuBoardOpen: boolean;
  activeSlide: ItemizedSlide;
  slideDirection: 1 | -1;
  onOpenMenuBoard: () => void;
  onCloseMenuBoard: () => void;
  onAddItem: () => void;
  onUpdateItem: (id: string, patch: Partial<BillItem>) => void;
  onRemoveItem: (id: string) => void;
  onToggleItemForMember: (itemId: string, memberId: string) => void;
  onSetItemsForMember: (
    memberId: string,
    itemIds: string[],
    selected: boolean,
  ) => void;
  onUpdateComponents: (
    updater: (prev: ReceiptComponents) => ReceiptComponents,
  ) => void;
}

/**
 * Custom split ("Custom") form composed of Slide 1 (Assign Menu by Person
 * with per-member search) and Slide 2 (Extra Components & Live Preview).
 * Menu creation/editing lives inside the floating Daftar Pesanan trigger and dialog.
 */
export const ItemizedForm: React.FC<ItemizedFormProps> = React.memo(
  ({
    billName,
    members,
    items,
    components,
    calculation,
    showItemValidation,
    isMenuBoardOpen,
    activeSlide,
    slideDirection,
    onOpenMenuBoard,
    onCloseMenuBoard,
    onAddItem,
    onUpdateItem,
    onRemoveItem,
    onToggleItemForMember,
    onSetItemsForMember,
    onUpdateComponents,
  }) => {
    const validMemberIdSet = useMemo(
      () => new Set(members.map((m) => m.id)),
      [members],
    );

    const [shareItemId, setShareItemId] = useState<string | null>(null);
    const shareItem = useMemo(
      () => items.find((item) => item.id === shareItemId) ?? null,
      [items, shareItemId],
    );

    const hasIncompleteMenuItems = useMemo(
      () =>
        showItemValidation &&
        (items.length === 0 ||
          items.some(
            (item) =>
              !item.name.trim() ||
              item.price <= 0 ||
              (Array.isArray(item.subItems) &&
                item.subItems.some((sub) => !sub.name.trim())),
          )),
      [items, showItemValidation],
    );

    return (
      <>
        <div className="overflow-x-clip">
          <div
            key={activeSlide}
            className={
              slideDirection >= 0 ? "anim-page-forward" : "anim-page-backward"
            }
          >
            {activeSlide === "split" ? (
              <MemberMenuAssignmentView
                members={members}
                items={items}
                validMemberIdSet={validMemberIdSet}
                calculation={calculation}
                onToggleItemForMember={onToggleItemForMember}
                onSetItemsForMember={onSetItemsForMember}
                onOpenMenuBoard={onOpenMenuBoard}
                onOpenShareSheet={setShareItemId}
              />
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

        <FloatingMenuTrigger
          itemCount={items.length}
          hasValidationError={hasIncompleteMenuItems}
          isOpen={isMenuBoardOpen}
          onClick={onOpenMenuBoard}
        />

        <MenuBoardDialog
          open={isMenuBoardOpen}
          billName={billName}
          items={items}
          validMemberIdSet={validMemberIdSet}
          showValidation={showItemValidation}
          onClose={onCloseMenuBoard}
          onAddItem={onAddItem}
          onUpdateItem={onUpdateItem}
          onRemoveItem={onRemoveItem}
        />

        {shareItem && (
          <ItemShareSheet
            item={shareItem}
            members={members}
            onClose={() => setShareItemId(null)}
            onSave={(itemId, patch) => {
              onUpdateItem(itemId, patch);
              setShareItemId(null);
            }}
          />
        )}
      </>
    );
  },
);

ItemizedForm.displayName = "ItemizedForm";
