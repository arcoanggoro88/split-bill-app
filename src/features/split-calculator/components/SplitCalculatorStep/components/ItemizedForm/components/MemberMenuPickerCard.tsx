"use client";

import React, { useMemo, useState } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { MemberAvatar } from "@/shared/components";
import { BillItem, Member } from "@/shared/types/bill.types";
import { formatRupiah } from "@/shared/utils/formatCurrency";
import { ACCORDION_DETAILS_BG_SX } from "../../../../../constants/splitConfig";
import { getBillItemNetPrice } from "../../../../../utils/billItemFactory";
import {
  isCustomShareMode,
  resolveItemShareAmounts,
} from "../../../../../utils/itemShares";

interface MemberMenuPickerCardProps {
  member: Member;
  memberNameById: Map<string, string>;
  items: BillItem[];
  validMemberIdSet: Set<string>;
  memberItemSubtotal: number;
  expanded: boolean;
  onToggleExpanded: (memberId: string) => void;
  onToggleItemForMember: (itemId: string, memberId: string) => void;
  onSetItemsForMember: (
    memberId: string,
    itemIds: string[],
    selected: boolean,
  ) => void;
  onOpenShareSheet?: (itemId: string) => void;
}

/**
 * Expandable per-person menu selector card with an isolated real-time search bar
 * and inset-grouped menu checklist.
 */
export const MemberMenuPickerCard: React.FC<MemberMenuPickerCardProps> =
  React.memo(
    ({
      member,
      memberNameById,
      items,
      validMemberIdSet,
      memberItemSubtotal,
      expanded,
      onToggleExpanded,
      onToggleItemForMember,
      onSetItemsForMember,
      onOpenShareSheet,
    }) => {
      const { t } = useLanguage();
      const [searchQuery, setSearchQuery] = useState("");

      const selectedItemIdSet = useMemo(() => {
        const set = new Set<string>();
        for (const item of items) {
          if (item.assignedMemberIds.includes(member.id)) {
            set.add(item.id);
          }
        }
        return set;
      }, [items, member.id]);

      const selectedCount = selectedItemIdSet.size;
      const allSelected = items.length > 0 && selectedCount === items.length;
      const normalizedQuery = searchQuery.trim().toLowerCase();

      const filteredEntries = useMemo(() => {
        return items
          .map((item, originalIndex) => ({ item, originalIndex }))
          .filter(({ item, originalIndex }) => {
            if (!normalizedQuery) return true;
            const displayName = (
              item.name.trim() ||
              t.splitCalculator.itemNumberLabel(originalIndex + 1)
            ).toLowerCase();
            if (displayName.includes(normalizedQuery)) return true;
            return (item.subItems ?? []).some((sub) =>
              sub.name.trim().toLowerCase().includes(normalizedQuery),
            );
          });
      }, [items, normalizedQuery, t]);

      const searchInputId = `member-menu-search-${member.id}`;
      const panelId = `member-menu-panel-${member.id}`;
      const headerId = `member-menu-header-${member.id}`;

      return (
        <Accordion
          expanded={expanded}
          onChange={() => onToggleExpanded(member.id)}
        >
          <AccordionSummary
            expandIcon={
              <ChevronDown
                className="size-4 text-zinc-600"
                strokeWidth={2}
                aria-hidden="true"
              />
            }
            aria-controls={panelId}
            id={headerId}
          >
            <div className="flex items-center justify-between gap-2.5 w-full pr-1.5 min-w-0">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <MemberAvatar
                  name={member.name}
                  size="md"
                  tone={selectedCount > 0 ? "orange" : "neutral"}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-zinc-900 truncate">
                    {member.name}
                  </p>
                  <p className="text-xs text-zinc-600 truncate mt-0.5 tabular-nums">
                    {t.splitCalculator.memberSelectedCount(selectedCount)}
                  </p>
                </div>
              </div>
              <span
                className={`text-sm font-bold tabular-nums shrink-0 ${
                  selectedCount > 0 ? "text-orange-700" : "text-zinc-500"
                }`}
              >
                {formatRupiah(memberItemSubtotal)}
              </span>
            </div>
          </AccordionSummary>

          <AccordionDetails id={panelId} sx={ACCORDION_DETAILS_BG_SX}>
            <div className="space-y-2.5">
              <div>
                <label
                  htmlFor={searchInputId}
                  className="block text-xs font-medium text-zinc-600 mb-1.5"
                >
                  {t.splitCalculator.memberSearchLabel(member.name)}
                </label>
                <div className="flex items-center bg-white rounded-xl border border-zinc-500 focus-within:border-orange-700 focus-within:ring-2 focus-within:ring-orange-600/25 transition-colors min-h-[44px] pl-3 pr-0.5">
                  <Search
                    className="size-4 text-zinc-500 shrink-0 mr-2"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <input
                    id={searchInputId}
                    type="text"
                    inputMode="search"
                    autoComplete="off"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape" && searchQuery) {
                        e.stopPropagation();
                        setSearchQuery("");
                      }
                    }}
                    placeholder={t.splitCalculator.memberSearchPlaceholder}
                    className="flex-1 min-w-0 bg-transparent py-2.5 text-sm font-medium text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus-visible:outline-none"
                  />
                  {searchQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label={t.splitCalculator.clearSearchAria(member.name)}
                      className="size-11 rounded-lg text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 flex items-center justify-center shrink-0 transition-colors"
                    >
                      <X className="size-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 min-h-[44px]">
                <span className="text-xs font-medium text-zinc-600 tabular-nums">
                  {normalizedQuery
                    ? t.splitCalculator.searchResultsCount(
                        filteredEntries.length,
                        items.length,
                      )
                    : t.splitCalculator.selectedItemsRatio(
                        selectedCount,
                        items.length,
                      )}
                </span>
                {!normalizedQuery && items.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onSetItemsForMember(
                        member.id,
                        items.map((it) => it.id),
                        !allSelected,
                      )
                    }
                    className="min-h-[44px] px-2.5 -mr-1 rounded-lg text-xs font-semibold text-orange-700 hover:bg-orange-50 transition-colors shrink-0"
                  >
                    {allSelected
                      ? t.splitCalculator.clearAllSelections
                      : t.splitCalculator.selectAll}
                  </button>
                )}
              </div>

              {filteredEntries.length === 0 ? (
                <div className="bg-white rounded-xl border border-dashed border-zinc-300 px-4 py-5 text-center space-y-2.5">
                  <div className="size-9 rounded-full bg-zinc-100 text-zinc-600 flex items-center justify-center mx-auto">
                    <Search
                      className="size-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-xs font-medium text-zinc-700">
                    {t.splitCalculator.noMatchingMenuTitle(searchQuery.trim())}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="min-h-[44px] px-4 rounded-xl bg-zinc-100 hover:bg-zinc-200/80 text-xs font-semibold text-zinc-800 transition-colors"
                  >
                    {t.splitCalculator.resetSearchButton}
                  </button>
                </div>
              ) : (
                <ul className="bg-white rounded-xl border border-zinc-200/90 divide-y divide-zinc-100 overflow-hidden">
                  {filteredEntries.map(({ item, originalIndex }) => {
                    const netPrice = getBillItemNetPrice(item);
                    const subItems = (item.subItems ?? []).filter(
                      (sub) => sub.name.trim().length > 0,
                    );
                    const validAssigned = item.assignedMemberIds.filter((id) =>
                      validMemberIdSet.has(id),
                    );
                    const assignedCount = validAssigned.length;
                    const isSelected = selectedItemIdSet.has(item.id);
                    const hasCustomShares =
                      assignedCount > 1 && isCustomShareMode(item.shareMode);
                    const resolvedAmounts = resolveItemShareAmounts(
                      netPrice,
                      validAssigned,
                      item.shareMode,
                      item.shares,
                    );
                    const shareAmount =
                      isSelected && assignedCount > 0
                        ? (resolvedAmounts[member.id] ?? netPrice / assignedCount)
                        : netPrice;
                    const displayName =
                      item.name.trim() ||
                      t.splitCalculator.itemNumberLabel(originalIndex + 1);

                    let statusText = t.splitCalculator.itemUnassignedTag;
                    let statusClass = "text-amber-800 font-medium";
                    if (assignedCount === 1 && isSelected) {
                      statusText = t.splitCalculator.itemSoloTag;
                      statusClass = "text-zinc-600";
                    } else if (assignedCount === 1 && !isSelected) {
                      statusText = t.splitCalculator.itemPickedByOneTag(
                        memberNameById.get(validAssigned[0]) ?? "",
                      );
                      statusClass = "text-zinc-600";
                    } else if (assignedCount > 1) {
                      statusText = hasCustomShares
                        ? t.splitCalculator.itemCustomShareTag
                        : t.splitCalculator.itemSharedCountTag(assignedCount);
                      statusClass = "text-orange-700 font-medium";
                    }

                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isSelected}
                          onClick={() =>
                            onToggleItemForMember(item.id, member.id)
                          }
                          className={`w-full min-h-[52px] px-3 py-2.5 flex items-center gap-3 text-left transition-colors duration-150 ${
                            isSelected
                              ? "bg-orange-50/70 hover:bg-orange-50"
                              : "bg-white hover:bg-zinc-50"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`size-5 rounded-md border flex items-center justify-center shrink-0 transition-colors duration-150 ${
                              isSelected
                                ? "bg-orange-700 border-orange-700 text-white"
                                : "bg-white border-zinc-500"
                            }`}
                          >
                            {isSelected && (
                              <Check className="size-3.5" strokeWidth={2.75} />
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-zinc-900 truncate">
                              {displayName}
                            </p>
                            {subItems.length > 0 && (
                              <p className="text-[11px] font-medium text-zinc-600 truncate mt-0.5 tabular-nums">
                                {subItems
                                  .map((sub) =>
                                    sub.price > 0
                                      ? `+ ${sub.name.trim()} (+${formatRupiah(sub.price)})`
                                      : `+ ${sub.name.trim()}`,
                                  )
                                  .join(", ")}
                              </p>
                            )}
                            <p className="text-xs leading-snug mt-0.5 flex items-center gap-1.5 flex-wrap">
                              <span className={statusClass}>{statusText}</span>
                              {item.discount > 0 && (
                                <span className="text-green-700 font-medium tabular-nums">
                                  {t.summary.itemDiscountNote(
                                    formatRupiah(item.discount),
                                  )}
                                </span>
                              )}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <p
                              className={`text-sm font-bold tabular-nums ${
                                isSelected
                                  ? "text-orange-700"
                                  : "text-zinc-800"
                              }`}
                            >
                              {formatRupiah(shareAmount)}
                            </p>
                            {isSelected && assignedCount > 1 && (
                              <p className="text-[11px] font-medium text-zinc-600 tabular-nums">
                                {t.splitCalculator.itemOfTotalPrice(
                                  formatRupiah(netPrice),
                                )}
                              </p>
                            )}
                          </div>
                        </button>
                        {assignedCount > 1 && onOpenShareSheet && (
                          <div
                            className={`pl-[3.25rem] pr-3 pb-2 ${
                              isSelected ? "bg-orange-50/70" : "bg-white"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onOpenShareSheet(item.id)}
                              className="relative min-h-[32px] px-2.5 rounded-lg bg-white border border-orange-200 hover:bg-orange-50 text-orange-700 text-xs font-semibold transition-colors before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0"
                            >
                              {t.splitCalculator.shareConfigureButton}
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </AccordionDetails>
        </Accordion>
      );
    },
  );

MemberMenuPickerCard.displayName = "MemberMenuPickerCard";
