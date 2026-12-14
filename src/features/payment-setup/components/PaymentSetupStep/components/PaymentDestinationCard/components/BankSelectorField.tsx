"use client";

import React from "react";
import Chip from "@mui/material/Chip";
import TextField from "@mui/material/TextField";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { POPULAR_BANKS } from "@/shared/constants/paymentProviders";
import {
  BANK_CHIP_DEFAULT_SX,
  BANK_CHIP_SELECTED_SX,
  BANK_NAME_MAX_LENGTH,
} from "../../../../../constants/paymentLimits";

interface BankSelectorFieldProps {
  bankName: string;
  showError: boolean;
  ariaLabel: string;
  onChange: (value: string) => void;
}

/**
 * Bank preset chips + custom bank name input molecule.
 */
export const BankSelectorField: React.FC<BankSelectorFieldProps> = React.memo(
  ({ bankName, showError, ariaLabel, onChange }) => {
    const { t } = useLanguage();
    const normalizedBank = bankName.trim().toLowerCase();

    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_BANKS.map((bank) => {
            const bankSelected = normalizedBank === bank.toLowerCase();
            return (
              <Chip
                key={bank}
                label={bank}
                clickable
                size="small"
                color={bankSelected ? "primary" : "default"}
                variant={bankSelected ? "filled" : "outlined"}
                onClick={() => onChange(bank)}
                sx={bankSelected ? BANK_CHIP_SELECTED_SX : BANK_CHIP_DEFAULT_SX}
              />
            );
          })}
        </div>

        <TextField
          fullWidth
          size="small"
          value={bankName}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.billSetup.paymentBankNamePlaceholder}
          error={showError}
          helperText={
            showError ? t.billSetup.errorPaymentBankRequired : undefined
          }
          slotProps={{
            htmlInput: {
              maxLength: BANK_NAME_MAX_LENGTH,
              "aria-label": ariaLabel,
            },
          }}
        />
      </div>
    );
  },
);

BankSelectorField.displayName = "BankSelectorField";
