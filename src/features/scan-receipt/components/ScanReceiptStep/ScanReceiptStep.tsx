"use client";

import React, { useCallback, useRef, useState } from "react";
import { ArrowRight, Camera, ImagePlus, Loader2 } from "lucide-react";
import { useLanguage } from "@/app/providers/LanguageProvider";
import { FloatingActionDock, InlineBackButton } from "@/shared/components";
import { ACCEPTED_IMAGE_TYPES } from "../../constants/scanConfig";
import { useReceiptCamera } from "../../hooks/useReceiptCamera";
import {
  captureVideoFrameToDataUrl,
  readImageFileAsDataUrl,
} from "../../utils/imageCapture";
import {
  CameraViewfinderPanel,
  CapturedReceiptPreviewPanel,
} from "./components";

interface ScanReceiptStepProps {
  initialImage: string | null;
  isAnalyzing?: boolean;
  errorMessage?: string | null;
  onDismissError?: () => void;
  onBack: () => void;
  onConfirmPhoto: (imageDataUrl: string) => void | Promise<void>;
  onShowToast: (message: string) => void;
}

/**
 * Dedicated receipt capture screen supporting live camera viewfinder,
 * front/rear toggle, gallery upload fallback (with downscaling), and preview.
 */
export const ScanReceiptStep: React.FC<ScanReceiptStepProps> = React.memo(
  ({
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
    const [isPreviewFullscreen, setIsPreviewFullscreen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const {
      cameraStatus,
      videoRef,
      stopCamera,
      retryCamera,
      toggleFacingMode,
    } = useReceiptCamera(Boolean(capturedImage));

    const handleCapturePhoto = useCallback(() => {
      const dataUrl = captureVideoFrameToDataUrl(videoRef.current);
      if (!dataUrl) {
        onShowToast(t.scanReceipt.captureFailedError);
        return;
      }
      stopCamera();
      setCapturedImage(dataUrl);
    }, [onShowToast, stopCamera, t, videoRef]);

    const handleFileChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        if (!file.type.startsWith("image/")) {
          onShowToast(t.scanReceipt.invalidImageError);
          return;
        }

        void readImageFileAsDataUrl(file)
          .then((dataUrl) => {
            onDismissError?.();
            setIsPreviewFullscreen(false);
            stopCamera();
            setCapturedImage(dataUrl);
          })
          .catch(() => {
            onShowToast(t.scanReceipt.invalidImageError);
          });
      },
      [onDismissError, onShowToast, stopCamera, t],
    );

    const handleRetake = useCallback(() => {
      onDismissError?.();
      setIsPreviewFullscreen(false);
      setCapturedImage(null);
    }, [onDismissError]);

    const handleBackNavigation = useCallback(() => {
      if (isAnalyzing) return;
      stopCamera();
      onBack();
    }, [isAnalyzing, onBack, stopCamera]);

    const openFilePicker = useCallback(() => {
      fileInputRef.current?.click();
    }, []);

    const openFullscreen = useCallback(() => setIsPreviewFullscreen(true), []);
    const closeFullscreen = useCallback(
      () => setIsPreviewFullscreen(false),
      [],
    );

    const handleConfirmClick = useCallback(() => {
      if (!capturedImage) return;
      void onConfirmPhoto(capturedImage);
    }, [capturedImage, onConfirmPhoto]);

    return (
      <div className="flex-1 flex flex-col">
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          onChange={handleFileChange}
          className="hidden"
          data-testid="receipt-file-input"
          aria-label={t.scanReceipt.btnUploadGallery}
        />

        <main className="flex-1 px-4 pt-2 pb-32 space-y-3">
          <InlineBackButton
            label={t.common.back}
            onClick={handleBackNavigation}
            disabled={isAnalyzing}
          />

          {!capturedImage ? (
            <CameraViewfinderPanel
              videoRef={videoRef}
              cameraStatus={cameraStatus}
              onToggleFacingMode={toggleFacingMode}
              onRetryCamera={retryCamera}
              onOpenFilePicker={openFilePicker}
            />
          ) : (
            <CapturedReceiptPreviewPanel
              imageSrc={capturedImage}
              isAnalyzing={isAnalyzing}
              errorMessage={errorMessage}
              isFullscreenOpen={isPreviewFullscreen}
              onOpenFullscreen={openFullscreen}
              onCloseFullscreen={closeFullscreen}
              onRetake={handleRetake}
              onChangePhoto={openFilePicker}
            />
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
              isAnalyzing
                ? t.scanReceipt.analyzingLabel
                : t.scanReceipt.btnUsePhoto
            }
            primaryIcon={
              isAnalyzing ? (
                <Loader2 className="size-4 animate-spin" strokeWidth={2} />
              ) : (
                <ArrowRight className="size-4" strokeWidth={2} />
              )
            }
            primaryDisabled={isAnalyzing}
            onPrimaryClick={handleConfirmClick}
          />
        )}
      </div>
    );
  },
);

ScanReceiptStep.displayName = "ScanReceiptStep";
