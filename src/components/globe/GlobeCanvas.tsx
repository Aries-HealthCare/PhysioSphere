"use client";

import React, { Component, Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { LicensureGlobeScene } from "@/components/globe/LicensureGlobeScene";
import { GlobeFallback } from "@/components/globe/GlobeFallback";

interface GlobeCanvasProps {
  activePathwayId: string;
  onSelectPathway: (pathwayId: string) => void;
  onWebGLStatusChange?: (active: boolean) => void;
}

export function getCanvasInteractionStyle(
  isTouchDevice: boolean
): React.CSSProperties {
  return {
    pointerEvents: isTouchDevice ? "none" : "auto",
    touchAction: isTouchDevice ? "pan-y" : "none",
  };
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
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function GlobeCanvas({
  activePathwayId,
  onSelectPathway,
  onWebGLStatusChange,
}: GlobeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mumbaiBadgeRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [pageHidden, setPageHidden] = useState(false);

  useEffect(() => {
    const supported = detectWebGLSupport();
    onWebGLStatusChange?.(supported);

    if (typeof window.matchMedia === "function") {
      const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
      const touchMq = window.matchMedia("(max-width: 767px), (pointer: coarse)");

      const syncMotion = () => setReducedMotion(motionMq.matches);
      const syncTouch = () => setIsTouchDevice(touchMq.matches);

      syncMotion();
      syncTouch();

      motionMq.addEventListener?.("change", syncMotion);
      touchMq.addEventListener?.("change", syncTouch);

      // Defer WebGL mount briefly so critical hero copy paints first
      const mountTimer = window.setTimeout(() => setWebglReady(supported), 60);

      return () => {
        window.clearTimeout(mountTimer);
        motionMq.removeEventListener?.("change", syncMotion);
        touchMq.removeEventListener?.("change", syncTouch);
      };
    }

    setWebglReady(supported);
  }, [onWebGLStatusChange]);

  // Pause 3D render loop when globe scrolls offscreen or browser tab is backgrounded
  useEffect(() => {
    const el = containerRef.current;
    let observer: IntersectionObserver | undefined;
    if (el && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          setIsInView(Boolean(entries[0]?.isIntersecting));
        },
        { rootMargin: "120px 0px" }
      );
      observer.observe(el);
    }

    const onVisChange = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisChange);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, [webglReady]);

  useEffect(() => {
    if (contextLost) {
      onWebGLStatusChange?.(false);
    }
  }, [contextLost, onWebGLStatusChange]);

  const fallback = (
    <GlobeFallback
      activePathwayId={activePathwayId}
      onSelectPathway={onSelectPathway}
    />
  );

  if (!webglReady || contextLost) {
    return fallback;
  }

  const shouldAnimate = isInView && !pageHidden;

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div
        ref={containerRef}
        className={`relative mx-auto aspect-square w-full max-w-[480px] select-none sm:max-w-[540px] lg:max-w-[600px] xl:max-w-[650px] 2xl:max-w-[690px] ${
          isTouchDevice
            ? "pointer-events-none touch-pan-y"
            : "cursor-grab active:cursor-grabbing"
        }`}
        aria-label="Interactive 3D Global Licensure Sphere"
      >
        <Suspense fallback={fallback}>
          <Canvas
            frameloop={shouldAnimate ? "always" : "never"}
            dpr={isTouchDevice ? [1, 1.5] : [1, 2]}
            style={getCanvasInteractionStyle(isTouchDevice)}
            camera={{ position: [0, 0.2, 6.85], fov: 40 }}
            gl={{
              antialias: !isTouchDevice,
              alpha: true,
              powerPreference: "high-performance",
            }}
            onCreated={({ gl }) => {
              const handleLost = (e: Event) => {
                e.preventDefault();
                setContextLost(true);
              };
              gl.domElement.addEventListener("webglcontextlost", handleLost, false);
            }}
          >
            <LicensureGlobeScene
              activePathwayId={activePathwayId}
              onSelectPathway={onSelectPathway}
              reducedMotion={reducedMotion}
              isTouchDevice={isTouchDevice}
              mumbaiBadgeRef={mumbaiBadgeRef}
            />
          </Canvas>
        </Suspense>
        <div
          ref={mumbaiBadgeRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-full border border-[#E5C16C]/70 bg-[#050D1A]/85 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#F5DF9E] opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-200"
        >
          Mumbai
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}
