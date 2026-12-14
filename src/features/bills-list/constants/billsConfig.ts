export { MIN_BILLS_COUNT } from "../../../shared/constants/defaults";

export const BILL_EDIT_ICON_SX = {
  width: 38,
  height: 38,
  borderRadius: "12px",
  color: "#71717A",
  "&:hover": {
    color: "#18181B",
    backgroundColor: "#F4F4F5",
  },
} as const;

export const BILL_DELETE_ICON_SX = {
  width: 38,
  height: 38,
  borderRadius: "12px",
  color: "#A1A1AA",
  "&:hover": {
    color: "#DC2626",
    backgroundColor: "#FEF2F2",
  },
} as const;

export const DIALOG_CLOSE_ICON_SX = {
  color: "#71717A",
} as const;
