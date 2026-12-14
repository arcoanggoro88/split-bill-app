import { AppScreen } from "../types/bill.types";

export const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
export const BILL_STORAGE_KEY = "splitz_active_bill_v1";
export const LANG_STORAGE_KEY = "splitz_language_v1";
export const LANG_COOKIE_KEY = "splitz_lang";

export const LEGACY_SW_RELOAD_GUARD_KEY = "splitz_sw_legacy_reloaded_v1";
export const LEGACY_PWA_DISMISSED_KEY = "splitz_pwa_install_dismissed_v1";
export const LEGACY_CACHE_PREFIXES = [
  "workbox",
  "vite-pwa",
  "precache",
] as const;

export const SW_PATH = "/sw.js";
export const SW_LEGACY_CLEARED_MSG = "SPLITZ_LEGACY_CACHE_CLEARED";
export const PWA_PROMPT_READY_EVENT = "splitz:beforeinstallprompt-ready";

export const TOAST_DURATION_MS = 3200;

export const SCREEN_ORDER: Record<AppScreen, number> = {
  home: 0,
  members: 1,
  bills: 2,
  "scan-receipt": 3,
  "bill-editor": 4,
  payment: 5,
  summary: 6,
};
