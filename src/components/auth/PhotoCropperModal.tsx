"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Crop, X, ZoomIn, ZoomOut } from "lucide-react";

interface PhotoCropperModalProps {
  imageSrc: string;
  onCancel: () => void;
  onConfirm: (croppedDataUrl: string) => void;
}

export function PhotoCropperModal({
  imageSrc,
  onCancel,
  onConfirm,
}: PhotoCropperModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setLoaded(true);
    };
    img.src = imageSrc;
  }, [imageSrc]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !loaded) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 256;
    canvas.width = size;
    canvas.height = size;
    ctx.fillStyle = "#071426";
    ctx.fillRect(0, 0, size, size);

    const minDim = Math.min(img.width, img.height);
    const scale = (size / minDim) * zoom;
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const x = (size - drawW) / 2 + offsetX;
    const y = (size - drawH) / 2 + offsetY;

    ctx.drawImage(img, x, y, drawW, drawH);
  }, [loaded, zoom, offsetX, offsetY]);

  const handleConfirm = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    onConfirm(dataUrl);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Crop profile photograph"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030812]/85 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/45 bg-[#071426] p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crop className="h-5 w-5 text-[#D4AF37]" />
            <h3 className="text-lg font-semibold text-[#FAFAFC]">
              Adjust Profile Photograph
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close cropper"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex justify-center">
          <canvas
            ref={canvasRef}
            width={256}
            height={256}
            className="h-56 w-56 rounded-2xl border-2 border-[#D4AF37]/60 bg-[#050D1A] shadow-inner"
          />
        </div>

        <div className="mt-5 space-y-3 text-xs text-slate-300">
          <label className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5">
              <ZoomOut className="h-3.5 w-3.5 text-slate-400" />
              Zoom
              <ZoomIn className="h-3.5 w-3.5 text-[#38BDF8]" />
            </span>
            <input
              type="range"
              min={1}
              max={2.5}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-48 accent-[#D4AF37]"
            />
          </label>
          <label className="flex items-center justify-between gap-3">
            <span>Horizontal</span>
            <input
              type="range"
              min={-100}
              max={100}
              step={2}
              value={offsetX}
              onChange={(e) => setOffsetX(Number(e.target.value))}
              className="w-48 accent-[#38BDF8]"
            />
          </label>
          <label className="flex items-center justify-between gap-3">
            <span>Vertical</span>
            <input
              type="range"
              min={-100}
              max={100}
              step={2}
              value={offsetY}
              onChange={(e) => setOffsetY(Number(e.target.value))}
              className="w-48 accent-[#38BDF8]"
            />
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold"
          >
            <Check className="h-4 w-4" />
            <span>Use Photograph</span>
          </button>
        </div>
      </div>
    </div>
  );
}
