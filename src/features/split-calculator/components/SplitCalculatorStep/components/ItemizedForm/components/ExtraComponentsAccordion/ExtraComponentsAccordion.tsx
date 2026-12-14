"use client";

import React, { useCallback } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Switch from "@mui/material/Switch";
import {
  ChevronDown,
  ConciergeBell,
  Landmark,
  PlusCircle,
  Tag,
  Truck,
} from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { DashedAddButton } from "@/shared/components";
import { CustomComponent, ReceiptComponents } from "@/shared/types/bill.types";
import { ACCORDION_DETAILS_BG_SX } from "@/features/split-calculator/constants/splitConfig";
import {
  createCustomComponent,
  hasAnyExtraComponentEnabled,
} from "@/features/split-calculator/utils/receiptComponents";
import { ComponentCard, CustomComponentCard } from "./components";

interface ExtraComponentsAccordionProps {
  components: ReceiptComponents;
  onUpdateComponents: (
    updater: (prev: ReceiptComponents) => ReceiptComponents,
  ) => void;
}

type StandardFeeKey =
  | "tax"
  | "serviceFee"
  | "globalDiscount"
  | "deliveryFee";

const STANDARD_FEE_SPECS: ReadonlyArray<{
  key: StandardFeeKey;
  inputId: string;
  icon: React.ReactNode;
  titleKey:
    | "taxTitle"
    | "serviceTitle"
    | "globalDiscountTitle"
    | "deliveryFeeLabel";
  descKey:
    | "taxDesc"
    | "serviceDesc"
    | "globalDiscountDesc"
    | "deliveryFeeDesc";
}> = [
  {
    key: "tax",
    inputId: "component-tax-input",
    icon: <Landmark className="size-5" strokeWidth={1.75} />,
    titleKey: "taxTitle",
    descKey: "taxDesc",
  },
  {
    key: "serviceFee",
    inputId: "component-service-input",
    icon: <ConciergeBell className="size-5" strokeWidth={1.75} />,
    titleKey: "serviceTitle",
    descKey: "serviceDesc",
  },
  {
    key: "globalDiscount",
    inputId: "component-discount-input",
    icon: <Tag className="size-5" strokeWidth={1.75} />,
    titleKey: "globalDiscountTitle",
    descKey: "globalDiscountDesc",
  },
  {
    key: "deliveryFee",
    inputId: "component-delivery-input",
    icon: <Truck className="size-5" strokeWidth={1.75} />,
    titleKey: "deliveryFeeLabel",
    descKey: "deliveryFeeDesc",
  },
];

/**
 * Collapsible master extra-components accordion organism parameterized over standard fees
 * and custom receipt fee cards.
 */
export const ExtraComponentsAccordion: React.FC<ExtraComponentsAccordionProps> =
  React.memo(({ components, onUpdateComponents }) => {
    const { t } = useLanguage();
    const isExtraOpen =
      components.extraComponentsEnabled ??
      hasAnyExtraComponentEnabled(components);

    const setExtraOpen = useCallback(
      (expanded: boolean) => {
        onUpdateComponents((prev) => ({
          ...prev,
          extraComponentsEnabled: expanded,
        }));
      },
      [onUpdateComponents],
    );

    const handleToggleFee = useCallback(
      (key: StandardFeeKey, enabled: boolean) => {
        onUpdateComponents((prev) => ({
          ...prev,
          [key]: { ...prev[key], enabled },
        }));
      },
      [onUpdateComponents],
    );

    const handleFeeAmountChange = useCallback(
      (key: StandardFeeKey, amount: number) => {
        onUpdateComponents((prev) => ({
          ...prev,
          [key]: { ...prev[key], amount },
        }));
      },
      [onUpdateComponents],
    );

    const handleAddCustom = useCallback(() => {
      const newComp = createCustomComponent();
      onUpdateComponents((prev) => ({
        ...prev,
        customComponents: [...prev.customComponents, newComp],
      }));
    }, [onUpdateComponents]);

    const handleUpdateCustom = useCallback(
      (id: string, patch: Partial<CustomComponent>) => {
        onUpdateComponents((prev) => ({
          ...prev,
          customComponents: prev.customComponents.map((comp) =>
            comp.id === id ? { ...comp, ...patch } : comp,
          ),
        }));
      },
      [onUpdateComponents],
    );

    const handleRemoveCustom = useCallback(
      (id: string) => {
        onUpdateComponents((prev) => ({
          ...prev,
          customComponents: prev.customComponents.filter(
            (comp) => comp.id !== id,
          ),
        }));
      },
      [onUpdateComponents],
    );

    return (
      <Accordion
        expanded={isExtraOpen}
        onChange={(_, expanded) => setExtraOpen(expanded)}
      >
        <AccordionSummary
          expandIcon={
            <ChevronDown className="size-4 text-zinc-500" strokeWidth={2} />
          }
          aria-controls="extra-components-panel"
          id="extra-components-header"
        >
          <div className="flex items-center justify-between gap-2.5 w-full pr-1.5 min-w-0">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div
                className={`size-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  isExtraOpen
                    ? "bg-orange-50 text-orange-600"
                    : "bg-zinc-100 text-zinc-500"
                }`}
              >
                <PlusCircle className="size-4.5" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold text-zinc-900 truncate">
                  {t.splitCalculator.receiptComponentsTitle}
                </h2>
                <p className="text-xs text-zinc-500 truncate mt-0.5">
                  {isExtraOpen
                    ? t.splitCalculator.extraComponentsEnabledHint
                    : t.splitCalculator.extraComponentsDisabledHint}
                </p>
              </div>
            </div>

            <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
              <Switch
                checked={isExtraOpen}
                onChange={(_, checked) => setExtraOpen(checked)}
                slotProps={{
                  input: {
                    "aria-label": t.splitCalculator.receiptComponentsTitle,
                  },
                }}
              />
            </div>
          </div>
        </AccordionSummary>

        <AccordionDetails
          id="extra-components-panel"
          sx={ACCORDION_DETAILS_BG_SX}
        >
          <div className="space-y-3">
            {STANDARD_FEE_SPECS.map((spec) => (
              <ComponentCard
                key={spec.key}
                icon={spec.icon}
                title={t.splitCalculator[spec.titleKey]}
                description={t.splitCalculator[spec.descKey]}
                enabled={components[spec.key].enabled}
                amount={components[spec.key].amount}
                inputId={spec.inputId}
                onToggle={(enabled) => handleToggleFee(spec.key, enabled)}
                onAmountChange={(amount) =>
                  handleFeeAmountChange(spec.key, amount)
                }
              />
            ))}

            {components.customComponents.map((comp) => (
              <CustomComponentCard
                key={comp.id}
                component={comp}
                onUpdate={handleUpdateCustom}
                onRemove={handleRemoveCustom}
              />
            ))}

            <DashedAddButton
              label={t.splitCalculator.addCustomButton}
              onClick={handleAddCustom}
            />
          </div>
        </AccordionDetails>
      </Accordion>
    );
  });

ExtraComponentsAccordion.displayName = "ExtraComponentsAccordion";
