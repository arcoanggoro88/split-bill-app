import React from "react";

/**
 * Pure decorative viewfinder corner framing guides atom.
 */
export const ViewfinderCornerGuides: React.FC = () => {
  return (
    <div className="pointer-events-none absolute inset-4" aria-hidden="true">
      <span className="absolute top-0 left-0 size-6 border-t-2 border-l-2 border-orange-500 rounded-tl-md" />
      <span className="absolute top-0 right-0 size-6 border-t-2 border-r-2 border-orange-500 rounded-tr-md" />
      <span className="absolute bottom-0 left-0 size-6 border-b-2 border-l-2 border-orange-500 rounded-bl-md" />
      <span className="absolute bottom-0 right-0 size-6 border-b-2 border-r-2 border-orange-500 rounded-br-md" />
    </div>
  );
};
