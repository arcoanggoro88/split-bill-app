"use client";

import React, { useMemo } from "react";
import { Check, Users } from "lucide-react";
import { Member } from "../types/bill.types";
import { getMemberInitials } from "../utils/string";

interface MemberChipSelectorProps {
  members: Member[];
  selectedMemberIds: string[];
  onToggleMember: (memberId: string) => void;
  variant?: "solid" | "soft";
  showSelectAllChip?: boolean;
  allSelected?: boolean;
  selectAllLabel?: string;
  onToggleAll?: () => void;
}

/**
 * Reusable O(1)-lookup member multi-select chip grid molecule.
 */
export const MemberChipSelector: React.FC<MemberChipSelectorProps> = React.memo(
  ({
    members,
    selectedMemberIds,
    onToggleMember,
    variant = "solid",
    showSelectAllChip = false,
    allSelected = false,
    selectAllLabel,
    onToggleAll,
  }) => {
    const selectedSet = useMemo(
      () => new Set(selectedMemberIds),
      [selectedMemberIds],
    );

    const isSoft = variant === "soft";

    return (
      <div className="flex flex-wrap gap-1.5">
        {showSelectAllChip && onToggleAll && selectAllLabel && (
          <button
            type="button"
            onClick={onToggleAll}
            aria-pressed={allSelected}
            className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
              allSelected
                ? "bg-zinc-900 text-white border-zinc-900"
                : "bg-zinc-100 text-zinc-700 border-transparent hover:bg-zinc-200/80"
            }`}
          >
            <Users className="size-3.5" strokeWidth={2} />
            <span>{selectAllLabel}</span>
          </button>
        )}

        {members.map((member) => {
          const isSelected = selectedSet.has(member.id);
          const initials = getMemberInitials(member.name);

          const buttonClass = isSoft
            ? isSelected
              ? "bg-orange-50 text-orange-700 border-orange-300"
              : "bg-[#FAF8F6] text-zinc-600 border-zinc-200/80 hover:bg-zinc-100"
            : isSelected
              ? "bg-orange-600 text-white border-orange-600"
              : "bg-zinc-100 text-zinc-700 border-transparent hover:bg-zinc-200/80";

          const avatarClass = isSoft
            ? isSelected
              ? "bg-orange-600 text-white"
              : "bg-zinc-200 text-zinc-700"
            : isSelected
              ? "bg-white/20 text-white"
              : "bg-white text-orange-700 border border-orange-100";

          return (
            <button
              key={member.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggleMember(member.id)}
              className={`min-h-[44px] pl-2 pr-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${buttonClass}`}
            >
              <span
                className={`size-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${avatarClass}`}
              >
                {isSelected ? (
                  <Check className="size-3" strokeWidth={2.5} />
                ) : (
                  initials
                )}
              </span>
              <span className={isSoft ? undefined : "max-w-[110px] truncate"}>
                {member.name}
              </span>
            </button>
          );
        })}
      </div>
    );
  },
);

MemberChipSelector.displayName = "MemberChipSelector";
