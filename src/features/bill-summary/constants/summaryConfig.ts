export const COPY_FEEDBACK_DURATION_MS = 2000;
export const EXPORT_CARD_WIDTH_PX = 400;

export const EXPORT_IMAGE_OPTIONS = {
  pixelRatio: 2,
  cacheBust: true,
  backgroundColor: "#FAF8F6",
} as const;

export const PDF_JPEG_QUALITY = 0.96;
export const PDF_MIN_PAGE_DIMENSION = 200;
export const PDF_PX_TO_PT_SCALE = 0.75;

export const WA_DIVIDER = "------------------------------";
export const WA_SHARE_BASE_URL = "https://wa.me/?text=";

export const COPY_ICON_BUTTON_SX = {
  width: 44,
  height: 44,
  mr: -0.5,
  borderRadius: "12px",
  backgroundColor: "#FFFFFF",
  border: "1px solid rgba(228, 228, 231, 0.8)",
  color: "#3F3F46",
  "&:hover": { backgroundColor: "#F4F4F5" },
} as const;

export const RESET_CANCEL_BUTTON_SX = {
  minHeight: 44,
  px: 2,
  backgroundColor: "#F4F4F5",
  color: "#3F3F46",
  "&:hover": { backgroundColor: "#E4E4E7" },
} as const;

export const RESET_CONFIRM_BUTTON_SX = {
  minHeight: 44,
  px: 2,
} as const;
