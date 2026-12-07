import React from 'react';
import Switch from '@mui/material/Switch';
import { AnimatePresence, motion } from 'motion/react';
import { NominalInput } from '../../../shared/components/NominalInput';

interface ComponentCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  enabled: boolean;
  amount: number;
  onToggle: (enabled: boolean) => void;
  onAmountChange: (amount: number) => void;
  inputId: string;
  switchAriaLabel?: string;
}

/**
 * Reusable switchable fixed-nominal receipt component card (Tax, Service Fee, Global Discount).
 * Strictly follows DESIGN.md Section 5.3.
 */
export const ComponentCard: React.FC<ComponentCardProps> = ({
  icon,
  title,
  description,
  enabled,
  amount,
  onToggle,
  onAmountChange,
  inputId,
  switchAriaLabel,
}) => {
  return (
    <div className="bg-white rounded-2xl p-5 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors duration-150">
      <div className="flex items-start gap-3">
        <div className="size-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold text-zinc-900">{title}</h3>
          <p className="text-xs text-zinc-500 leading-relaxed mt-0.5">{description}</p>
        </div>
        <div className="min-w-[44px] min-h-[44px] -mr-1 -mt-1 flex items-center justify-end shrink-0">
          <Switch
            checked={enabled}
            onChange={(_, checked) => onToggle(checked)}
            slotProps={{
              input: {
                'aria-label': switchAriaLabel ?? title,
              },
            }}
          />
        </div>
      </div>

      <AnimatePresence initial={false}>
        {enabled && (
          <motion.div
            key="nominal-input"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-3 pt-3 px-0.5 pb-1 border-t border-zinc-100">
              <NominalInput
                id={inputId}
                value={amount}
                onChange={onAmountChange}
                ariaLabel={title}
                compact
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
