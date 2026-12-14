import React from "react";
import { getMemberInitials } from "../utils/string";

interface MemberAvatarProps {
  name: string;
  size?: "xs" | "sm" | "md";
  tone?: "orange" | "white" | "neutral";
}

const SIZE_CLASSES: Record<NonNullable<MemberAvatarProps["size"]>, string> = {
  xs: "size-5 text-[9px]",
  sm: "size-6 text-[10px]",
  md: "size-9 text-xs",
};

const TONE_CLASSES: Record<NonNullable<MemberAvatarProps["tone"]>, string> = {
  orange: "bg-orange-50 text-orange-700",
  white: "bg-white/25 text-white",
  neutral: "bg-zinc-200 text-zinc-600",
};

/**
 * Reusable initials circle avatar atom rendered without emojis.
 */
export const MemberAvatar: React.FC<MemberAvatarProps> = React.memo(
  ({ name, size = "md", tone = "orange" }) => {
    return (
      <span
        className={`${SIZE_CLASSES[size]} ${TONE_CLASSES[tone]} rounded-full font-bold flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        {getMemberInitials(name)}
      </span>
    );
  },
);

MemberAvatar.displayName = "MemberAvatar";
