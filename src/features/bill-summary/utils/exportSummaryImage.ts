import { toBlob, toJpeg, toPng } from 'html-to-image';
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

export function getPdfFilename(billName: string): string {
  return `splitz-${slugifyBillName(billName)}.pdf`;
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
 * Shares a high-resolution receipt image via Web Share API Level 2 (files).
 * Falls back cleanly to downloading the image on browsers without file share support.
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

function decodeBase64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Scans SOF0/SOF1/SOF2 markers in a JPEG binary to read its exact pixel dimensions.
 */
export function parseJpegDimensions(
  bytes: Uint8Array
): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return null;
  }

  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    const marker = bytes[offset + 1];
    offset += 2;

    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
      continue;
    }

    if (offset + 2 > bytes.length) break;
    const segmentLength = (bytes[offset] << 8) | bytes[offset + 1];

    if (marker >= 0xc0 && marker <= 0xc3 && offset + 7 <= bytes.length) {
      const height = (bytes[offset + 3] << 8) | bytes[offset + 4];
      const width = (bytes[offset + 5] << 8) | bytes[offset + 6];
      if (width > 0 && height > 0) {
        return { width, height };
      }
    }

    if (segmentLength < 2) break;
    offset += segmentLength;
  }

  return null;
}

/**
 * Builds a spec-compliant single-page PDF 1.4 binary wrapping a JPEG XObject
 * with zero external dependencies.
 */
export function buildSingleImagePdf(
  jpegBytes: Uint8Array,
  imgWidth: number,
  imgHeight: number
): Uint8Array {
  const safeImgWidth = Math.max(1, Math.round(imgWidth));
  const safeImgHeight = Math.max(1, Math.round(imgHeight));
  const pageWidth = Math.max(200, Math.round((safeImgWidth / 2) * 0.75));
  const pageHeight = Math.max(
    200,
    Math.round(pageWidth * (safeImgHeight / safeImgWidth))
  );

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let cursor = 0;

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    cursor += bytes.length;
  };

  const pushText = (text: string) => {
    pushBytes(encoder.encode(text));
  };

  const startObject = (id: number) => {
    offsets[id] = cursor;
    pushText(`${id} 0 obj\n`);
  };

  // Header + binary comment
  pushText('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  // 1: Catalog
  startObject(1);
  pushText('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  startObject(2);
  pushText('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Page
  startObject(3);
  pushText(
    `<< /Type /Page /Parent 2 0 R /Resources << /XObject << /Im0 4 0 R >> >> /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Contents 5 0 R >>\nendobj\n`
  );

  // 4: Image XObject (/DCTDecode)
  startObject(4);
  pushText(
    `<< /Type /XObject /Subtype /Image /Width ${safeImgWidth} /Height ${safeImgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushText('\nendstream\nendobj\n');

  // 5: Content stream
  const contentStream = `q\n${pageWidth} 0 0 ${pageHeight} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStream);
  startObject(5);
  pushText(`<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushText('\nendstream\nendobj\n');

  // Cross-reference table
  const xrefStart = cursor;
  pushText('xref\n0 6\n');
  pushText('0000000000 65535 f \n');
  for (let id = 1; id <= 5; id += 1) {
    pushText(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  }

  pushText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);

  const output = new Uint8Array(cursor);
  let pos = 0;
  for (const chunk of chunks) {
    output.set(chunk, pos);
    pos += chunk.length;
  }
  return output;
}

/**
 * Exports the static receipt card directly to a single-page PDF file.
 */
export async function downloadSummaryPdf(
  element: HTMLElement,
  billName: string
): Promise<string> {
  if (document.fonts && 'ready' in document.fonts) {
    await document.fonts.ready;
  }

  const dataUrl = await toJpeg(element, {
    ...EXPORT_OPTIONS,
    quality: 0.96,
  });

  const commaIndex = dataUrl.indexOf(',');
  if (commaIndex === -1) {
    throw new Error('Failed to encode receipt PDF image.');
  }

  const jpegBytes = decodeBase64ToBytes(dataUrl.slice(commaIndex + 1));
  const parsed = parseJpegDimensions(jpegBytes);
  const rect = element.getBoundingClientRect();
  const imgWidth = parsed?.width ?? Math.max(400, Math.round((rect.width || 400) * 2));
  const imgHeight = parsed?.height ?? Math.max(600, Math.round((rect.height || 600) * 2));

  const pdfBytes = buildSingleImagePdf(jpegBytes, imgWidth, imgHeight);
  const pdfBuffer = new ArrayBuffer(pdfBytes.byteLength);
  new Uint8Array(pdfBuffer).set(pdfBytes);

  const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
  const filename = getPdfFilename(billName);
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

  return filename;
}
