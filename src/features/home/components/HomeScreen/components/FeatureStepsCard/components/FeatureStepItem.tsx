import React from "react";

interface FeatureStepItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

/**
 * Single onboarding step row molecule shown inside HomeScreen's feature card.
 */
export const FeatureStepItem: React.FC<FeatureStepItemProps> = React.memo(
  ({ icon, title, description }) => {
    return (
      <div className="flex items-start gap-3">
        <div className="size-9 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>
          <p className="text-xs text-zinc-500 leading-relaxed mt-0.5">
            {description}
          </p>
        </div>
      </div>
    );
  },
);

FeatureStepItem.displayName = "FeatureStepItem";
