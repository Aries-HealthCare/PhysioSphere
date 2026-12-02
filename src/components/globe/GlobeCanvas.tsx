"use client";

import React, { Component, Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { LicensureGlobeScene } from "@/components/globe/LicensureGlobeScene";
import { GlobeFallback } from "@/components/globe/GlobeFallback";

interface GlobeCanvasProps {
  activePathwayId: string;
  onSelectPathway: (pathwayId: string) => void;
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function GlobeCanvas({
  activePathwayId,
  onSelectPathway,
}: GlobeCanvasProps) {
  const [webglReady, setWebglReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
    if (typeof window.matchMedia === "function") {
      setReducedMotion(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
      setIsTouchDevice(window.matchMedia("(max-width: 767px)").matches);
    }
  }, []);

  const fallback = (
    <GlobeFallback
      activePathwayId={activePathwayId}
      onSelectPathway={onSelectPathway}
    />
  );

  if (!webglReady) {
    return fallback;
  }

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div
        className={`relative mx-auto aspect-square w-full max-w-[460px] select-none ${
          isTouchDevice ? "pointer-events-none touch-pan-y" : "cursor-grab active:cursor-grabbing"
        }`}
        aria-label="Interactive 3D Global Licensure Sphere"
      >
        <Suspense fallback={fallback}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0.25, 6.95], fov: 42 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          >
            <LicensureGlobeScene
              activePathwayId={activePathwayId}
              onSelectPathway={onSelectPathway}
              reducedMotion={reducedMotion}
              isTouchDevice={isTouchDevice}
            />
          </Canvas>
        </Suspense>
      </div>
    </WebGLErrorBoundary>
  );
}
