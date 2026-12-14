import React from "react";

interface CollapseTransitionProps {
  open: boolean;
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}

/**
 * Reusable pure-CSS height collapse/expand container backed by CSS Grid transitions.
 * Server-Component-compatible; marks collapsed content `inert` and `aria-hidden`.
 */
export const CollapseTransition: React.FC<CollapseTransitionProps> = ({
  open,
  children,
  className,
  innerClassName,
}) => {
  return (
    <div
      className={`anim-collapse${className ? ` ${className}` : ""}`}
      data-open={open ? "true" : "false"}
      aria-hidden={!open}
      inert={!open}
    >
      <div
        className={`anim-collapse-inner${innerClassName ? ` ${innerClassName}` : ""}`}
      >
        {children}
      </div>
    </div>
  );
};
