'use client';

import React, { forwardRef, ReactNode } from 'react';

interface PageTransitionProps {
  children: ReactNode;
  stepKey: number | string;
  direction?: 1 | -1;
}

/**
 * Reusable plain-CSS horizontal push/pop wizard step transition wrapper.
 * Uses `animation-fill-mode: backwards` so no lingering transform breaks child `position: sticky`.
 */
export const PageTransition = forwardRef<HTMLDivElement, PageTransitionProps>(
  ({ children, stepKey, direction = 1 }, ref) => {
    const animClass = direction >= 0 ? 'anim-page-forward' : 'anim-page-backward';

    return (
      <div
        ref={ref}
        data-step={stepKey}
        className={`${animClass} flex-1 flex flex-col w-full bg-[#FAF8F6]`}
      >
        {children}
      </div>
    );
  }
);

PageTransition.displayName = 'PageTransition';
