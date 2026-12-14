import {
  CustomComponent,
  ReceiptComponents,
} from "../../../shared/types/bill.types";
import { generateId } from "../../../shared/utils/id";

export function hasAnyExtraComponentEnabled(
  components: ReceiptComponents,
): boolean {
  return (
    components.tax.enabled ||
    components.serviceFee.enabled ||
    components.globalDiscount.enabled ||
    components.deliveryFee.enabled ||
    components.customComponents.some((c) => c.enabled)
  );
}

export function createCustomComponent(): CustomComponent {
  return {
    id: generateId("custom"),
    label: "",
    enabled: true,
    amount: 0,
  };
}
