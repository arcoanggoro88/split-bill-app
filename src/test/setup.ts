import '@testing-library/jest-dom/vitest';
import React from 'react';
import { vi } from 'vitest';
import { MotionGlobalConfig } from 'motion/react';

MotionGlobalConfig.skipAnimations = true;

// In jsdom tests, AnimatePresence's async frame-based exit leaves `inert` nodes
// mounted across synchronous `fireEvent` steps. Stubbing AnimatePresence and
// motion primitives in the test environment keeps transitions synchronous and
// eliminates React `act(...)` warnings while preserving all DOM props/roles.
vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>();

  const MOTION_PROPS = new Set([
    'initial',
    'animate',
    'exit',
    'variants',
    'custom',
    'transition',
    'whileTap',
    'whileHover',
    'whileFocus',
    'whileInView',
    'layout',
    'layoutId',
    'viewport',
    'onAnimationComplete',
  ]);

  const stripMotionProps = (props: Record<string, unknown>) => {
    const clean: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(props)) {
      if (!MOTION_PROPS.has(key)) {
        clean[key] = value;
      }
    }
    return clean;
  };

  const componentCache = new Map<string, React.ForwardRefExoticComponent<Record<string, unknown> & React.RefAttributes<HTMLElement>>>();

  const motionProxy = new Proxy(
    {},
    {
      get(_target, tag: string) {
        let cached = componentCache.get(tag);
        if (!cached) {
          const Component = React.forwardRef<HTMLElement, Record<string, unknown>>(
            ({ children, ...rest }, ref) =>
              React.createElement(
                tag,
                { ...stripMotionProps(rest), ref },
                children as React.ReactNode
              )
          );
          Component.displayName = `motion.${tag}`;
          componentCache.set(tag, Component);
          cached = Component;
        }
        return cached;
      },
    }
  );

  const AnimatePresence: React.FC<{ children?: React.ReactNode }> = ({ children }) =>
    React.createElement(React.Fragment, null, children);

  const MotionConfig: React.FC<{ children?: React.ReactNode }> = ({ children }) =>
    React.createElement(React.Fragment, null, children);

  return {
    ...actual,
    motion: motionProxy,
    AnimatePresence,
    MotionConfig,
    useIsPresent: () => true,
  };
});
