"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Receipt } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { EmptyStateCard } from "@/shared/components";
import {
  BillItem,
  Member,
  SplitCalculationResult,
} from "@/shared/types/bill.types";
import { MemberMenuPickerCard } from "./MemberMenuPickerCard";

interface MemberMenuAssignmentViewProps {
  members: Member[];
  items: BillItem[];
  validMemberIdSet: Set<string>;
  calculation: SplitCalculationResult;
  onToggleItemForMember: (itemId: string, memberId: string) => void;
  onSetItemsForMember: (
    memberId: string,
    itemIds: string[],
    selected: boolean,
  ) => void;
  onOpenMenuBoard: () => void;
  onOpenShareSheet?: (itemId: string) => void;
}

/**
 * Lists every member with an expandable menu checklist and dedicated
 * per-member search bar.
 */
export const MemberMenuAssignmentView: React.FC<MemberMenuAssignmentViewProps> =
  React.memo(
    ({
      members,
      items,
      validMemberIdSet,
      calculation,
      onToggleItemForMember,
      onSetItemsForMember,
      onOpenMenuBoard,
      onOpenShareSheet,
    }) => {
      const { t } = useLanguage();
      const [expandedMemberIds, setExpandedMemberIds] = useState<Set<string>>(
        () => new Set(members[0] ? [members[0].id] : []),
      );

      const memberNameById = useMemo(() => {
        const map = new Map<string, string>();
        for (const member of members) {
          map.set(member.id, member.name);
        }
        return map;
      }, [members]);

      const memberSubtotalById = useMemo(() => {
        const map = new Map<string, number>();
        for (const breakdown of calculation.memberBreakdowns) {
          map.set(breakdown.memberId, breakdown.itemSubtotal);
        }
        return map;
      }, [calculation.memberBreakdowns]);

      const handleToggleExpanded = useCallback((memberId: string) => {
        setExpandedMemberIds((prev) => {
          const next = new Set(prev);
          if (next.has(memberId)) {
            next.delete(memberId);
          } else {
            next.add(memberId);
          }
          return next;
        });
      }, []);

      return (
        <section
          aria-label={t.splitCalculator.assignByPersonTitle}
          className="space-y-2.5"
        >
          {items.length === 0 ? (
            <div className="space-y-3">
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
              <button
                type="button"
                onClick={onOpenMenuBoard}
                className="w-full min-h-[44px] px-4 rounded-xl bg-white border border-zinc-200/90 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
              >
                {t.splitCalculator.openMenuBoardCta}
              </button>
            </div>
          ) : (
            members.map((member) => (
              <MemberMenuPickerCard
                key={member.id}
                member={member}
                memberNameById={memberNameById}
                items={items}
                validMemberIdSet={validMemberIdSet}
                memberItemSubtotal={memberSubtotalById.get(member.id) ?? 0}
                expanded={expandedMemberIds.has(member.id)}
                onToggleExpanded={handleToggleExpanded}
                onToggleItemForMember={onToggleItemForMember}
                onSetItemsForMember={onSetItemsForMember}
                onOpenShareSheet={onOpenShareSheet}
              />
            ))
          )}
        </section>
      );
    },
  );

MemberMenuAssignmentView.displayName = "MemberMenuAssignmentView";
