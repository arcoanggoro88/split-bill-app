export { MIN_MEMBERS } from "../../../shared/constants/defaults";

export const MAX_MEMBER_NAME_LENGTH = 40;

export const ADD_MEMBER_BUTTON_SX = {
  height: 40,
  px: 2,
  flexShrink: 0,
} as const;

export const SAVE_MEMBER_ICON_SX = {
  width: 40,
  height: 40,
  borderRadius: "12px",
  backgroundColor: "#EA580C",
  color: "#FFFFFF",
  "&:hover": { backgroundColor: "#C2410C" },
} as const;

export const CANCEL_MEMBER_ICON_SX = {
  width: 40,
  height: 40,
  borderRadius: "12px",
  backgroundColor: "#F4F4F5",
  color: "#52525B",
  "&:hover": { backgroundColor: "#E4E4E7" },
} as const;

export const EDIT_MEMBER_ICON_SX = {
  width: 40,
  height: 40,
  borderRadius: "12px",
  color: "#71717A",
  "&:hover": { color: "#18181B", backgroundColor: "#F4F4F5" },
} as const;

export const DELETE_MEMBER_ICON_SX = {
  width: 40,
  height: 40,
  borderRadius: "12px",
  color: "#A1A1AA",
  "&:hover": { color: "#DC2626", backgroundColor: "#FEF2F2" },
} as const;
