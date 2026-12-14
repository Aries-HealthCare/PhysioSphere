"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Check, Crop, Move, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";

const CANVAS_SIZE = 300;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;
const ZOOM_BUTTON_STEP = 0.15;
const WHEEL_ZOOM_STEP = 0.12;
const KEY_PAN_STEP = 12;

interface PhotoCropperModalProps {
  imageSrc: string;
  onCancel: () => void;
  onConfirm: (croppedDataUrl: string) => void;
}

function clampZoom(value: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 100) / 100));
}

function computeMaxOffsets(img: HTMLImageElement | null, zoom: number) {
  if (!img || img.width <= 0 || img.height <= 0) {
    return { maxX: 0, maxY: 0 };
  }
  const minDim = Math.min(img.width, img.height);
  const scale = (CANVAS_SIZE / minDim) * zoom;
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  return {
    maxX: Math.max(0, (drawW - CANVAS_SIZE) / 2),
    maxY: Math.max(0, (drawH - CANVAS_SIZE) / 2),
  };
}

function clampOffsetsForImage(
  x: number,
  y: number,
  zoom: number,
  img: HTMLImageElement | null
): { x: number; y: number } {
  if (!img || img.width <= 0 || img.height <= 0) {
    return { x, y };
  }
  const { maxX, maxY } = computeMaxOffsets(img, zoom);
  return {
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(maxY, Math.max(-maxY, y)),
  };
}

export function PhotoCropperModal({
  imageSrc,
  onCancel,
  onConfirm,
}: PhotoCropperModalProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchDistanceRef = useRef<number | null>(null);

  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const offsetRef = useRef(offset);
  offsetRef.current = offset;

  useEffect(() => {
    setLoaded(false);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setLoaded(true);
    };
    img.src = imageSrc;
    if (img.complete && img.naturalWidth > 0) {
      imgRef.current = img;
      setLoaded(true);
    }
  }, [imageSrc]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !loaded || img.width <= 0 || img.height <= 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;
    ctx.fillStyle = "#071426";
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    const minDim = Math.min(img.width, img.height);
    const scale = (CANVAS_SIZE / minDim) * zoom;
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const clamped = clampOffsetsForImage(offset.x, offset.y, zoom, img);
    const drawX = (CANVAS_SIZE - drawW) / 2 + clamped.x;
    const drawY = (CANVAS_SIZE - drawH) / 2 + clamped.y;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }, [loaded, zoom, offset]);

  const applyZoom = useCallback((nextZoomRaw: number) => {
    const nextZoom = clampZoom(nextZoomRaw);
    setZoom(nextZoom);
    setOffset((prev) => clampOffsetsForImage(prev.x, prev.y, nextZoom, imgRef.current));
  }, []);

  const handleReset = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  // Non-passive wheel listener so mouse-wheel / trackpad zoom doesn't scroll page behind modal
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY === 0) return;
      const direction = e.deltaY < 0 ? 1 : -1;
      applyZoom(zoomRef.current + direction * WHEEL_ZOOM_STEP);
    };

    viewport.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      viewport.removeEventListener("wheel", handleWheel);
    };
  }, [applyZoom]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 1) {
      setIsDragging(true);
      pinchDistanceRef.current = null;
    } else if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      pinchDistanceRef.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    const prev = activePointersRef.current.get(e.pointerId)!;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2 && pinchDistanceRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const nextDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (pinchDistanceRef.current > 0 && nextDist > 0) {
        const scaleFactor = nextDist / pinchDistanceRef.current;
        pinchDistanceRef.current = nextDist;
        applyZoom(zoomRef.current * scaleFactor);
      }
      return;
    }

    if (activePointersRef.current.size === 1) {
      const rect = e.currentTarget.getBoundingClientRect();
      const canvasToDomRatio = rect.width > 0 ? CANVAS_SIZE / rect.width : 1;
      const dx = (e.clientX - prev.x) * canvasToDomRatio;
      const dy = (e.clientY - prev.y) * canvasToDomRatio;
      setOffset((curr) =>
        clampOffsetsForImage(curr.x + dx, curr.y + dy, zoomRef.current, imgRef.current)
      );
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors if pointer was already removed
    }
    if (activePointersRef.current.size < 2) {
      pinchDistanceRef.current = null;
    }
    if (activePointersRef.current.size === 0) {
      setIsDragging(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onCancel();
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      applyZoom(zoomRef.current + ZOOM_BUTTON_STEP);
    } else if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      applyZoom(zoomRef.current - ZOOM_BUTTON_STEP);
    } else if (e.key === "0") {
      e.preventDefault();
      handleReset();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setOffset((c) => clampOffsetsForImage(c.x - KEY_PAN_STEP, c.y, zoomRef.current, imgRef.current));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setOffset((c) => clampOffsetsForImage(c.x + KEY_PAN_STEP, c.y, zoomRef.current, imgRef.current));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOffset((c) => clampOffsetsForImage(c.x, c.y - KEY_PAN_STEP, zoomRef.current, imgRef.current));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setOffset((c) => clampOffsetsForImage(c.x, c.y + KEY_PAN_STEP, zoomRef.current, imgRef.current));
    }
  };

  const handleConfirm = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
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
            <Crop className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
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

        {/* Direct Drag & Pinch/Wheel Zoom Viewport */}
        <div className="mt-4 flex flex-col items-center">
          <div
            ref={viewportRef}
            tabIndex={0}
            role="application"
            aria-label="Interactive photo crop area. Drag to reposition, scroll or use plus and minus keys to zoom."
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            onKeyDown={handleKeyDown}
            className={`relative h-72 w-72 overflow-hidden rounded-2xl border-2 border-[#D4AF37]/65 bg-[#050D1A] shadow-inner touch-none select-none focus:outline-none focus:ring-2 focus:ring-[#38BDF8] ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            <canvas
              ref={canvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              className="pointer-events-none h-full w-full block"
            />

            {/* Non-exported alignment safe-zone & 3x3 rule-of-thirds overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            >
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                <div className="border-r border-b border-white/12" />
                <div className="border-r border-b border-white/12" />
                <div className="border-b border-white/12" />
                <div className="border-r border-b border-white/12" />
                <div className="border-r border-b border-white/12" />
                <div className="border-b border-white/12" />
                <div className="border-r border-white/12" />
                <div className="border-r border-white/12" />
                <div />
              </div>
              <div className="absolute inset-3 rounded-full border border-dashed border-[#D4AF70]/45" />
            </div>
          </div>

          <p className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] text-slate-300">
            <Move className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            <span>Drag to reposition • Scroll or pinch to zoom</span>
          </p>
        </div>

        {/* Zoom Controls + Percentage + Reset */}
        <div className="mt-4 rounded-xl border border-white/10 bg-[#051123]/80 p-3 text-xs text-slate-300">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#E5E7EB]">
              Zoom{" "}
              <span className="ml-1 font-mono text-[#F2D99C]" data-testid="crop-zoom-value">
                {Math.round(zoom * 100)}%
              </span>
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:border-[#38BDF8]/60 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="mt-2.5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => applyZoom(zoom - ZOOM_BUTTON_STEP)}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-[#D4AF37]/60 hover:text-white disabled:opacity-40"
            >
              <ZoomOut className="h-4 w-4" aria-hidden="true" />
            </button>

            <input
              type="range"
              aria-label="Zoom level"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={0.05}
              value={zoom}
              onChange={(e) => applyZoom(Number(e.target.value))}
              className="w-full accent-[#D4AF37]"
            />

            <button
              type="button"
              onClick={() => applyZoom(zoom + ZOOM_BUTTON_STEP)}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-[#38BDF8]/60 hover:text-white disabled:opacity-40"
            >
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-3">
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
            disabled={!loaded}
            className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Use Photograph</span>
          </button>
        </div>
      </div>
    </div>
  );
}
