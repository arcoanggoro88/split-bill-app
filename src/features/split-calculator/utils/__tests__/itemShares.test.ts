import { describe, expect, it } from "vitest";
import {
  convertItemShares,
  isItemSharesValid,
  removeMemberFromItemShares,
  resolveItemShareAmounts,
} from "../itemShares";

describe("itemShares", () => {
  it("resolves equal, percent, and amount shares for a Rp 10.000 Rawon", () => {
    const ids = ["a", "b"];
    expect(resolveItemShareAmounts(10_000, ids)).toEqual({ a: 5_000, b: 5_000 });
    expect(
      resolveItemShareAmounts(10_000, ids, "percent", { a: 80, b: 20 }),
    ).toEqual({ a: 8_000, b: 2_000 });
    expect(
      resolveItemShareAmounts(10_000, ids, "amount", { a: 8_000, b: 2_000 }),
    ).toEqual({ a: 8_000, b: 2_000 });
  });

  it("falls back to an equal split when only one member shares the item", () => {
    expect(
      resolveItemShareAmounts(10_000, ["a"], "percent", { a: 30 }),
    ).toEqual({ a: 10_000 });
  });

  it("validates that percent adds up to 100 and amount adds up to the net price", () => {
    const base = { price: 10_000, discount: 0 };
    expect(
      isItemSharesValid(
        { ...base, shareMode: "percent", shares: { a: 80, b: 20 } },
        ["a", "b"],
      ),
    ).toBe(true);
    expect(
      isItemSharesValid(
        { ...base, shareMode: "percent", shares: { a: 80, b: 10 } },
        ["a", "b"],
      ),
    ).toBe(false);
    expect(
      isItemSharesValid(
        { ...base, shareMode: "amount", shares: { a: 8_000, b: 2_000 } },
        ["a", "b"],
      ),
    ).toBe(true);
    expect(
      isItemSharesValid(
        { ...base, shareMode: "amount", shares: { a: 8_000, b: 1_000 } },
        ["a", "b"],
      ),
    ).toBe(false);
    expect(isItemSharesValid({ ...base, shareMode: "equal" }, ["a", "b"])).toBe(
      true,
    );
  });

  it("keeps each member's Rp amount when converting between modes", () => {
    const toPercent = convertItemShares(10_000, ["a", "b"], "equal", undefined, "percent");
    expect(toPercent.a).toBeCloseTo(50, 10);
    expect(toPercent.b).toBeCloseTo(50, 10);

    const toAmount = convertItemShares(
      10_000,
      ["a", "b"],
      "percent",
      { a: 80, b: 20 },
      "amount",
    );
    expect(toAmount).toEqual({ a: 8_000, b: 2_000 });
  });

  it("resets custom shares only when the removed member was part of them", () => {
    const item = { shareMode: "percent" as const, shares: { a: 60, b: 40 } };
    expect(removeMemberFromItemShares(item, "b")).toEqual({
      shareMode: "equal",
      shares: undefined,
    });
    expect(removeMemberFromItemShares(item, "z")).toBe(item);
  });
});

