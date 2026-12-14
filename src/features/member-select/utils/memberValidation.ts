import { Member } from "../../../shared/types/bill.types";
import { generateId } from "../../../shared/utils/id";

export type MemberNameValidationError = "REQUIRED" | "DUPLICATE" | null;

export function isDuplicateMemberName(
  candidate: string,
  members: Member[],
  ignoreId?: string,
): boolean {
  const normalized = candidate.trim().toLowerCase();
  return members.some(
    (m) => m.id !== ignoreId && m.name.trim().toLowerCase() === normalized,
  );
}

export function validateMemberName(
  candidate: string,
  members: Member[],
  ignoreId?: string,
): { trimmed: string; error: MemberNameValidationError } {
  const trimmed = candidate.trim();
  if (!trimmed) {
    return { trimmed, error: "REQUIRED" };
  }
  if (isDuplicateMemberName(trimmed, members, ignoreId)) {
    return { trimmed, error: "DUPLICATE" };
  }
  return { trimmed, error: null };
}

export function createMember(name: string): Member {
  return {
    id: generateId("member"),
    name: name.trim(),
  };
}
