"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CAMERA_PERMISSION_ERROR_NAMES } from "../constants/scanConfig";

export type CameraStatus = "loading" | "active" | "denied" | "unavailable";

/**
 * Manages live camera `MediaStream` acquisition, front/rear switching, and cleanup.
 */
export function useReceiptCamera(paused: boolean) {
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment",
  );
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("loading");
  const [retryCounter, setRetryCounter] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const retryCamera = useCallback(() => {
    setRetryCounter((c) => c + 1);
  }, []);

  const toggleFacingMode = useCallback(() => {
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  }, []);

  useEffect(() => {
    if (paused) {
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
          (CAMERA_PERMISSION_ERROR_NAMES as readonly string[]).includes(
            err.name,
          );
        setCameraStatus(isDenied ? "denied" : "unavailable");
      }
    };

    void initCamera();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [paused, facingMode, retryCounter, stopCamera]);

  return {
    cameraStatus,
    videoRef,
    stopCamera,
    retryCamera,
    toggleFacingMode,
  };
}
