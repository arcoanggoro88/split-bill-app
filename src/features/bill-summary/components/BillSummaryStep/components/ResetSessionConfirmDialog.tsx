"use client";

import React from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import { RotateCcw } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import {
  RESET_CANCEL_BUTTON_SX,
  RESET_CONFIRM_BUTTON_SX,
} from "../../../constants/summaryConfig";

interface ResetSessionConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * Confirmation dialog organism for wiping active bill storage and starting fresh.
 */
export const ResetSessionConfirmDialog: React.FC<ResetSessionConfirmDialogProps> =
  React.memo(({ open, onClose, onConfirm }) => {
    const { t } = useLanguage();

    return (
      <Dialog
        open={open}
        onClose={onClose}
        aria-labelledby="reset-bill-dialog-title"
      >
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="size-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <RotateCcw className="size-5" strokeWidth={1.75} />
            </div>
            <div>
              <h2
                id="reset-bill-dialog-title"
                className="text-base font-semibold text-zinc-900"
              >
                {t.summary.resetDialogTitle}
              </h2>
              <p className="text-xs text-zinc-500 leading-relaxed mt-1">
                {t.summary.resetDialogDesc}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              variant="text"
              onClick={onClose}
              sx={RESET_CANCEL_BUTTON_SX}
            >
              {t.common.cancel}
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={onConfirm}
              sx={RESET_CONFIRM_BUTTON_SX}
            >
              {t.summary.resetDialogConfirm}
            </Button>
          </div>
        </div>
      </Dialog>
    );
  });

ResetSessionConfirmDialog.displayName = "ResetSessionConfirmDialog";
