"use client";

import React from "react";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import { X } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { NominalInput } from "@/shared/components";
import { CustomComponent } from "@/shared/types/bill.types";
import {
  CUSTOM_COMPONENT_LABEL_MAX_LENGTH,
  DELETE_CUSTOM_ICON_SX,
} from "@/features/split-calculator/constants/splitConfig";

interface CustomComponentCardProps {
  component: CustomComponent;
  onUpdate: (id: string, patch: Partial<CustomComponent>) => void;
  onRemove: (id: string) => void;
}

/**
 * Editable custom fee row molecule inside ExtraComponentsAccordion.
 */
export const CustomComponentCard: React.FC<CustomComponentCardProps> =
  React.memo(({ component, onUpdate, onRemove }) => {
    const { t } = useLanguage();

    return (
      <div className="anim-enter-item bg-white rounded-2xl p-5 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5">
        <div className="flex items-center gap-2">
          <TextField
            fullWidth
            size="small"
            value={component.label}
            onChange={(e) => onUpdate(component.id, { label: e.target.value })}
            placeholder={t.splitCalculator.customComponentPlaceholder}
            slotProps={{
              htmlInput: {
                maxLength: CUSTOM_COMPONENT_LABEL_MAX_LENGTH,
                "aria-label": t.splitCalculator.customComponentPlaceholder,
              },
            }}
          />
          <IconButton
            onClick={() => onRemove(component.id)}
            aria-label={t.common.delete}
            sx={DELETE_CUSTOM_ICON_SX}
          >
            <X className="size-4" strokeWidth={2} />
          </IconButton>
        </div>

        <div className="pt-2.5 px-0.5 pb-1 border-t border-zinc-100">
          <NominalInput
            id={`component-custom-${component.id}`}
            value={component.amount}
            onChange={(amount) => onUpdate(component.id, { amount })}
            ariaLabel={
              component.label || t.splitCalculator.customComponentPlaceholder
            }
            compact
          />
        </div>
      </div>
    );
  });

CustomComponentCard.displayName = "CustomComponentCard";
