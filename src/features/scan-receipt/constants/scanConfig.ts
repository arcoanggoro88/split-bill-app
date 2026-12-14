export const MAX_CAPTURE_WIDTH = 1280;
export const CAPTURE_MIME_TYPE = "image/jpeg";
export const CAPTURE_JPEG_QUALITY = 0.85;
export const ACCEPTED_IMAGE_TYPES = "image/*";

export const CAMERA_PERMISSION_ERROR_NAMES = [
  "NotAllowedError",
  "PermissionDeniedError",
] as const;

export const SCAN_LIMIT_STORAGE_KEY = "splitz_scan_limit_until_v1";
export const DEFAULT_SCAN_LIMIT_COOLDOWN_MS = 15 * 60 * 1000;
export const MIN_RETRY_AFTER_MS = 60_000;
