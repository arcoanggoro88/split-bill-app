import {
  PDF_MIN_PAGE_DIMENSION,
  PDF_PX_TO_PT_SCALE,
} from "../constants/summaryConfig";

export function decodeBase64ToBytes(base64: string): Uint8Array {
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
  bytes: Uint8Array,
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

    if (
      marker === 0xd8 ||
      marker === 0xd9 ||
      (marker >= 0xd0 && marker <= 0xd7)
    ) {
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
  imgHeight: number,
): Uint8Array {
  const safeImgWidth = Math.max(1, Math.round(imgWidth));
  const safeImgHeight = Math.max(1, Math.round(imgHeight));
  const pageWidth = Math.max(
    PDF_MIN_PAGE_DIMENSION,
    Math.round((safeImgWidth / 2) * PDF_PX_TO_PT_SCALE),
  );
  const pageHeight = Math.max(
    PDF_MIN_PAGE_DIMENSION,
    Math.round(pageWidth * (safeImgHeight / safeImgWidth)),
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

  pushText("%PDF-1.4\n");
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  startObject(1);
  pushText("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  startObject(2);
  pushText("<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  startObject(3);
  pushText(
    `<< /Type /Page /Parent 2 0 R /Resources << /XObject << /Im0 4 0 R >> >> /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Contents 5 0 R >>\nendobj\n`,
  );

  startObject(4);
  pushText(
    `<< /Type /XObject /Subtype /Image /Width ${safeImgWidth} /Height ${safeImgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`,
  );
  pushBytes(jpegBytes);
  pushText("\nendstream\nendobj\n");

  const contentStream = `q\n${pageWidth} 0 0 ${pageHeight} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStream);
  startObject(5);
  pushText(`<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushText("\nendstream\nendobj\n");

  const xrefStart = cursor;
  pushText("xref\n0 6\n");
  pushText("0000000000 65535 f \n");
  for (let id = 1; id <= 5; id += 1) {
    pushText(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }

  pushText(
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`,
  );

  const output = new Uint8Array(cursor);
  let pos = 0;
  for (const chunk of chunks) {
    output.set(chunk, pos);
    pos += chunk.length;
  }
  return output;
}
