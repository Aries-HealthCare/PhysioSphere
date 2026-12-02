"use client";

import React, { useEffect, useId, useRef } from "react";
import type { LucideIcon } from "lucide-react";
import { GoldWaveDivider } from "@/components/LuxuryPrimitives";

export interface CinematicSectionProps {
  id: string;
  sectionRef?: React.RefObject<HTMLElement | null>;
  theme?: "dark" | "light";
  /** Full-resolution 1672x941 supplied WebP architectural background */
  roomBackdrop: string;
  /** Responsive object-position classes (e.g. "object-center", "object-bottom") */
  bgPosition?: string;
  /** Custom gradient/vignette readability overlay class */
  gradeClassName?: string;
  /** Enable subtle GPU scroll parallax on the architectural environment */
  parallax?: boolean;
  /** Optional midground decorative overlay elements */
  midground?: React.ReactNode;
  /** Optional foreground surface accents */
  foreground?: React.ReactNode;
  /** Enable subtle floating champagne-gold bokeh particles */
  showParticles?: boolean;
  /** Enable subtle animated champagne-gold light ribbon */
  showGoldTrail?: boolean;
  /** Optional sweeping curved porcelain benefit strip transition */
  bottomTransition?: React.ReactNode;
  /** Padding/border classes on the atmospheric stage */
  stageClassName?: string;
  /** Interactive HTML/React section content */
  children: React.ReactNode;
}

const FLOATING_MOTES = [
  { left: "8%", top: "24%", size: 4, delay: "0s", dur: "9s" },
  { left: "22%", top: "68%", size: 3, delay: "1.8s", dur: "11s" },
  { left: "44%", top: "18%", size: 5, delay: "3.1s", dur: "10s" },
  { left: "63%", top: "76%", size: 3, delay: "0.9s", dur: "12s" },
  { left: "78%", top: "30%", size: 4, delay: "2.4s", dur: "9.5s" },
  { left: "91%", top: "62%", size: 3, delay: "4.0s", dur: "11.5s" },
] as const;

/**
 * ArchitecturalEnvironment — Full-bleed responsive background with subtle
 * GPU-accelerated scroll parallax (disabled under prefers-reduced-motion).
 */
export function ArchitecturalEnvironment({
  src,
  theme = "dark",
  bgPosition = "object-center",
  gradeClassName = "",
  parallax = true,
  priority = false,
}: {
  src: string;
  theme?: "dark" | "light";
  bgPosition?: string;
  gradeClassName?: string;
  parallax?: boolean;
  priority?: boolean;
}) {
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (
      !parallax ||
      typeof window === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let ctx: { revert: () => void } | undefined;
    let active = true;

    (async () => {
      try {
        const gsapMod = await import("gsap");
        const stMod = await import("gsap/ScrollTrigger");
        if (!active || !imgRef.current) return;
        const gsap = gsapMod.default;
        gsap.registerPlugin(stMod.ScrollTrigger);
        const triggerEl = imgRef.current.parentElement;
        if (!triggerEl) return;

        ctx = gsap.context(() => {
          gsap.fromTo(
            imgRef.current,
            { yPercent: -3.5 },
            {
              yPercent: 3.5,
              ease: "none",
              scrollTrigger: {
                trigger: triggerEl,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            }
          );
        }, triggerEl);
      } catch {
        // Fallback: static positioned background
      }
    })();

    return () => {
      active = false;
      ctx?.revert();
    };
  }, [parallax, src]);

  return (
    <>
      <img
        ref={imgRef}
        src={src}
        alt=""
        aria-hidden="true"
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={`pointer-events-none absolute inset-0 h-full w-full select-none object-cover ${
          parallax ? "scale-[1.08] will-change-transform" : ""
        } ${bgPosition}`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          gradeClassName ||
          (theme === "dark"
            ? "bg-gradient-to-b from-[#030812]/58 via-[#041022]/42 to-[#030812]/68"
            : "bg-gradient-to-b from-[#F8FAFC]/62 via-[#F8FAFC]/80 to-[#F8FAFC]/92")
        }`}
      />
    </>
  );
}

/**
 * AmbientLighting — Directional champagne-gold light sweep & cyan atmosphere.
 */
export function AmbientLighting({
  theme = "dark",
  showParticles = true,
}: {
  theme?: "dark" | "light";
  showParticles?: boolean;
}) {
  if (theme === "light") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="light-sweep-beam absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-[#FFE5A0]/18 to-transparent" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="light-sweep-beam absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-[#FFE5A0]/[0.055] to-transparent" />
      <div className="absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-[#38BDF8]/[0.08] blur-3xl" />
      {showParticles &&
        FLOATING_MOTES.map((m, idx) => (
          <span
            key={idx}
            className="ambient-mote absolute rounded-full bg-[#FFE5A0]/70 shadow-[0_0_10px_rgba(255,229,160,0.8)]"
            style={{
              left: m.left,
              top: m.top,
              width: `${m.size}px`,
              height: `${m.size}px`,
              animationDelay: m.delay,
              animationDuration: m.dur,
            }}
          />
        ))}
    </div>
  );
}

/**
 * GoldLightTrail — Illuminated champagne-gold & cyan section ribbon.
 */
export function GoldLightTrail({
  position = "bottom",
}: {
  position?: "top" | "bottom";
}) {
  const uid = useId();
  const gradId = `gold-trail-${uid}`;
  return (
    <svg
      viewBox="0 0 1440 90"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 z-10 h-12 w-full opacity-75 ${
        position === "top" ? "top-0" : "bottom-3"
      }`}
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="0"
          y1="0"
          x2="1440"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#805317" stopOpacity="0" />
          <stop offset="22%" stopColor="#E2B765" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#FFF5D6" stopOpacity="0.95" />
          <stop offset="78%" stopColor="#E2B765" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#805317" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 54 C360 92, 960 6, 1440 48"
        stroke={`url(#${gradId})`}
        strokeWidth="2"
      />
      <path
        d="M0 64 C420 24, 1020 86, 1440 36"
        stroke="#38BDF8"
        strokeOpacity="0.28"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * PorcelainBenefitStrip — Sweeping curved champagne-gold-rimmed porcelain benefit bar.
 */
export function PorcelainBenefitStrip({
  pillars,
  flipWave = false,
  cta,
}: {
  pillars: ReadonlyArray<{ icon: LucideIcon; label: string }>;
  flipWave?: boolean;
  cta?: React.ReactNode;
}) {
  return (
    <div className="relative z-20 -mt-11 sm:-mt-15">
      <GoldWaveDivider fill="#FFFFFF" flip={flipWave} />
      <div className="relative bg-gradient-to-b from-white via-[#FFFDF7] to-[#F8FAFC] pb-16 pt-6 text-[#060D1A] sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.label}
                  className={`flex flex-col items-center text-center ${
                    idx < pillars.length - 1
                      ? "lg:border-r lg:border-[#E2B765]/25 lg:pr-4"
                      : ""
                  }`}
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E2B765]/65 bg-gradient-to-b from-[#FFFDF7] to-[#F4E8CE] text-[#9A6B16] shadow-[0_8px_20px_-8px_rgba(183,130,36,0.45)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="mt-2.5 text-sm font-semibold leading-snug text-[#060D1A]">
                    {pillar.label}
                  </span>
                </div>
              );
            })}
          </div>
          {cta && <div className="mt-9 text-center">{cta}</div>}
        </div>
      </div>
    </div>
  );
}

/**
 * ReflectivePedestal — Brushed champagne-gold circular pedestal with contact reflection.
 */
export function ReflectivePedestal() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto mt-1 flex flex-col items-center"
    >
      <div className="gold-book-pedestal h-4 w-44 rounded-full" />
      <div className="-mt-1 h-2 w-48 rounded-full bg-gradient-to-r from-transparent via-[#FFE5A0]/40 to-transparent blur-[3px]" />
      <div className="-mt-0.5 h-3 w-40 rounded-full bg-[#38BDF8]/18 blur-md" />
    </div>
  );
}

/**
 * CinematicSection — Full-bleed architectural environment wrapper with
 * parallax, directional gold light sweeps, floating particles, and transitions.
 */
export function CinematicSection({
  id,
  sectionRef,
  theme = "dark",
  roomBackdrop,
  bgPosition = "object-center",
  gradeClassName = "",
  parallax = true,
  midground,
  foreground,
  showParticles = true,
  showGoldTrail = true,
  bottomTransition,
  stageClassName = "pt-16 sm:pt-20",
  children,
}: CinematicSectionProps) {
  return (
    <section
      id={id}
      ref={sectionRef}
      className={`relative overflow-hidden ${
        theme === "dark" ? "bg-[#030812]" : "bg-[#F8FAFC]"
      }`}
    >
      <div
        className={`relative overflow-hidden ${
          theme === "dark" ? "text-white" : "text-[#060D1A]"
        } ${stageClassName}`}
      >
        <ArchitecturalEnvironment
          src={roomBackdrop}
          theme={theme}
          bgPosition={bgPosition}
          gradeClassName={gradeClassName}
          parallax={parallax}
        />

        <AmbientLighting theme={theme} showParticles={showParticles} />

        {midground}
        {foreground}

        {showGoldTrail && <GoldLightTrail position="bottom" />}

        <div className="relative z-20">{children}</div>
      </div>

      {bottomTransition}
    </section>
  );
}
