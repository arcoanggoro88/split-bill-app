import React, { useState } from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import { ChevronDown, Users } from 'lucide-react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { SplitCalculationResult } from '../../../shared/types/bill.types';
import { formatRupiah } from '../../../shared/utils/formatCurrency';

interface EqualSplitViewProps {
  calculation: SplitCalculationResult;
}

/**
 * Equal Split mode view (PRD Section 4.4.1).
 * Hides itemized inputs and receipt component cards; provides a collapsible
 * per-member preview accordion showing exact unrounded equal shares when expanded.
 */
export const EqualSplitView: React.FC<EqualSplitViewProps> = ({ calculation }) => {
  const { t } = useLanguage();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const memberCount = calculation.memberBreakdowns.length;
  const perPerson = memberCount > 0 ? calculation.grandTotal / memberCount : 0;

  return (
    <div className="space-y-3">
      {/* Formula Summary Card */}
      <section className="bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Users className="size-4" strokeWidth={1.75} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-zinc-900">
              {t.splitCalculator.equalSummaryTitle}
            </h2>
            <p className="text-xs text-zinc-500">
              {t.splitCalculator.equalSummaryDesc(
                formatRupiah(calculation.grandTotal),
                memberCount
              )}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#FAF8F6] border border-zinc-200/70 px-3 py-2.5 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-600">
            {t.splitCalculator.perPersonLabel}
          </span>
          <span className="text-base font-bold text-orange-600 tabular-nums">
            {formatRupiah(perPerson)}
          </span>
        </div>
      </section>

      {/* Collapsible Per-Member Preview Accordion */}
      <Accordion
        expanded={isPreviewOpen}
        onChange={(_, expanded) => setIsPreviewOpen(expanded)}
      >
        <AccordionSummary
          expandIcon={<ChevronDown className="size-4 text-zinc-500" strokeWidth={2} />}
          aria-controls="equal-preview-panel"
          id="equal-preview-header"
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
            <span className="text-xs font-semibold text-zinc-500 tabular-nums shrink-0">
              {memberCount} {memberCount === 1 ? t.common.person : t.common.people}
            </span>
          </div>
        </AccordionSummary>

        <AccordionDetails
          id="equal-preview-panel"
          sx={{ backgroundColor: '#FAF8F6' }}
        >
          <ul className="space-y-2">
            {calculation.memberBreakdowns.map((member) => (
              <li
                key={member.memberId}
                className="bg-white rounded-2xl p-3 border border-zinc-200/80 flex items-center gap-3"
              >
                <div className="size-9 rounded-full bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold flex items-center justify-center shrink-0 select-none">
                  {member.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-zinc-900 truncate">
                    {member.memberName}
                  </p>
                  <p className="text-xs text-zinc-500 tabular-nums">
                    {t.splitCalculator.equalShareSub(memberCount)} •{' '}
                    {formatRupiah(calculation.grandTotal)} ÷ {memberCount}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[15px] font-bold text-zinc-900 tabular-nums">
                    {formatRupiah(member.finalTotal)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </AccordionDetails>
      </Accordion>
    </div>
  );
};
