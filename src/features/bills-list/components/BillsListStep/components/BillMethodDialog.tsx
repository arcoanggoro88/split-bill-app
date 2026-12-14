"use client";

import React, { useCallback } from "react";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import { X } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { DIALOG_CLOSE_ICON_SX } from "../../../constants/billsConfig";
import { BillCreationMethodPicker } from "./BillCreationMethodPicker";

interface BillMethodDialogProps {
  open: boolean;
  scanDisabled?: boolean;
  scanDisabledDesc?: string;
  onClose: () => void;
  onSelectManual: () => void;
  onSelectScan: () => void;
}

/**
 * Dialog organism for choosing how to add an additional bill (mounted on demand).
 */
export const BillMethodDialog: React.FC<BillMethodDialogProps> = React.memo(
  ({
    open,
    scanDisabled = false,
    scanDisabledDesc,
    onClose,
    onSelectManual,
    onSelectScan,
  }) => {
    const { t } = useLanguage();

    const handleManual = useCallback(() => {
      onClose();
      onSelectManual();
    }, [onClose, onSelectManual]);

    const handleScan = useCallback(() => {
      if (scanDisabled) return;
      onClose();
      onSelectScan();
    }, [onClose, onSelectScan, scanDisabled]);

    return (
      <Dialog
        open={open}
        onClose={onClose}
        aria-labelledby="choose-bill-method-title"
      >
        <div className="p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="choose-bill-method-title"
              className="text-base font-semibold text-zinc-900"
            >
              {t.billsList.chooseMethodTitle}
            </h2>
            <IconButton
              onClick={onClose}
              aria-label={t.common.close}
              size="small"
              sx={DIALOG_CLOSE_ICON_SX}
            >
              <X className="size-4" strokeWidth={2} />
            </IconButton>
          </div>

          <BillCreationMethodPicker
            scanDisabled={scanDisabled}
            scanDisabledDesc={scanDisabledDesc}
            onSelectManual={handleManual}
            onSelectScan={handleScan}
          />
        </div>
      </Dialog>
    );
  },
);

BillMethodDialog.displayName = "BillMethodDialog";
