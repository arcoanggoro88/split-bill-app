import { BillItem } from "../../../shared/types/bill.types";
import { generateId } from "../../../shared/utils/id";

export function createEmptyItem(defaultMemberIds: string[]): BillItem {
  return {
    id: generateId("item"),
    name: "",
    price: 0,
    discount: 0,
    assignedMemberIds: [...defaultMemberIds],
  };
}
