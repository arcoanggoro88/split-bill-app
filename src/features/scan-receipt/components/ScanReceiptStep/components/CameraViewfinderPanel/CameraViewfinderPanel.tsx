"use client";

import React from "react";
import {
  Camera,
  CameraOff,
  ImagePlus,
  RefreshCw,
  SwitchCamera,
} from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { CameraStatus } from "../../../../hooks/useReceiptCamera";
import { ViewfinderCornerGuides } from "./components";

interface CameraViewfinderPanelProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  onToggleFacingMode: () => void;
  onRetryCamera: () => void;
  onOpenFilePicker: () => void;
}

/**
 * Live camera viewfinder organism handling active stream, loading, and fallback states.
 */
export const CameraViewfinderPanel: React.FC<CameraViewfinderPanelProps> =
  React.memo(
    ({
      videoRef,
      cameraStatus,
      onToggleFacingMode,
      onRetryCamera,
      onOpenFilePicker,
    }) => {
      const { t } = useLanguage();
      const isDeniedOrUnavailable =
        cameraStatus === "denied" || cameraStatus === "unavailable";

      return (
        <section className="anim-fade-up bg-white rounded-2xl p-3.5 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
          <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-zinc-950 flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={
                cameraStatus === "active"
                  ? "w-full h-full object-cover"
                  : "hidden"
              }
            />

            {cameraStatus === "active" && (
              <>
                <ViewfinderCornerGuides />
                <button
                  type="button"
                  onClick={onToggleFacingMode}
                  aria-label={t.scanReceipt.btnSwitchCamera}
                  className="anim-press absolute top-3 right-3 size-10 rounded-full bg-zinc-900/80 text-white border border-white/15 flex items-center justify-center hover:bg-zinc-900 cursor-pointer"
                >
                  <SwitchCamera className="size-4" strokeWidth={2} />
                </button>
              </>
            )}

            {cameraStatus === "loading" && (
              <div className="text-center px-6 space-y-2">
                <div className="size-12 rounded-full bg-zinc-900 text-zinc-300 mx-auto flex items-center justify-center">
                  <Camera className="size-5" strokeWidth={1.75} />
                </div>
                <p className="text-xs font-medium text-zinc-300">
                  {t.scanReceipt.cameraLoading}
                </p>
              </div>
            )}

            {isDeniedOrUnavailable && (
              <div className="text-center px-6 space-y-3 max-w-[300px]">
                <div className="size-12 rounded-full bg-zinc-900 text-orange-500 mx-auto flex items-center justify-center">
                  <CameraOff className="size-5" strokeWidth={1.75} />
                </div>
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold text-white">
                    {cameraStatus === "denied"
                      ? t.scanReceipt.cameraDeniedTitle
                      : t.scanReceipt.cameraUnavailableTitle}
                  </h2>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {cameraStatus === "denied"
                      ? t.scanReceipt.cameraDeniedDesc
                      : t.scanReceipt.cameraUnavailableDesc}
                  </p>
                </div>
                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onRetryCamera}
                    className="anim-press min-h-[40px] px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="size-3.5" strokeWidth={2} />
                    <span>{t.scanReceipt.btnRetryCamera}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenFilePicker}
                    className="anim-press min-h-[40px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ImagePlus className="size-3.5" strokeWidth={2} />
                    <span>{t.scanReceipt.btnUploadGallery}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {(cameraStatus === "active" || cameraStatus === "loading") && (
            <div className="space-y-2.5">
              {cameraStatus === "active" && (
                <p className="text-xs text-zinc-500 text-center">
                  {t.scanReceipt.captureHint}
                </p>
              )}
              <button
                type="button"
                onClick={onOpenFilePicker}
                className="anim-press w-full min-h-[44px] px-4 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <ImagePlus
                  className="size-4 text-orange-600"
                  strokeWidth={2}
                />
                <span>{t.scanReceipt.btnUploadGallery}</span>
              </button>
            </div>
          )}
        </section>
      );
    },
  );

CameraViewfinderPanel.displayName = "CameraViewfinderPanel";
