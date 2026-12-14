"use client";

import React, { useState } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import { ChevronDown, Users } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { MemberAvatar, MemberBreakdownRows } from "@/shared/components";
import { SplitCalculationResult } from "@/shared/types/bill.types";
import {
  formatRupiah,
  formatSharePercent,
  formatSignedRupiah,
} from "@/shared/utils/formatCurrency";
import { ACCORDION_DETAILS_BG_SX } from "../../../../../constants/splitConfig";

interface ItemizedLivePreviewAccordionProps {
  calculation: SplitCalculationResult;
}

/**
 * Collapsible live per-member itemized breakdown accordion organism.
 */
export const ItemizedLivePreviewAccordion: React.FC<ItemizedLivePreviewAccordionProps> =
  React.memo(({ calculation }) => {
    const { t } = useLanguage();
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

    return (
      <Accordion
        expanded={isPreviewOpen}
        onChange={(_, expanded) => setIsPreviewOpen(expanded)}
      >
        <AccordionSummary
          expandIcon={
            <ChevronDown className="size-4 text-zinc-500" strokeWidth={2} />
          }
          aria-controls="itemized-preview-panel"
          id="itemized-preview-header"
        >
          <div className="flex items-center justify-between gap-2.5 w-full pr-1.5 min-w-0">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="size-9 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <Users className="size-4.5" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold text-zinc-900 truncate">
                  {t.splitCalculator.livePreviewTitle}
                </h2>
                <p className="text-xs text-zinc-500 truncate mt-0.5">
                  {t.splitCalculator.previewCollapsedHint}
                </p>
              </div>
            </div>
            <span className="text-sm font-bold text-zinc-900 tabular-nums shrink-0">
              {formatRupiah(calculation.grandTotal)}
            </span>
          </div>
        </AccordionSummary>

        <AccordionDetails
          id="itemized-preview-panel"
          sx={ACCORDION_DETAILS_BG_SX}
        >
          <ul className="space-y-2.5">
            {calculation.memberBreakdowns.map((member) => (
              <li
                key={member.memberId}
                className="bg-white rounded-2xl p-3.5 border border-zinc-200/80"
              >
                <div className="flex items-center gap-3">
                  <MemberAvatar
                    name={member.memberName}
                    size="md"
                    tone="orange"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-zinc-900 truncate">
                      {member.memberName}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {member.itemShares.length > 0
                        ? t.summary.itemizedMeta(
                            member.itemShares.length,
                            formatSharePercent(member.weight),
                          )
                        : t.summary.noAssignedItems}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[15px] font-bold text-zinc-900 tabular-nums">
                      {formatRupiah(member.finalTotal)}
                    </p>
                    {member.globalDiscountShare > 0 && (
                      <p className="text-[11px] font-medium text-green-600 tabular-nums">
                        {formatSignedRupiah(-member.globalDiscountShare)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t border-zinc-100 mt-2.5 pt-2">
                  <MemberBreakdownRows breakdown={member} />
                </div>
              </li>
            ))}
          </ul>
        </AccordionDetails>
      </Accordion>
    );
  });

ItemizedLivePreviewAccordion.displayName = "ItemizedLivePreviewAccordion";
