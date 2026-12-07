import React from 'react';
import { Download, MessageSquare, RotateCcw, Share2 } from 'lucide-react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { Navbar } from '../../../shared/components/Navbar';
import { formatBillDate, formatRupiah } from '../../../shared/utils/formatCurrency';

interface SummaryHeroHeaderProps {
  billName: string;
  confirmedAt: number | null;
  grandTotal: number;
  isExporting: boolean;
  onShareWhatsapp: () => void;
  onSharePng: () => void;
  onDownloadPng: () => void;
  onRequestNewBill: () => void;
}

/**
 * Flat fintech rounded-bottom Hero Header for the Summary Screen.
 * Strictly follows DESIGN.md Section 5.1 (solid bg-orange-600, zero gradients, 4 squircle actions).
 */
export const SummaryHeroHeader: React.FC<SummaryHeroHeaderProps> = ({
  billName,
  confirmedAt,
  grandTotal,
  isExporting,
  onShareWhatsapp,
  onSharePng,
  onDownloadPng,
  onRequestNewBill,
}) => {
  const { language, t } = useLanguage();
  const formattedDate = formatBillDate(confirmedAt, language);

  const quickActions = [
    {
      id: 'whatsapp',
      label: t.summary.actionWhatsapp,
      icon: <MessageSquare className="size-5 text-white" strokeWidth={1.75} />,
      onClick: onShareWhatsapp,
      disabled: false,
    },
    {
      id: 'share-png',
      label: t.summary.actionSharePng,
      icon: <Share2 className="size-5 text-white" strokeWidth={1.75} />,
      onClick: onSharePng,
      disabled: isExporting,
    },
    {
      id: 'download-png',
      label: t.summary.actionDownload,
      icon: <Download className="size-5 text-white" strokeWidth={1.75} />,
      onClick: onDownloadPng,
      disabled: isExporting,
    },
    {
      id: 'new-bill',
      label: t.summary.actionNewBill,
      icon: <RotateCcw className="size-5 text-white" strokeWidth={1.75} />,
      onClick: onRequestNewBill,
      disabled: false,
    },
  ];

  return (
    <div className="bg-orange-600 text-white rounded-b-[28px] px-4 pt-3 pb-6">
      <Navbar variant="onBrand" />

      {/* Bill Title & Date */}
      <div className="mt-4 text-center space-y-1">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[11px] font-semibold tracking-wide text-orange-50 max-w-full">
          <span className="truncate">{billName.trim()}</span>
          <span aria-hidden="true" className="opacity-60">
            •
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

      {/* 4 Equal-Width Squircle Quick Action Tiles */}
      <div className="mt-6 grid grid-cols-4 gap-2">
        {quickActions.map((action) => (
          <button
            key={action.id}
            type="button"
            disabled={action.disabled}
            onClick={action.onClick}
            className="flex flex-col items-center gap-1.5 group cursor-pointer disabled:opacity-50 disabled:cursor-wait"
          >
            <span className="size-13 rounded-2xl bg-white/15 group-hover:bg-white/25 group-active:scale-[0.97] transition-all duration-150 flex items-center justify-center">
              {action.icon}
            </span>
            <span className="text-[11px] font-medium text-orange-50 text-center leading-tight">
              {action.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
