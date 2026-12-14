"use client";

import React, { Component, Suspense, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Canvas } from "@react-three/fiber";
import { Sparkles } from "lucide-react";
import {
  REGISTRATION_SERVICE_SPHERES,
  type ServiceSphereMotif,
} from "@/data/registrationUniverse";
import { RegistrationUniverseScene } from "@/components/universe/RegistrationUniverseScene";
import { RegistrationUniverseFallback } from "@/components/universe/RegistrationUniverseFallback";

interface RegistrationUniverseCanvasProps {
  selectedId: ServiceSphereMotif | null;
  onSelectSphere: (id: ServiceSphereMotif) => void;
  onCentralClick: () => void;
  onWebGLStatusChange?: (active: boolean) => void;
}

class UniverseWebGLErrorBoundary extends Component<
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

// Perimeter label positions mapped around the inclined elliptical orbit so zero labels ever overlap
// the central sphere or one another across tablet (md) and desktop (lg/xl/2xl) viewports.
const PERIMETER_COORDS: Record<ServiceSphereMotif, string> = {
  consultation: "top-3 left-1/2 -translate-x-1/2",
  career_guidance: "top-[16%] right-3 sm:right-6",
  country_guidance: "top-1/2 -translate-y-1/2 right-2 sm:right-4",
  credential_docs: "bottom-[16%] right-3 sm:right-6",
  intl_mocks: "bottom-3 left-1/2 -translate-x-1/2",
  subject_mocks: "bottom-[16%] left-3 sm:left-6",
  learning: "top-1/2 -translate-y-1/2 left-2 sm:left-4",
  online_lectures: "top-[16%] left-3 sm:left-6",
};

export function RegistrationUniverseCanvas({
  selectedId,
  onSelectSphere,
  onCentralClick,
  onWebGLStatusChange,
}: RegistrationUniverseCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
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

      const mountTimer = window.setTimeout(() => setWebglReady(supported), 60);

      return () => {
        window.clearTimeout(mountTimer);
        motionMq.removeEventListener?.("change", syncMotion);
        touchMq.removeEventListener?.("change", syncTouch);
      };
    }

    setWebglReady(supported);
  }, [onWebGLStatusChange]);

  useEffect(() => {
    const el = containerRef.current;
    let observer: IntersectionObserver | undefined;
    if (el && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          setIsInView(Boolean(entries[0]?.isIntersecting));
        },
        { rootMargin: "140px 0px" }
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
    <RegistrationUniverseFallback
      selectedId={selectedId}
      onSelectSphere={onSelectSphere}
      onCentralClick={onCentralClick}
      variant="desktop"
    />
  );

  if (!webglReady || contextLost || reducedMotion) {
    return fallback;
  }

  const shouldAnimate = isInView && !pageHidden;

  return (
    <UniverseWebGLErrorBoundary fallback={fallback}>
      <div
        ref={containerRef}
        className="relative mx-auto h-[540px] w-full select-none overflow-hidden rounded-3xl border border-[#D4AF70]/35 bg-[radial-gradient(ellipse_at_50%_46%,#12315B_0%,#081931_52%,#061321_100%)] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.92)] lg:h-[580px]"
        role="region"
        aria-label="Interactive 3D PhysioSphere Registration Universe"
      >
        <Suspense fallback={fallback}>
          <Canvas
            frameloop={shouldAnimate ? "always" : "never"}
            dpr={isTouchDevice ? [1, 1.5] : [1, 2]}
            camera={{ position: [0, 0.25, 9.6], fov: 40 }}
            gl={{
              antialias: !isTouchDevice,
              alpha: true,
              powerPreference: "high-performance",
            }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", (e) => {
                e.preventDefault();
                setContextLost(true);
              });
            }}
          >
            <RegistrationUniverseScene
              selectedId={selectedId}
              onSelectSphere={onSelectSphere}
              onCentralClick={onCentralClick}
              reducedMotion={reducedMotion}
              isTouchDevice={isTouchDevice}
            />
          </Canvas>
        </Suspense>

        {/* Central Registration Sphere Accessible CTA Overlay */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Link
            href="/register/"
            onClick={onCentralClick}
            aria-label="Student Registration 100% Free — Open Free Registration"
            className="pointer-events-auto group flex h-44 w-44 flex-col items-center justify-center rounded-full border border-[#D4AF70]/60 bg-[#061321]/72 p-3 text-center backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[#F2D99C] hover:bg-[#0B1F38]/85 focus:outline-none focus:ring-2 focus:ring-[#F2D99C]"
          >
            <Image
              src="/images/physiosphere-logo.webp"
              alt="PhysioSphere Logo"
              width={143}
              height={28}
              style={{ width: "auto" }}
              className="h-7 object-contain opacity-95"
            />
            <span className="mt-1.5 text-[10px] font-bold tracking-[0.18em] text-[#B8C8D9] uppercase">
              Student Registration
            </span>
            <span className="mt-0.5 font-serif text-base font-extrabold text-[#F2D99C]">
              100% FREE
            </span>
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-gradient-to-b from-[#F2D99C] to-[#D4AF70] px-2.5 py-0.5 text-[10px] font-bold text-[#061321] shadow transition-transform group-hover:scale-105">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>Register Free</span>
            </span>
          </Link>
        </div>

        {/* 8 Accessible Non-Overlapping Perimeter Satellite Controls */}
        <div className="pointer-events-none absolute inset-0">
          {REGISTRATION_SERVICE_SPHERES.map((spec, idx) => {
            const isSelected = selectedId === spec.id;
            return (
              <button
                key={spec.id}
                type="button"
                aria-pressed={isSelected}
                onMouseEnter={() => {
                  if (!isTouchDevice) onSelectSphere(spec.id);
                }}
                onFocus={() => onSelectSphere(spec.id)}
                onClick={() => onSelectSphere(spec.id)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                    e.preventDefault();
                    const next =
                      REGISTRATION_SERVICE_SPHERES[
                        (idx + 1) % REGISTRATION_SERVICE_SPHERES.length
                      ];
                    onSelectSphere(next.id);
                  } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                    e.preventDefault();
                    const prev =
                      REGISTRATION_SERVICE_SPHERES[
                        (idx - 1 + REGISTRATION_SERVICE_SPHERES.length) %
                          REGISTRATION_SERVICE_SPHERES.length
                      ];
                    onSelectSphere(prev.id);
                  }
                }}
                className={`pointer-events-auto absolute ${PERIMETER_COORDS[spec.id]} flex items-center gap-2 rounded-full border px-3 py-1.5 text-left backdrop-blur-md transition-all focus:outline-none focus:ring-2 focus:ring-[#F2D99C] ${
                  isSelected
                    ? "z-20 scale-105 border-[#F2D99C] bg-[#0F2C52]/95 text-[#F5F7FA] shadow-[0_0_24px_rgba(212,175,112,0.38)]"
                    : "z-10 border-[#28658A]/70 bg-[#061321]/85 text-[#B8C8D9] hover:border-[#76C7DF] hover:text-[#F5F7FA]"
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D4AF70]/20 text-[10px] font-bold text-[#F2D99C]">
                  {spec.indexLabel}
                </span>
                <span className="whitespace-nowrap text-xs font-semibold">
                  {spec.shortTitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </UniverseWebGLErrorBoundary>
  );
}
