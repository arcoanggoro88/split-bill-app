'use client';

import React, { useState } from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import { AlertCircle, Check, ChevronDown, Users } from 'lucide-react';
import { useLanguage } from '../../../app/providers/LanguageProvider';
import { Member, SplitCalculationResult } from '../../../shared/types/bill.types';
import { formatRupiah, getMemberInitials } from '../../../shared/utils/formatCurrency';

interface EqualSplitViewProps {
  members: Member[];
  assignedMemberIds: string[];
  calculation: SplitCalculationResult;
  showValidation: boolean;
  onToggleMember: (memberId: string) => void;
  onToggleAllMembers: () => void;
}

/**
 * Quick Split ("Bagi Langsung") view where users can split across all
 * or only selected participating members, with exact unrounded division.
 */
export const EqualSplitView: React.FC<EqualSplitViewProps> = ({
  members,
  assignedMemberIds,
  calculation,
  showValidation,
  onToggleMember,
  onToggleAllMembers,
}) => {
  const { t } = useLanguage();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const selectedSet = new Set(assignedMemberIds);
  const selectedCount = members.filter((m) => selectedSet.has(m.id)).length;
  const allSelected = members.length > 0 && selectedCount === members.length;
  const perPerson = selectedCount > 0 ? calculation.grandTotal / selectedCount : 0;
  const hasSelectionError = showValidation && selectedCount === 0;

  return (
    <div className="space-y-3">
      {/* Selectable Members Card */}
      <section
        className={`bg-white rounded-2xl p-4 border shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3 ${
          hasSelectionError ? 'border-red-300' : 'border-zinc-200/80'
        }`}
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Users className="size-4" strokeWidth={1.75} />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-zinc-900">
                {t.splitCalculator.equalSummaryTitle}
              </h2>
              <p className="text-xs text-zinc-500 leading-relaxed">
                {t.splitCalculator.equalSummaryDesc(
                  formatRupiah(calculation.referenceTotal),
                  selectedCount
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleAllMembers}
            className={`min-h-[34px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors duration-150 cursor-pointer ${
              allSelected
                ? 'bg-orange-600 text-white border-orange-600'
                : 'bg-[#FAF8F6] text-zinc-600 border-zinc-200/80 hover:bg-zinc-100'
            }`}
          >
            {allSelected && <Check className="size-3.5" strokeWidth={2.5} />}
            <span>{t.splitCalculator.selectAll}</span>
          </button>
        </div>

        {/* Participant Member Chips */}
        <div className="flex flex-wrap gap-1.5">
          {members.map((member) => {
            const isSelected = selectedSet.has(member.id);
            const initials = getMemberInitials(member.name);
            return (
              <button
                key={member.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onToggleMember(member.id)}
                className={`min-h-[44px] pl-2 pr-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-orange-50 text-orange-700 border-orange-300'
                    : 'bg-[#FAF8F6] text-zinc-600 border-zinc-200/80 hover:bg-zinc-100'
                }`}
              >
                <span
                  className={`size-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-orange-600 text-white'
                      : 'bg-zinc-200 text-zinc-700'
                  }`}
                >
                  {isSelected ? <Check className="size-3" strokeWidth={2.5} /> : initials}
                </span>
                <span>{member.name}</span>
              </button>
            );
          })}
        </div>

        {hasSelectionError && (
          <p
            role="alert"
            className="text-xs text-red-600 flex items-center gap-1.5 font-medium"
          >
            <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
            <span>{t.splitCalculator.validationEqualNoMembers}</span>
          </p>
        )}

        {/* Per Selected Member Result Box */}
        <div className="rounded-xl bg-[#FAF8F6] border border-zinc-200/70 px-3 py-2.5 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-600">
            {t.splitCalculator.perPersonLabel} ({selectedCount}/{members.length})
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
              {selectedCount}/{members.length}{' '}
              {members.length === 1 ? t.common.person : t.common.people}
            </span>
          </div>
        </AccordionSummary>

        <AccordionDetails
          id="equal-preview-panel"
          sx={{ backgroundColor: '#FAF8F6' }}
        >
          <ul className="space-y-2">
            {calculation.memberBreakdowns.map((member) => {
              const isParticipating = member.weight > 0;
              return (
                <li
                  key={member.memberId}
                  className={`bg-white rounded-2xl p-3 border border-zinc-200/80 flex items-center gap-3 transition-opacity ${
                    isParticipating ? '' : 'opacity-60'
                  }`}
                >
                  <div
                    className={`size-9 rounded-full border text-xs font-bold flex items-center justify-center shrink-0 select-none ${
                      isParticipating
                        ? 'bg-orange-50 border-orange-100 text-orange-700'
                        : 'bg-zinc-100 border-zinc-200 text-zinc-500'
                    }`}
                  >
                    {member.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-zinc-900 truncate">
                      {member.memberName}
                    </p>
                    <p className="text-xs text-zinc-500 tabular-nums">
                      {isParticipating
                        ? `${t.splitCalculator.equalShareSub(selectedCount)} - ${formatRupiah(
                            calculation.grandTotal
                          )} ÷ ${selectedCount}`
                        : t.splitCalculator.notParticipatingLabel}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[15px] font-bold text-zinc-900 tabular-nums">
                      {formatRupiah(member.finalTotal)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </AccordionDetails>
      </Accordion>
    </div>
  );
};
