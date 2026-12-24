import { BillItem, BillSubItem } from "../../../shared/types/bill.types";
import { generateId } from "../../../shared/utils/id";

export function createEmptySubItem(): BillSubItem {
  return {
    id: generateId("sub"),
    name: "",
    price: 0,
  };
}

export function createEmptyItem(defaultMemberIds: string[]): BillItem {
  return {
    id: generateId("item"),
    name: "",
    price: 0,
    discount: 0,
    subItems: [],
    assignedMemberIds: [...defaultMemberIds],
  };
}

export function getSubItemsTotal(subItems?: BillSubItem[]): number {
  if (!Array.isArray(subItems) || subItems.length === 0) return 0;
  return subItems.reduce((sum, sub) => {
    const safePrice =
      Number.isFinite(sub.price) && sub.price > 0 ? sub.price : 0;
    return sum + safePrice;
  }, 0);
}

export function getBillItemGrossPrice(
  item: Pick<BillItem, "price" | "subItems">,
): number {
  const basePrice =
    Number.isFinite(item.price) && item.price > 0 ? item.price : 0;
  return basePrice + getSubItemsTotal(item.subItems);
}

export function getBillItemNetPrice(
  item: Pick<BillItem, "price" | "discount" | "subItems">,
): number {
  const discount =
    Number.isFinite(item.discount) && item.discount > 0 ? item.discount : 0;
  return Math.max(0, getBillItemGrossPrice(item) - discount);
}
