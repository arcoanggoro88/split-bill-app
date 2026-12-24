import { BillItem, ItemShareMode } from "../../../shared/types/bill.types";
import { getBillItemNetPrice } from "./billItemFactory";

/** Max tolerated gap when checking that custom shares add up (percent points or Rp). */
export const SHARE_TOLERANCE = 0.01;

type ShareItem = Pick<
  BillItem,
  "price" | "discount" | "subItems" | "shareMode" | "shares"
>;

/** Patch that returns an item to the default equal split. */
export const EQUAL_SHARES_RESET: {
  shareMode: ItemShareMode;
  shares: undefined;
} = {
  shareMode: "equal",
  shares: undefined,
};

export function isCustomShareMode(
  mode?: ItemShareMode,
): mode is "percent" | "amount" {
  return mode === "percent" || mode === "amount";
}

function safeShare(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

/**
 * Resolves how much of an item's net price each assigned member pays.
 * Falls back to an equal split when the mode is "equal", shares are missing,
 * or fewer than two members share the item.
 */
export function resolveItemShareAmounts(
  net: number,
  assignedIds: string[],
  shareMode?: ItemShareMode,
  shares?: Record<string, number>,
): Record<string, number> {
  const result: Record<string, number> = {};
  if (assignedIds.length === 0) return result;

  if (assignedIds.length > 1 && shares && shareMode === "percent") {
    for (const id of assignedIds) {
      result[id] = (net * safeShare(shares[id])) / 100;
    }
    return result;
  }

  if (assignedIds.length > 1 && shares && shareMode === "amount") {
    for (const id of assignedIds) {
      result[id] = safeShare(shares[id]);
    }
    return result;
  }

  const each = net / assignedIds.length;
  for (const id of assignedIds) {
    result[id] = each;
  }
  return result;
}

/** Target total the member shares must add up to: 100 for percent, net Rp for amount. */
export function getItemShareTarget(mode: ItemShareMode, net: number): number {
  return mode === "percent" ? 100 : net;
}

export function isItemSharesValid(
  item: ShareItem,
  assignedIds: string[],
): boolean {
  if (!isCustomShareMode(item.shareMode) || assignedIds.length < 2) {
    return true;
  }
  const net = getBillItemNetPrice(item);
  const sum = assignedIds.reduce(
    (acc, id) => acc + safeShare(item.shares?.[id]),
    0,
  );
  return (
    Math.abs(sum - getItemShareTarget(item.shareMode, net)) <= SHARE_TOLERANCE
  );
}

/**
 * Converts the current shares into another mode while keeping each member's
 * Rp amount unchanged (equal -> percent, percent -> amount, and so on).
 */
export function convertItemShares(
  net: number,
  assignedIds: string[],
  fromMode: ItemShareMode | undefined,
  fromShares: Record<string, number> | undefined,
  toMode: ItemShareMode,
): Record<string, number> {
  if (toMode === "equal" || assignedIds.length === 0) return {};
  const amounts = resolveItemShareAmounts(
    net,
    assignedIds,
    fromMode,
    fromShares,
  );
  const result: Record<string, number> = {};
  for (const id of assignedIds) {
    if (toMode === "percent") {
      result[id] = net > 0 ? (amounts[id] / net) * 100 : 100 / assignedIds.length;
    } else {
      result[id] = amounts[id];
    }
  }
  return result;
}

/** Drops custom shares when a removed member was part of them. */
export function removeMemberFromItemShares<
  T extends Pick<BillItem, "shareMode" | "shares">,
>(item: T, memberId: string): T {
  if (item.shares && memberId in item.shares) {
    return { ...item, ...EQUAL_SHARES_RESET };
  }
  return item;
}

