"use client";

import React from "react";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { MemberAvatar } from "@/shared/components";
import { Member } from "@/shared/types/bill.types";
import {
  CANCEL_MEMBER_ICON_SX,
  DELETE_MEMBER_ICON_SX,
  EDIT_MEMBER_ICON_SX,
  MAX_MEMBER_NAME_LENGTH,
  SAVE_MEMBER_ICON_SX,
} from "../../../constants/memberLimits";

interface MemberListItemProps {
  member: Member;
  isEditing: boolean;
  editingName: string;
  editError: string | null;
  onEditingNameChange: (value: string) => void;
  onStartEdit: (member: Member) => void;
  onCommitEdit: (memberId: string) => void;
  onCancelEdit: () => void;
  onRemove: (memberId: string) => void;
}

/**
 * Single member list item molecule supporting inline view & rename states.
 */
export const MemberListItem: React.FC<MemberListItemProps> = React.memo(
  ({
    member,
    isEditing,
    editingName,
    editError,
    onEditingNameChange,
    onStartEdit,
    onCommitEdit,
    onCancelEdit,
    onRemove,
  }) => {
    const { t } = useLanguage();
    const avatarName = isEditing ? editingName || member.name : member.name;

    return (
      <li className="anim-enter-item bg-white rounded-2xl p-3 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        {isEditing ? (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <MemberAvatar name={avatarName} size="md" tone="orange" />
              <TextField
                fullWidth
                size="small"
                autoFocus
                value={editingName}
                onChange={(e) => onEditingNameChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    onCommitEdit(member.id);
                  } else if (e.key === "Escape") {
                    onCancelEdit();
                  }
                }}
                error={Boolean(editError)}
                slotProps={{
                  htmlInput: { maxLength: MAX_MEMBER_NAME_LENGTH },
                }}
              />
              <IconButton
                onClick={() => onCommitEdit(member.id)}
                aria-label={t.common.save}
                sx={SAVE_MEMBER_ICON_SX}
              >
                <Check className="size-4" strokeWidth={2.25} />
              </IconButton>
              <IconButton
                onClick={onCancelEdit}
                aria-label={t.common.cancel}
                sx={CANCEL_MEMBER_ICON_SX}
              >
                <X className="size-4" strokeWidth={2} />
              </IconButton>
            </div>
            {editError && (
              <p role="alert" className="text-xs text-red-600 pl-11 font-medium">
                {editError}
              </p>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <MemberAvatar name={member.name} size="md" tone="orange" />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold text-zinc-900 truncate">
                {member.name}
              </p>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <IconButton
                onClick={() => onStartEdit(member)}
                aria-label={t.memberSelect.editMemberAria(member.name)}
                sx={EDIT_MEMBER_ICON_SX}
              >
                <Pencil className="size-4" strokeWidth={1.75} />
              </IconButton>
              <IconButton
                onClick={() => onRemove(member.id)}
                aria-label={t.memberSelect.deleteMemberAria(member.name)}
                sx={DELETE_MEMBER_ICON_SX}
              >
                <Trash2 className="size-4" strokeWidth={1.75} />
              </IconButton>
            </div>
          </div>
        )}
      </li>
    );
  },
);

MemberListItem.displayName = "MemberListItem";
