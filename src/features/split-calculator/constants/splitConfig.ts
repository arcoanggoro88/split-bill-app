import { SplitMode } from "../../../shared/types/bill.types";

export const SPLIT_MODES: readonly SplitMode[] = ["equal", "itemized"] as const;

export const BILL_NAME_MAX_LENGTH = 80;
export const ITEM_NAME_MAX_LENGTH = 70;
export const CUSTOM_COMPONENT_LABEL_MAX_LENGTH = 50;

export const RECONCILE_EPSILON = 1e-6;
export const MULTI_BILL_RECONCILE_EPSILON = 0.01;

export const ITEM_NUMBER_CHIP_SX = {
  backgroundColor: "#FFF3EB",
  color: "#C2410C",
  fontWeight: 700,
  fontSize: "0.75rem",
} as const;

export const DELETE_ITEM_ICON_SX = {
  width: 40,
  height: 40,
  borderRadius: "12px",
  color: "#A1A1AA",
  "&:hover": { color: "#DC2626", backgroundColor: "#FEF2F2" },
} as const;

export const DELETE_CUSTOM_ICON_SX = {
  width: 40,
  height: 40,
  flexShrink: 0,
  borderRadius: "12px",
  color: "#A1A1AA",
  "&:hover": { color: "#DC2626", backgroundColor: "#FEF2F2" },
} as const;

export const ACCORDION_DETAILS_BG_SX = {
  backgroundColor: "#FAF8F6",
} as const;
