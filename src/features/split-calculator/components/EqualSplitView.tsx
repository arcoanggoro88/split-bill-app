import React from 'react';
import { Users } from 'lucide-react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { SplitCalculationResult } from '../../../shared/types/bill.types';
import { formatRupiah } from '../../../shared/utils/formatCurrency';

interface EqualSplitViewProps {
  calculation: SplitCalculationResult;
}

/**
 * Equal Split mode view (PRD Section 4.4.1).
 * Hides itemized inputs and receipt component cards; immediately previews exact unrounded shares.
 */
export const EqualSplitView: React.FC<EqualSplitViewProps> = ({ calculation }) => {
  const { t } = useLanguage();
  const memberCount = calculation.memberBreakdowns.length;
  const perPerson = memberCount > 0 ? calculation.grandTotal / memberCount : 0;

  return (
    <div className="space-y-3">
      {/* Formula Summary Card */}
      <section className="bg-white rounded-2xl p-3.5 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Users className="size-4" strokeWidth={1.75} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-zinc-900">
              {t.splitCalculator.equalSummaryTitle}
            </h2>
            <p className="text-xs text-zinc-500 truncate">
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

      {/* Per-Member Preview Rows */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold tracking-tight text-zinc-900">
            {t.splitCalculator.livePreviewTitle}
          </h2>
          <span className="text-xs font-semibold text-zinc-500 tabular-nums">
            {memberCount} {memberCount === 1 ? t.common.person : t.common.people}
          </span>
        </div>

        <ul className="space-y-2">
          {calculation.memberBreakdowns.map((member) => (
            <li
              key={member.memberId}
              className="bg-white rounded-2xl p-3 border border-zinc-200/80 flex items-center gap-3"
            >
              <div className="size-10 rounded-full bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold flex items-center justify-center shrink-0 select-none">
                {member.initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-zinc-900 truncate">
                  {member.memberName}
                </p>
                <p className="text-xs text-zinc-500">
                  {t.splitCalculator.equalShareSub(memberCount)}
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
      </section>
    </div>
  );
};
