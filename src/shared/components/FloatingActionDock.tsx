import React from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft } from 'lucide-react';
import { motion, useIsPresent } from 'motion/react';

interface FloatingActionDockProps {
  onBack?: () => void;
  backLabel?: string;
  primaryLabel: string;
  primaryIcon?: React.ReactNode;
  onPrimaryClick: () => void;
  primaryDisabled?: boolean;
  primaryVariant?: 'brand' | 'subtle';
}

/**
 * Floating bottom pill action dock for linear wizard navigation & primary CTA.
 * Portaled to document.body so ancestor page transition transforms never break `position: fixed`,
 * and guarded with `useIsPresent()` so exiting steps never show a duplicate dock.
 */
export const FloatingActionDock: React.FC<FloatingActionDockProps> = ({
  onBack,
  backLabel = 'Back',
  primaryLabel,
  primaryIcon,
  onPrimaryClick,
  primaryDisabled = false,
  primaryVariant = 'brand',
}) => {
  const isPresent = useIsPresent();

  if (!isPresent || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[418px] bg-white rounded-full p-1.5 border border-zinc-200/90 shadow-[0_8px_24px_rgba(24,24,27,0.08)] flex items-center gap-2 z-40">
      {onBack && (
        <motion.button
          type="button"
          onClick={onBack}
          aria-label={backLabel}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.12 }}
          className="size-11 rounded-full bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700 flex items-center justify-center shrink-0 transition-colors duration-150 cursor-pointer"
        >
          <ArrowLeft className="size-5" strokeWidth={1.75} />
        </motion.button>
      )}
      <motion.button
        type="button"
        onClick={onPrimaryClick}
        disabled={primaryDisabled}
        whileTap={primaryDisabled ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.12 }}
        className={`flex-1 h-11 px-5 rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
          primaryVariant === 'brand'
            ? 'bg-orange-600 hover:bg-orange-700 text-white'
            : 'bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200'
        }`}
      >
        <span>{primaryLabel}</span>
        {primaryIcon}
      </motion.button>
    </div>,
    document.body
  );
};
