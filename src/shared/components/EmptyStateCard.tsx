import React from "react";

interface EmptyStateCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

/**
 * Reusable dashed empty-state card molecule shared across members, bills, and items.
 */
export const EmptyStateCard: React.FC<EmptyStateCardProps> = React.memo(
  ({ icon, title, description }) => {
    return (
      <div className="bg-white rounded-2xl p-6 border border-dashed border-zinc-300 text-center space-y-2">
        <div className="size-10 rounded-full bg-zinc-100 text-zinc-400 flex items-center justify-center mx-auto">
          {icon}
        </div>
        <p className="text-sm font-medium text-zinc-800">{title}</p>
        <p className="text-xs text-zinc-500 max-w-[260px] mx-auto">
          {description}
        </p>
      </div>
    );
  },
);

EmptyStateCard.displayName = "EmptyStateCard";
