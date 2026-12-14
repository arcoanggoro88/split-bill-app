"use client";

import React from "react";
import { PenLine, ScanLine } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { MethodChoiceCard } from "./components";

interface BillCreationMethodPickerProps {
  scanDisabled?: boolean;
  scanDisabledDesc?: string;
  onSelectManual: () => void;
  onSelectScan: () => void;
}

/**
 * Reusable organism presenting Manual Entry vs Scan Receipt options.
 */
export const BillCreationMethodPicker: React.FC<BillCreationMethodPickerProps> =
  React.memo(
    ({
      scanDisabled = false,
      scanDisabledDesc,
      onSelectManual,
      onSelectScan,
    }) => {
      const { t } = useLanguage();

      return (
        <div className="space-y-2.5">
          <MethodChoiceCard
            icon={<PenLine className="size-5" strokeWidth={1.75} />}
            title={t.billsList.manualEntryTitle}
            description={t.billsList.manualEntryDesc}
            onClick={onSelectManual}
          />
          <MethodChoiceCard
            icon={<ScanLine className="size-5" strokeWidth={1.75} />}
            title={t.billsList.scanReceiptTitle}
            description={
              scanDisabled
                ? (scanDisabledDesc ?? t.billsList.scanLimitDesc)
                : t.billsList.scanReceiptDesc
            }
            disabled={scanDisabled}
            disabledBadge={t.billsList.scanLimitBadge}
            onClick={onSelectScan}
          />
        </div>
      );
    },
  );

BillCreationMethodPicker.displayName = "BillCreationMethodPicker";
