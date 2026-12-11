"use client";

import React, { useEffect, useId, useState } from "react";
import Dialog from "@mui/material/Dialog";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import { useLanguage } from "../../app/providers/LanguageProvider";

interface ReceiptFullscreenModalProps {
  open: boolean;
  imageSrc: string;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

const ZOOM_STEPS = [1, 1.5, 2, 2.5] as const;

/**
 * Edge-to-edge full-screen receipt viewer with zoom controls so users can inspect
 * receipt line items and totals clearly without leaving their draft.
 */
export const ReceiptFullscreenModal: React.FC<ReceiptFullscreenModalProps> = ({
  open,
  imageSrc,
  title,
  subtitle,
  onClose,
}) => {
  const { t } = useLanguage();
  const titleId = useId();
  const [zoom, setZoom] = useState<number>(1);

  useEffect(() => {
    if (open) {
      setZoom(1);
    }
  }, [open]);

  const handleZoomOut = () => {
    setZoom((prev) => {
      const idx = ZOOM_STEPS.indexOf(prev as (typeof ZOOM_STEPS)[number]);
      if (idx > 0) return ZOOM_STEPS[idx - 1];
      return 1;
    });
  };

  const handleZoomIn = () => {
    setZoom((prev) => {
      const idx = ZOOM_STEPS.indexOf(prev as (typeof ZOOM_STEPS)[number]);
      if (idx >= 0 && idx < ZOOM_STEPS.length - 1) return ZOOM_STEPS[idx + 1];
      return ZOOM_STEPS[ZOOM_STEPS.length - 1];
    });
  };

  return (
    <Dialog
      fullScreen
      open={open}
      onClose={onClose}
      aria-labelledby={titleId}
      slotProps={{
        paper: {
          sx: {
            margin: 0,
            borderRadius: 0,
            border: "none",
            boxShadow: "none",
            width: "100vw",
            maxWidth: "100vw",
            height: "100dvh",
            maxHeight: "100dvh",
            backgroundColor: "#09090B",
            color: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
          },
        },
      }}
    >
      {/* Top Toolbar */}
      <header className="shrink-0 px-4 py-3 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-sm font-semibold text-white truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs font-semibold text-orange-400 tabular-nums truncate mt-0.5">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= ZOOM_STEPS[0]}
            aria-label={t.scanReceipt.btnZoomOut}
            className="anim-press size-9 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ZoomOut className="size-4" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label={t.scanReceipt.btnResetZoom}
            className="min-w-[52px] h-9 px-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-200 tabular-nums cursor-pointer"
          >
            {Math.round(zoom * 100)}%
          </button>

          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
            aria-label={t.scanReceipt.btnZoomIn}
            className="anim-press size-9 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ZoomIn className="size-4" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="anim-press size-9 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center ml-1 cursor-pointer"
          >
            <X className="size-4" strokeWidth={2.25} />
          </button>
        </div>
      </header>

      {/* Scrollable / Zoomable Receipt Viewport */}
      <div className="flex-1 overflow-auto flex p-4 bg-zinc-950">
        <img
          src={imageSrc}
          alt={title}
          onClick={() => setZoom((z) => (z === 1 ? 2 : 1))}
          className={
            zoom === 1
              ? "m-auto block max-w-full max-h-full object-contain cursor-zoom-in select-none"
              : "m-auto block max-w-none cursor-zoom-out select-none"
          }
          style={zoom > 1 ? { width: `${zoom * 100}%` } : undefined}
        />
      </div>
    </Dialog>
  );
};
