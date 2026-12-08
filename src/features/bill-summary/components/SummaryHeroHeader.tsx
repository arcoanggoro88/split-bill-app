import React from 'react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { Navbar } from '../../../shared/components/Navbar';
import { formatBillDate, formatRupiah } from '../../../shared/utils/formatCurrency';

interface SummaryHeroHeaderProps {
  billName: string;
  confirmedAt: number | null;
  grandTotal: number;
}

/**
 * Flat fintech rounded-bottom Hero Header for the Summary Screen.
 * Strictly solid bg-orange-600 with zero gradients.
 */
export const SummaryHeroHeader: React.FC<SummaryHeroHeaderProps> = ({
  billName,
  confirmedAt,
  grandTotal,
}) => {
  const { language, t } = useLanguage();
  const formattedDate = formatBillDate(confirmedAt, language);

  return (
    <div className="bg-orange-600 text-white rounded-b-[28px] px-4 pt-3 pb-6">
      <Navbar variant="onBrand" />

      {/* Bill Title & Date */}
      <div className="mt-4 text-center space-y-1">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[11px] font-semibold tracking-wide text-orange-50 max-w-full">
          <span className="truncate">{billName.trim()}</span>
          <span aria-hidden="true" className="opacity-60">
            -
          </span>
          <span className="shrink-0 opacity-90">{formattedDate}</span>
        </div>

        <p className="pt-2 text-xs text-orange-100 font-medium">{t.summary.totalBillLabel}</p>

        <div className="flex items-baseline justify-center gap-2">
          <h1 className="text-[32px] leading-tight font-bold tracking-tight tabular-nums text-white">
            {formatRupiah(grandTotal)}
          </h1>
          <span className="text-xl font-semibold opacity-70">{t.common.idr}</span>
        </div>
      </div>
    </div>
  );
};
