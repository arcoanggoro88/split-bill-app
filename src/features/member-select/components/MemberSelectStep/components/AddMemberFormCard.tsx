"use client";

import React from "react";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import { Plus, Users } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import {
  ADD_MEMBER_BUTTON_SX,
  MAX_MEMBER_NAME_LENGTH,
} from "../../../constants/memberLimits";

interface AddMemberFormCardProps {
  name: string;
  inputError: string | null;
  onNameChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

/**
 * Form card organism for adding a new circle participant.
 */
export const AddMemberFormCard: React.FC<AddMemberFormCardProps> = React.memo(
  ({ name, inputError, onNameChange, onSubmit }) => {
    const { t } = useLanguage();

    return (
      <section className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Users className="size-4" strokeWidth={1.75} />
          </div>
          <h2 className="text-base font-semibold text-zinc-900">
            {t.memberSelect.addCardTitle}
          </h2>
        </div>

        <form onSubmit={onSubmit} className="space-y-1.5">
          <div className="flex items-start gap-2">
            <TextField
              fullWidth
              size="small"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder={t.memberSelect.namePlaceholder}
              error={Boolean(inputError)}
              helperText={inputError ?? undefined}
              slotProps={{
                htmlInput: {
                  maxLength: MAX_MEMBER_NAME_LENGTH,
                  "aria-label": t.memberSelect.addCardTitle,
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              color="primary"
              startIcon={<Plus className="size-4" strokeWidth={2.25} />}
              sx={ADD_MEMBER_BUTTON_SX}
            >
              {t.memberSelect.addButton}
            </Button>
          </div>
        </form>
      </section>
    );
  },
);

AddMemberFormCard.displayName = "AddMemberFormCard";
