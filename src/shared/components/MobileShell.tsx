import React from "react";

interface MobileShellProps {
  children: React.ReactNode;
}

/**
 * Locked mobile-first viewport template (max-w-[450px] centered on warm desktop backdrop).
 * Pure Server Component (no client state/hooks) per DESIGN.md Section 4.
 */
export const MobileShell: React.FC<MobileShellProps> = ({ children }) => {
  return (
    <div className="min-h-dvh w-full bg-[#EFECE9] flex justify-center">
      <div className="w-full md:max-w-[450px] min-h-dvh bg-[#FAF8F6] md:border-x md:border-zinc-200/90 flex flex-col relative overflow-x-clip">
        {children}
      </div>
    </div>
  );
};
