import { forwardRef, ReactNode } from 'react';
import { motion, Variants } from 'motion/react';

interface PageTransitionProps {
  children: ReactNode;
  stepKey: number | string;
}

const nativeEase = [0.32, 0.72, 0, 1] as const;

const pageVariants: Variants = {
  enter: (dir: number) => ({
    x: dir >= 0 ? '100%' : '-25%',
    opacity: dir >= 0 ? 1 : 0.92,
    zIndex: dir >= 0 ? 20 : 10,
    boxShadow:
      dir >= 0
        ? '-8px 0 24px rgba(24, 24, 27, 0.08)'
        : '0 0 0 rgba(24, 24, 27, 0)',
  }),
  center: {
    x: '0%',
    opacity: 1,
    zIndex: 15,
    boxShadow: '0 0 0 rgba(24, 24, 27, 0)',
  },
  exit: (dir: number) => ({
    x: dir >= 0 ? '-25%' : '100%',
    opacity: dir >= 0 ? 0.92 : 1,
    zIndex: dir >= 0 ? 10 : 20,
    boxShadow:
      dir >= 0
        ? '0 0 0 rgba(24, 24, 27, 0)'
        : '-8px 0 24px rgba(24, 24, 27, 0.08)',
  }),
};

const pageTransition = {
  x: { duration: 0.38, ease: nativeEase },
  boxShadow: { duration: 0.38, ease: nativeEase },
  opacity: { duration: 0.34, ease: nativeEase },
};

/**
 * Native iOS/Android-style opaque push/pop stack transition wrapper.
 * Reads live `custom={navDirection}` from `<AnimatePresence>` context so exiting
 * screens reverse direction cleanly without mid-transition opacity flash.
 */
export const PageTransition = forwardRef<HTMLDivElement, PageTransitionProps>(
  ({ children, stepKey }, ref) => {
    return (
      <motion.div
        ref={ref}
        data-step={stepKey}
        variants={pageVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={pageTransition}
        className="flex-1 flex flex-col w-full bg-[#FAF8F6] will-change-transform"
      >
        {children}
      </motion.div>
    );
  }
);

PageTransition.displayName = 'PageTransition';
