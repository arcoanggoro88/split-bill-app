import { afterEach, describe, expect, it } from "vitest";
import { AI_MODELS, getAIModel } from "../aiModels";
import {
  DEFAULT_SCAN_LIMIT_COOLDOWN_MS,
  extractRetryAfterMs,
  isQuotaOrRateLimitError,
} from "../aiError";
import {
  buildDraftFromExtractedReceipt,
  normalizeExtractedReceipt,
  parseImageDataUrl,
} from "../receiptMapper";

describe("aiModels", () => {
  const originalEnvModel = process.env.GOOGLE_AI_MODEL;

  afterEach(() => {
    if (originalEnvModel === undefined) {
      delete process.env.GOOGLE_AI_MODEL;
    } else {
      process.env.GOOGLE_AI_MODEL = originalEnvModel;
    }
  });

  it("returns configured default receipt model preset", () => {
    delete process.env.GOOGLE_AI_MODEL;
    expect(getAIModel()).toBe(AI_MODELS.RECEIPT_EXTRACTION);
    expect(getAIModel("RECEIPT_EXTRACTION")).toBe(AI_MODELS.RECEIPT_EXTRACTION);
    expect(typeof getAIModel()).toBe("string");
    expect(getAIModel().length).toBeGreaterThan(0);
  });

  it("uses GOOGLE_AI_MODEL environment variable override when set", () => {
    process.env.GOOGLE_AI_MODEL = "  gemini-custom-test  ";
    expect(getAIModel("RECEIPT_EXTRACTION")).toBe("gemini-custom-test");
  });
});

describe("receiptMapper", () => {
  it("parses valid base64 image Data URLs and rejects invalid payloads", () => {
    expect(parseImageDataUrl("data:image/jpeg;base64,ABC123==")).toEqual({
      mimeType: "image/jpeg",
      base64Data: "ABC123==",
    });

    expect(parseImageDataUrl("data:IMAGE/PNG;base64, XYZ ")).toEqual({
      mimeType: "image/png",
      base64Data: "XYZ",
    });

    expect(() => parseImageDataUrl("not-a-data-url")).toThrow(
      "Format gambar tidak valid.",
    );
    expect(() => parseImageDataUrl("data:image/png;base64")).toThrow(
      "Data URL gambar tidak lengkap.",
    );
    expect(() => parseImageDataUrl("data:image/png,plain")).toThrow(
      "Gambar harus berformat base64.",
    );
    expect(() => parseImageDataUrl("data:text/plain;base64,SGVsbG8=")).toThrow(
      "File bukan merupakan gambar.",
    );
  });

  it("normalizes untrusted AI numbers and builds an itemized BillEntry draft", () => {
    const normalized = normalizeExtractedReceipt({
      billName: "  Ramen Night  ",
      referenceTotal: 155400.4,
      items: [
        { name: "  Karaage Ramen  ", price: 65000, discount: -500 },
        { name: "Matcha", price: Number.NaN, discount: 0 },
      ],
      tax: 15000,
      serviceFee: 0,
      globalDiscount: 5000,
      deliveryFee: 0,
      customComponents: [
        { label: "  Kemasan  ", amount: 2000 },
        { label: "   ", amount: 0 },
      ],
    });

    expect(normalized).toEqual({
      billName: "Ramen Night",
      referenceTotal: 155400,
      items: [
        { name: "Karaage Ramen", price: 65000, discount: 0, subItems: [] },
        { name: "Matcha", price: 0, discount: 0, subItems: [] },
      ],
      tax: 15000,
      serviceFee: 0,
      globalDiscount: 5000,
      deliveryFee: 0,
      customComponents: [{ label: "Kemasan", amount: 2000 }],
    });

    const draft = buildDraftFromExtractedReceipt(normalized, ["m1", "m2"]);
    expect(draft.billName).toBe("Ramen Night");
    expect(draft.referenceTotal).toBe(155400);
    expect(draft.splitMode).toBe("itemized");
    expect(draft.assignedMemberIds).toEqual(["m1", "m2"]);
    expect(draft.items).toHaveLength(2);
    expect(draft.items[0].name).toBe("Karaage Ramen");
    expect(draft.items[0].assignedMemberIds).toEqual([]);
    expect(draft.components.extraComponentsEnabled).toBe(true);
    expect(draft.components.tax).toEqual({ enabled: true, amount: 15000 });
    expect(draft.components.globalDiscount).toEqual({
      enabled: true,
      amount: 5000,
    });
    expect(draft.components.customComponents).toHaveLength(1);
    expect(draft.components.customComponents[0].label).toBe("Kemasan");
  });

  it("defaults to equal split when AI returns no itemized lines", () => {
    const emptyItems = normalizeExtractedReceipt({
      billName: "Parkir & Tol",
      referenceTotal: 50000,
      items: [],
    });

    const draft = buildDraftFromExtractedReceipt(emptyItems, ["m1", "m2"]);
    expect(draft.splitMode).toBe("equal");
    expect(draft.components.extraComponentsEnabled).toBe(false);
    expect(draft.receiptImage).toBeNull();
  });

  it("normalizes priced and Rp 0 sub-items, filters empty sub-items, and preserves receiptImage on draft", () => {
    const normalized = normalizeExtractedReceipt({
      billName: "Warung Nasgor",
      referenceTotal: 30000,
      items: [
        {
          name: "Nasi Goreng",
          price: 25000,
          discount: 0,
          subItems: [
            { name: "  Telur  ", price: 5000 },
            { name: "  Kerupuk  ", price: 0 },
            { name: "   ", price: 0 },
          ],
        },
      ],
    });

    expect(normalized.items[0].subItems).toEqual([
      { name: "Telur", price: 5000 },
      { name: "Kerupuk", price: 0 },
    ]);

    const receiptDataUrl = "data:image/jpeg;base64,RECEIPT_DATA";
    const draft = buildDraftFromExtractedReceipt(
      normalized,
      ["m1", "m2"],
      receiptDataUrl,
    );
    expect(draft.receiptImage).toBe(receiptDataUrl);
    expect(draft.items[0].subItems).toHaveLength(2);
    expect(draft.items[0].subItems?.[0]).toMatchObject({
      name: "Telur",
      price: 5000,
    });
    expect(draft.items[0].subItems?.[1]).toMatchObject({
      name: "Kerupuk",
      price: 0,
    });
  });
});

describe("aiError", () => {
  it("detects HTTP 429 and quota/rate-limit errors reliably", () => {
    expect(isQuotaOrRateLimitError({ status: 429 })).toBe(true);
    expect(
      isQuotaOrRateLimitError({ error: { status: "RESOURCE_EXHAUSTED" } }),
    ).toBe(true);
    expect(
      isQuotaOrRateLimitError(new Error("You exceeded your current quota.")),
    ).toBe(true);
    expect(
      isQuotaOrRateLimitError(new Error("429 Too Many Requests")),
    ).toBe(true);

    expect(
      isQuotaOrRateLimitError(new Error("Network timeout while reading")),
    ).toBe(false);
    expect(isQuotaOrRateLimitError(null)).toBe(false);
  });

  it("extracts retry delay in milliseconds or falls back to default cooldown", () => {
    expect(
      extractRetryAfterMs(new Error("Please retry in 90s before retrying.")),
    ).toBe(90_000);
    expect(
      extractRetryAfterMs(new Error("Please retry in 5s before retrying.")),
    ).toBe(60_000);
    expect(extractRetryAfterMs('{"retryDelay":"120s"}')).toBe(120_000);
    expect(extractRetryAfterMs(new Error("Quota exceeded"))).toBe(
      DEFAULT_SCAN_LIMIT_COOLDOWN_MS,
    );
  });
});
