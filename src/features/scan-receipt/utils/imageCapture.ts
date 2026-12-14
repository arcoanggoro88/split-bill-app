import {
  CAPTURE_JPEG_QUALITY,
  CAPTURE_MIME_TYPE,
  MAX_CAPTURE_WIDTH,
} from "../constants/scanConfig";

function computeScaledDimensions(
  width: number,
  height: number,
): { width: number; height: number } {
  const scale = width > MAX_CAPTURE_WIDTH ? MAX_CAPTURE_WIDTH / width : 1;
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
}

/**
 * Captures the active `<video>` frame onto a scaled canvas and returns a JPEG Data URL.
 */
export function captureVideoFrameToDataUrl(
  video: HTMLVideoElement | null,
): string | null {
  if (!video || video.videoWidth <= 0 || video.videoHeight <= 0) {
    return null;
  }

  const dims = computeScaledDimensions(video.videoWidth, video.videoHeight);
  const canvas = document.createElement("canvas");
  canvas.width = dims.width;
  canvas.height = dims.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL(CAPTURE_MIME_TYPE, CAPTURE_JPEG_QUALITY);
}

/**
 * Reads an image `File` as Data URL, downscaling large gallery photos via
 * `createImageBitmap` when supported so uploads stay within Next.js 4MB Server Action limits.
 */
export async function readImageFileAsDataUrl(file: File): Promise<string> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      try {
        const dims = computeScaledDimensions(bitmap.width, bitmap.height);
        const canvas = document.createElement("canvas");
        canvas.width = dims.width;
        canvas.height = dims.height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL(CAPTURE_MIME_TYPE, CAPTURE_JPEG_QUALITY);
        }
      } finally {
        bitmap.close();
      }
    } catch {
      // Fall back to direct FileReader read when bitmap decode isn't supported
    }
  }

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Invalid file reader output"));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error("File read failed"));
    reader.readAsDataURL(file);
  });
}
