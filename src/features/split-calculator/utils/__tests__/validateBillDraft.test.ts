import { describe, expect, it } from "vitest";
import { BillItem } from "../../../../shared/types/bill.types";
import { validateBillItems } from "../validateBillDraft";

const VALID_MEMBERS = new Set(["m1", "m2"]);

describe("validateBillItems", () => {
  it("returns NO_ITEMS when list is empty regardless of requireMembers", () => {
    expect(validateBillItems([], VALID_MEMBERS)).toEqual({ code: "NO_ITEMS" });
    expect(
      validateBillItems([], VALID_MEMBERS, { requireMembers: false }),
    ).toEqual({ code: "NO_ITEMS" });
  });

  it("returns MISSING_NAME and MISSING_PRICE before member checks", () => {
    const missingName: BillItem[] = [
      { id: "1", name: "   ", price: 10000, discount: 0, assignedMemberIds: [] },
    ];
    expect(
      validateBillItems(missingName, VALID_MEMBERS, { requireMembers: false }),
    ).toEqual({ code: "MISSING_NAME", index: 1 });

    const missingPrice: BillItem[] = [
      { id: "1", name: "Kopi", price: 0, discount: 0, assignedMemberIds: [] },
    ];
    expect(
      validateBillItems(missingPrice, VALID_MEMBERS, { requireMembers: false }),
    ).toEqual({ code: "MISSING_PRICE", name: "Kopi" });
  });

  it("skips MISSING_MEMBERS when requireMembers is false and enforces it by default", () => {
    const unassignedItem: BillItem[] = [
      {
        id: "1",
        name: "Ramen",
        price: 45000,
        discount: 0,
        assignedMemberIds: [],
      },
    ];

    expect(
      validateBillItems(unassignedItem, VALID_MEMBERS, {
        requireMembers: false,
      }),
    ).toBeNull();
    expect(validateBillItems(unassignedItem, VALID_MEMBERS)).toEqual({
      code: "MISSING_MEMBERS",
      name: "Ramen",
    });
  });

  it("validates sub-item names while allowing Rp 0 add-ons", () => {
    const validZeroSub: BillItem[] = [
      {
        id: "1",
        name: "Nasi Goreng",
        price: 25000,
        discount: 0,
        subItems: [
          { id: "s1", name: "Telur", price: 5000 },
          { id: "s2", name: "Sambal", price: 0 },
        ],
        assignedMemberIds: ["m1"],
      },
    ];
    expect(validateBillItems(validZeroSub, VALID_MEMBERS)).toBeNull();

    const missingSubName: BillItem[] = [
      {
        id: "1",
        name: "Nasi Goreng",
        price: 25000,
        discount: 0,
        subItems: [{ id: "s1", name: "   ", price: 5000 }],
        assignedMemberIds: ["m1"],
      },
    ];
    expect(
      validateBillItems(missingSubName, VALID_MEMBERS, {
        requireMembers: false,
      }),
    ).toEqual({
      code: "MISSING_SUBITEM_NAME",
      itemName: "Nasi Goreng",
      subIndex: 1,
    });
  });

  it("returns INVALID_SHARES when custom shares do not add up (only when members are required)", () => {
    const items: BillItem[] = [
      {
        id: "1",
        name: "Rawon",
        price: 10000,
        discount: 0,
        shareMode: "percent",
        shares: { m1: 80, m2: 10 },
        assignedMemberIds: ["m1", "m2"],
      },
    ];
    expect(validateBillItems(items, VALID_MEMBERS)).toEqual({
      code: "INVALID_SHARES",
      name: "Rawon",
    });
    expect(
      validateBillItems(items, VALID_MEMBERS, { requireMembers: false }),
    ).toBeNull();

    const fixed: BillItem[] = [
      { ...items[0], shares: { m1: 80, m2: 20 } },
    ];
    expect(validateBillItems(fixed, VALID_MEMBERS)).toBeNull();
  });
});
