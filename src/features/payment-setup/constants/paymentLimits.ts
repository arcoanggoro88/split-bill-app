export const PRIMARY_DESTINATION_ID = "pay-primary";

export const BANK_NAME_MAX_LENGTH = 30;
export const CUSTOM_METHOD_MAX_LENGTH = 40;
export const ACCOUNT_NUMBER_MAX_LENGTH = 50;
export const ACCOUNT_HOLDER_MAX_LENGTH = 60;

export const REMOVE_DESTINATION_ICON_SX = {
  width: 38,
  height: 38,
  borderRadius: "12px",
  color: "#A1A1AA",
  "&:hover": { color: "#DC2626", backgroundColor: "#FEF2F2" },
} as const;

export const BANK_CHIP_SELECTED_SX = {
  borderRadius: "10px",
  fontWeight: 600,
  backgroundColor: "#EA580C",
} as const;

export const BANK_CHIP_DEFAULT_SX = {
  borderRadius: "10px",
  fontWeight: 600,
  backgroundColor: "#FFFFFF",
} as const;
