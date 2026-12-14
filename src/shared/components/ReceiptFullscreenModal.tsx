"use client";

import React, { useCallback, useEffect, useId, useState } from "react";
import Dialog from "@mui/material/Dialog";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";

interface ReceiptFullscreenModalProps {
  open: boolean;
  imageSrc: string;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

const ZOOM_STEPS = [1, 1.5, 2, 2.5] as const;
const DEFAULT_ZOOM = ZOOM_STEPS[0];
const MAX_ZOOM = ZOOM_STEPS[ZOOM_STEPS.length - 1];
const DOUBLE_TAP_ZOOM = 2;

const FULLSCREEN_PAPER_SX = {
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
} as const;

/**
 * Edge-to-edge full-screen receipt viewer organism with step zoom controls.
 */
export const ReceiptFullscreenModal: React.FC<ReceiptFullscreenModalProps> =
  React.memo(({ open, imageSrc, title, subtitle, onClose }) => {
    const { t } = useLanguage();
    const titleId = useId();
    const [zoom, setZoom] = useState<number>(DEFAULT_ZOOM);

    useEffect(() => {
      if (open) {
        setZoom(DEFAULT_ZOOM);
      }
    }, [open]);

    const handleZoomOut = useCallback(() => {
      setZoom((prev) => {
        const idx = ZOOM_STEPS.indexOf(prev as (typeof ZOOM_STEPS)[number]);
        return idx > 0 ? ZOOM_STEPS[idx - 1] : DEFAULT_ZOOM;
      });
    }, []);

    const handleZoomIn = useCallback(() => {
      setZoom((prev) => {
        const idx = ZOOM_STEPS.indexOf(prev as (typeof ZOOM_STEPS)[number]);
        return idx >= 0 && idx < ZOOM_STEPS.length - 1
          ? ZOOM_STEPS[idx + 1]
          : MAX_ZOOM;
      });
    }, []);

    const handleResetZoom = useCallback(() => setZoom(DEFAULT_ZOOM), []);
    const handleToggleImageZoom = useCallback(
      () =>
        setZoom((z) => (z === DEFAULT_ZOOM ? DOUBLE_TAP_ZOOM : DEFAULT_ZOOM)),
      [],
    );

    return (
      <Dialog
        fullScreen
        open={open}
        onClose={onClose}
        aria-labelledby={titleId}
        slotProps={{
          paper: {
            sx: FULLSCREEN_PAPER_SX,
          },
        }}
      >
        <header className="shrink-0 px-4 py-3 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2
              id={titleId}
              className="text-sm font-semibold text-white truncate"
            >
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
              disabled={zoom <= DEFAULT_ZOOM}
              aria-label={t.scanReceipt.btnZoomOut}
              className="anim-press size-9 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ZoomOut className="size-4" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={handleResetZoom}
              aria-label={t.scanReceipt.btnResetZoom}
              className="min-w-[52px] h-9 px-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-200 tabular-nums cursor-pointer"
            >
              {Math.round(zoom * 100)}%
            </button>

            <button
              type="button"
              onClick={handleZoomIn}
              disabled={zoom >= MAX_ZOOM}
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

        <div className="flex-1 overflow-auto flex p-4 bg-zinc-950">
          <img
            src={imageSrc}
            alt={title}
            onClick={handleToggleImageZoom}
            className={
              zoom === DEFAULT_ZOOM
                ? "m-auto block max-w-full max-h-full object-contain cursor-zoom-in select-none"
                : "m-auto block max-w-none cursor-zoom-out select-none"
            }
            style={zoom > DEFAULT_ZOOM ? { width: `${zoom * 100}%` } : undefined}
          />
        </div>
      </Dialog>
    );
  });

ReceiptFullscreenModal.displayName = "ReceiptFullscreenModal";
