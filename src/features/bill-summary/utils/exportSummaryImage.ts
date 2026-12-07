import { toBlob, toPng } from 'html-to-image';
import { slugifyBillName } from '../../../shared/utils/formatCurrency';

export type ImageShareOutcome = 'shared' | 'cancelled' | 'fallback-downloaded';

const EXPORT_OPTIONS = {
  pixelRatio: 2,
  cacheBust: true,
  backgroundColor: '#FAF8F6',
};

export function getExportFilename(billName: string): string {
  return `splitz-${slugifyBillName(billName)}.png`;
}

/**
 * Generates and downloads a high-resolution (2x pixelRatio) PNG receipt card.
 */
export async function downloadSummaryPng(
  element: HTMLElement,
  billName: string
): Promise<string> {
  if (document.fonts && 'ready' in document.fonts) {
    await document.fonts.ready;
  }

  const dataUrl = await toPng(element, EXPORT_OPTIONS);
  const filename = getExportFilename(billName);

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return filename;
}

/**
 * Shares a high-resolution PNG receipt card via Web Share API Level 2 (files).
 * Falls back cleanly to downloading the PNG on browsers without file share support.
 */
export async function shareSummaryPng(
  element: HTMLElement,
  billName: string,
  shareTitle: string
): Promise<ImageShareOutcome> {
  if (document.fonts && 'ready' in document.fonts) {
    await document.fonts.ready;
  }

  const blob = await toBlob(element, EXPORT_OPTIONS);
  if (!blob) {
    throw new Error('Failed to rasterize summary receipt image.');
  }

  const filename = getExportFilename(billName);
  const file = new File([blob], filename, { type: 'image/png' });

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: shareTitle,
        files: [file],
      });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'cancelled';
      }
      // Fallback to direct download if Web Share rejects
    }
  }

  const objectUrl = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.download = filename;
    link.href = objectUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }

  return 'fallback-downloaded';
}
