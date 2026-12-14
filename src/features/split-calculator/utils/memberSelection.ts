import { Member } from "../../../shared/types/bill.types";

export function filterValidMemberIds(
  assignedIds: string[] | undefined,
  members: Member[],
  validMemberIdSet: Set<string>,
  fallbackToAll = false,
): string[] {
  if (assignedIds === undefined) {
    return fallbackToAll ? members.map((m) => m.id) : [];
  }
  return assignedIds.filter((id) => validMemberIdSet.has(id));
}

export function toggleMemberId(currentIds: string[], memberId: string): string[] {
  return currentIds.includes(memberId)
    ? currentIds.filter((id) => id !== memberId)
    : [...currentIds, memberId];
}

export function toggleAllMemberIds(
  currentIds: string[],
  members: Member[],
): string[] {
  const allIds = members.map((m) => m.id);
  const selectedSet = new Set(currentIds);
  const allSelected =
    allIds.length > 0 && allIds.every((id) => selectedSet.has(id));
  return allSelected ? [] : allIds;
}
