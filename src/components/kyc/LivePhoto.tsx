"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Camera, Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MAX_IMAGE_LENGTH } from "@/validations/kyc.schema";

const MAX_IMAGE_SIDE = 800;

/** Shrinks an image or video frame to a JPEG data URL small enough to submit. */
export function toSmallJpeg(
  source: CanvasImageSource,
  width: number,
  height: number,
): string {
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  // JPEG has no transparency, so transparent areas would otherwise turn black.
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
  if (dataUrl.length > MAX_IMAGE_LENGTH) throw new Error("Image is too large");
  return dataUrl;
}

function cameraErrorMessage(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") {
    return "Camera access was refused. Allow the camera in your browser settings, then try again.";
  }
  if (name === "NotFoundError") {
    return "No camera was found. Use a device with a camera to take this photo.";
  }
  return "Could not open the camera. Close other apps that may be using it, then try again.";
}

interface Props {
  value: string;
  onChange: (image: string) => void;
}

export function LivePhoto({ value, onChange }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mountedRef = useRef(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [starting, setStarting] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Turns the camera off once a photo is taken or the user leaves the page.
  useEffect(() => {
    if (!stream) return;
    if (videoRef.current) videoRef.current.srcObject = stream;
    return () => stream.getTracks().forEach((track) => track.stop());
  }, [stream]);

  const openCamera = async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        "The camera isn't available here. Use an up-to-date browser on a secure (https) page.",
      );
      return;
    }
    setStarting(true);
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      // The user may have left the page while the permission prompt was open.
      if (!mountedRef.current) {
        newStream.getTracks().forEach((track) => track.stop());
        return;
      }
      onChange("");
      setReady(false);
      setStream(newStream);
    } catch (e) {
      setError(cameraErrorMessage(e));
    } finally {
      setStarting(false);
    }
  };

  const takePhoto = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    try {
      onChange(toSmallJpeg(video, video.videoWidth, video.videoHeight));
      setStream(null);
    } catch {
      setError("Could not take the photo. Please try again.");
    }
  };

  return (
    <div className="space-y-2">
      <Label>Live photo of yourself</Label>

      {stream && (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          onLoadedData={() => setReady(true)}
          aria-label="Live camera view"
          // Mirrored like a normal front camera view; the saved photo is not mirrored.
          className="w-full max-w-sm -scale-x-100 rounded-md border bg-black"
        />
      )}

      {!stream && value && (
        <Image
          src={value}
          alt="Preview of your live photo"
          width={320}
          height={240}
          unoptimized
          className="h-auto w-full max-w-sm rounded-md border"
        />
      )}

      {stream ? (
        <Button type="button" onClick={takePhoto} disabled={!ready}>
          <Camera className="h-4 w-4" />
          Take Photo
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={openCamera}
          disabled={starting}
        >
          {starting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : value ? (
            <RotateCcw className="h-4 w-4" />
          ) : (
            <Camera className="h-4 w-4" />
          )}
          {value ? "Retake" : "Open Camera"}
        </Button>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
