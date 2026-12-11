"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  CameraOff,
  ImagePlus,
  Loader2,
  Maximize2,
  Receipt,
  RefreshCw,
  RotateCcw,
  SwitchCamera,
} from "lucide-react";
import { useLanguage } from "../../../app/providers/LanguageProvider";
import { FloatingActionDock } from "../../../shared/components/FloatingActionDock";
import { ReceiptFullscreenModal } from "../../../shared/components/ReceiptFullscreenModal";

type CameraStatus = "loading" | "active" | "denied" | "unavailable";

interface ScanReceiptStepProps {
  initialImage: string | null;
  isAnalyzing?: boolean;
  errorMessage?: string | null;
  onDismissError?: () => void;
  onBack: () => void;
  onConfirmPhoto: (imageDataUrl: string) => void | Promise<void>;
  onShowToast: (message: string) => void;
}

const MAX_CAPTURE_WIDTH = 1280;

/**
 * Dedicated receipt capture screen supporting live camera viewfinder,
 * front/rear camera toggle, gallery upload fallback, and photo preview.
 */
export const ScanReceiptStep: React.FC<ScanReceiptStepProps> = ({
  initialImage,
  isAnalyzing = false,
  errorMessage = null,
  onDismissError,
  onBack,
  onConfirmPhoto,
  onShowToast,
}) => {
  const { t } = useLanguage();
  const [capturedImage, setCapturedImage] = useState<string | null>(
    initialImage,
  );
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment",
  );
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("loading");
  const [retryCounter, setRetryCounter] = useState(0);
  const [isPreviewFullscreen, setIsPreviewFullscreen] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (capturedImage) {
      stopCamera();
      return;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== "function"
    ) {
      stopCamera();
      setCameraStatus("unavailable");
      return;
    }

    let cancelled = false;

    const initCamera = async () => {
      stopCamera();
      setCameraStatus("loading");

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode } },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraStatus("active");
      } catch (err) {
        if (cancelled) return;
        const isDenied =
          err instanceof DOMException &&
          (err.name === "NotAllowedError" ||
            err.name === "PermissionDeniedError");
        setCameraStatus(isDenied ? "denied" : "unavailable");
      }
    };

    void initCamera();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [capturedImage, facingMode, retryCounter, stopCamera]);

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth <= 0 || video.videoHeight <= 0) {
      onShowToast(t.scanReceipt.captureFailedError);
      return;
    }

    const scale =
      video.videoWidth > MAX_CAPTURE_WIDTH
        ? MAX_CAPTURE_WIDTH / video.videoWidth
        : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onShowToast(t.scanReceipt.captureFailedError);
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    stopCamera();
    setCapturedImage(dataUrl);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      onShowToast(t.scanReceipt.invalidImageError);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onDismissError?.();
        setIsPreviewFullscreen(false);
        stopCamera();
        setCapturedImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRetake = () => {
    onDismissError?.();
    setIsPreviewFullscreen(false);
    setCapturedImage(null);
  };

  const handleBackNavigation = () => {
    if (isAnalyzing) return;
    stopCamera();
    onBack();
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex-1 flex flex-col">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        data-testid="receipt-file-input"
        aria-label={t.scanReceipt.btnUploadGallery}
      />

      <main className="flex-1 px-4 pt-3.5 pb-24 space-y-3">
        {!capturedImage ? (
          <section className="anim-fade-up bg-white rounded-2xl p-3.5 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
            {/* Viewfinder Frame */}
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
                  {/* Flat orange corner framing guides */}
                  <div
                    className="pointer-events-none absolute inset-4"
                    aria-hidden="true"
                  >
                    <span className="absolute top-0 left-0 size-6 border-t-2 border-l-2 border-orange-500 rounded-tl-md" />
                    <span className="absolute top-0 right-0 size-6 border-t-2 border-r-2 border-orange-500 rounded-tr-md" />
                    <span className="absolute bottom-0 left-0 size-6 border-b-2 border-l-2 border-orange-500 rounded-bl-md" />
                    <span className="absolute bottom-0 right-0 size-6 border-b-2 border-r-2 border-orange-500 rounded-br-md" />
                  </div>

                  {/* Camera Switch Button */}
                  <button
                    type="button"
                    onClick={() =>
                      setFacingMode((prev) =>
                        prev === "environment" ? "user" : "environment",
                      )
                    }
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

              {(cameraStatus === "denied" ||
                cameraStatus === "unavailable") && (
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
                      onClick={() => setRetryCounter((c) => c + 1)}
                      className="anim-press min-h-[40px] px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="size-3.5" strokeWidth={2} />
                      <span>{t.scanReceipt.btnRetryCamera}</span>
                    </button>
                    <button
                      type="button"
                      onClick={openFilePicker}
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
                  onClick={openFilePicker}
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
        ) : (
          <section className="anim-fade-up bg-white rounded-2xl p-4 border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-start gap-2.5">
              <div className="size-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 mt-0.5">
                <Receipt className="size-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold text-zinc-900">
                  {t.scanReceipt.previewTitle}
                </h2>
                <p className="text-xs text-zinc-500 leading-relaxed mt-0.5">
                  {t.scanReceipt.previewHint}
                </p>
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden bg-zinc-950 border border-zinc-200">
              <img
                src={capturedImage}
                alt={t.scanReceipt.previewTitle}
                className="w-full max-h-[380px] object-contain"
              />
              <button
                type="button"
                onClick={() => setIsPreviewFullscreen(true)}
                aria-label={t.scanReceipt.btnFullscreen}
                className="anim-press absolute top-2.5 right-2.5 size-9 rounded-xl bg-zinc-900/80 text-white border border-white/15 flex items-center justify-center hover:bg-zinc-900 cursor-pointer"
              >
                <Maximize2 className="size-4" strokeWidth={2} />
              </button>
            </div>

            <ReceiptFullscreenModal
              open={isPreviewFullscreen}
              imageSrc={capturedImage}
              title={t.scanReceipt.previewTitle}
              onClose={() => setIsPreviewFullscreen(false)}
            />

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 flex items-start gap-2 text-xs font-semibold text-red-700 leading-relaxed"
              >
                <AlertCircle
                  className="size-4 shrink-0 mt-0.5"
                  strokeWidth={2}
                />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleRetake}
                disabled={isAnalyzing}
                className="anim-press min-h-[44px] px-3 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw className="size-3.5" strokeWidth={2} />
                <span>{t.scanReceipt.btnRetake}</span>
              </button>
              <button
                type="button"
                onClick={openFilePicker}
                disabled={isAnalyzing}
                className="anim-press min-h-[44px] px-3 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ImagePlus
                  className="size-3.5 text-orange-600"
                  strokeWidth={2}
                />
                <span>{t.scanReceipt.btnChangePhoto}</span>
              </button>
            </div>
          </section>
        )}
      </main>

      {!capturedImage ? (
        <FloatingActionDock
          onBack={handleBackNavigation}
          backLabel={t.common.back}
          primaryLabel={
            cameraStatus === "active"
              ? t.scanReceipt.btnCapture
              : t.scanReceipt.btnUploadGallery
          }
          primaryIcon={
            cameraStatus === "active" ? (
              <Camera className="size-4" strokeWidth={2} />
            ) : (
              <ImagePlus className="size-4" strokeWidth={2} />
            )
          }
          onPrimaryClick={
            cameraStatus === "active" ? handleCapturePhoto : openFilePicker
          }
        />
      ) : (
        <FloatingActionDock
          onBack={handleBackNavigation}
          backLabel={t.common.back}
          primaryLabel={
            isAnalyzing ? t.scanReceipt.analyzingLabel : t.scanReceipt.btnUsePhoto
          }
          primaryIcon={
            isAnalyzing ? (
              <Loader2 className="size-4 animate-spin" strokeWidth={2} />
            ) : (
              <ArrowRight className="size-4" strokeWidth={2} />
            )
          }
          primaryDisabled={isAnalyzing}
          onPrimaryClick={() => void onConfirmPhoto(capturedImage)}
        />
      )}
    </div>
  );
};
