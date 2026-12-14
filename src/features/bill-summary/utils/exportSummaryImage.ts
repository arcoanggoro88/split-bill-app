import { slugifyBillName } from "../../../shared/utils/string";
import {
  EXPORT_IMAGE_OPTIONS,
  PDF_JPEG_QUALITY,
} from "../constants/summaryConfig";
import {
  buildSingleImagePdf,
  decodeBase64ToBytes,
  parseJpegDimensions,
} from "./pdfGenerator";

export { buildSingleImagePdf, parseJpegDimensions };

export type ImageShareOutcome = "shared" | "cancelled" | "fallback-downloaded";

export function getExportFilename(billName: string): string {
  return `splitz-${slugifyBillName(billName)}.png`;
}

export function getPdfFilename(billName: string): string {
  return `splitz-${slugifyBillName(billName)}.pdf`;
}

function triggerFileDownload(href: string, filename: string): void {
  const link = document.createElement("a");
  link.download = filename;
  link.href = href;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Generates and downloads a high-resolution (2x pixelRatio) PNG receipt card
 * using lazy-loaded `html-to-image` so export deps stay out of initial bundle.
 */
export async function downloadSummaryPng(
  element: HTMLElement,
  billName: string,
): Promise<string> {
  if (document.fonts && "ready" in document.fonts) {
    await document.fonts.ready;
  }

  const { toPng } = await import("html-to-image");
  const dataUrl = await toPng(element, EXPORT_IMAGE_OPTIONS);
  const filename = getExportFilename(billName);

  triggerFileDownload(dataUrl, filename);
  return filename;
}

/**
 * Shares a high-resolution receipt image via Web Share API Level 2 (files),
 * falling back cleanly to downloading the image on unsupported browsers.
 */
export async function shareSummaryPng(
  element: HTMLElement,
  billName: string,
  shareTitle: string,
): Promise<ImageShareOutcome> {
  if (document.fonts && "ready" in document.fonts) {
    await document.fonts.ready;
  }

  const { toBlob } = await import("html-to-image");
  const blob = await toBlob(element, EXPORT_IMAGE_OPTIONS);
  if (!blob) {
    throw new Error("Failed to rasterize summary receipt image.");
  }

  const filename = getExportFilename(billName);
  const file = new File([blob], filename, { type: "image/png" });

  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: shareTitle,
        files: [file],
      });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return "cancelled";
      }
    }
  }

  const objectUrl = URL.createObjectURL(blob);
  try {
    triggerFileDownload(objectUrl, filename);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }

  return "fallback-downloaded";
}

/**
 * Exports the static receipt card directly to a single-page PDF file.
 */
export async function downloadSummaryPdf(
  element: HTMLElement,
  billName: string,
): Promise<string> {
  if (document.fonts && "ready" in document.fonts) {
    await document.fonts.ready;
  }

  const { toJpeg } = await import("html-to-image");
  const dataUrl = await toJpeg(element, {
    ...EXPORT_IMAGE_OPTIONS,
    quality: PDF_JPEG_QUALITY,
  });

  const commaIndex = dataUrl.indexOf(",");
  if (commaIndex === -1) {
    throw new Error("Failed to encode receipt PDF image.");
  }

  const jpegBytes = decodeBase64ToBytes(dataUrl.slice(commaIndex + 1));
  const parsed = parseJpegDimensions(jpegBytes);
  const rect = element.getBoundingClientRect();
  const imgWidth =
    parsed?.width ?? Math.max(400, Math.round((rect.width || 400) * 2));
  const imgHeight =
    parsed?.height ?? Math.max(600, Math.round((rect.height || 600) * 2));

  const pdfBytes = buildSingleImagePdf(jpegBytes, imgWidth, imgHeight);
  const pdfBuffer = new ArrayBuffer(pdfBytes.byteLength);
  new Uint8Array(pdfBuffer).set(pdfBytes);

  const blob = new Blob([pdfBuffer], { type: "application/pdf" });
  const filename = getPdfFilename(billName);
  const objectUrl = URL.createObjectURL(blob);

  try {
    triggerFileDownload(objectUrl, filename);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }

  return filename;
}
