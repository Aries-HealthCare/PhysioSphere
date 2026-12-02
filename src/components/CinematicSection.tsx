"use client";

import React, { useId } from "react";
import type { LucideIcon } from "lucide-react";
import { GoldWaveDivider } from "@/components/LuxuryPrimitives";

export interface CinematicSectionProps {
  id: string;
  sectionRef?: React.RefObject<HTMLElement | null>;
  theme?: "dark" | "light";
  /** Layer 02: Full-width 1920x1080 architectural studio room backdrop */
  roomBackdrop: string;
  /** Layer 03: Optional tonal color-grading overlay class */
  gradeClassName?: string;
  /** Layer 05: Midground architectural 3D props & flanking scenes */
  midground?: React.ReactNode;
  /** Layer 06 & 07: Foreground marble desk, contact shadows & floor reflections */
  foreground?: React.ReactNode;
  /** Layer 09: Optional animated champagne-gold light ribbon trail */
  showGoldTrail?: boolean;
  /** Layer 10: Optional sweeping bottom divider or porcelain benefit strip */
  bottomTransition?: React.ReactNode;
  /** Optional custom padding/border classes on the atmospheric stage */
  stageClassName?: string;
  /** Layer 08: Real interactive HTML/3D section content */
  children: React.ReactNode;
}

/**
 * ArchitecturalEnvironment — Layer 02 & 03
 * Renders a full-bleed 100%-viewport-width photorealistic studio backdrop
 * with cinematic color grading so no section ever looks like a flat rectangle.
 */
export function ArchitecturalEnvironment({
  src,
  theme = "dark",
  gradeClassName = "",
}: {
  src: string;
  theme?: "dark" | "light";
  gradeClassName?: string;
}) {
  return (
    <>
      <img
        src={src}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          theme === "dark"
            ? "bg-gradient-to-b from-[#030812]/42 via-transparent to-[#030812]/55"
            : "bg-gradient-to-b from-[#F8FAFC]/30 via-transparent to-[#F4E8CE]/22"
        } ${gradeClassName}`}
      />
    </>
  );
}

/**
 * AmbientLighting — Layer 04
 * Synchronized warm champagne-gold & cool electric-cyan directional studio illumination.
 */
export function AmbientLighting({ theme = "dark" }: { theme?: "dark" | "light" }) {
  if (theme === "light") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-28 top-10 h-96 w-96 rounded-full bg-[#E2B765]/18 blur-3xl" />
        <div className="absolute -right-28 top-16 h-96 w-96 rounded-full bg-[#38BDF8]/14 blur-3xl" />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-32 top-1/4 h-[26rem] w-[26rem] rounded-full bg-[#E2B765]/14 blur-3xl" />
      <div className="absolute -right-32 top-1/3 h-[28rem] w-[28rem] rounded-full bg-[#38BDF8]/16 blur-3xl" />
      <div className="light-sweep-beam absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-[#FFE5A0]/[0.05] to-transparent" />
    </div>
  );
}

/**
 * GoldLightTrail — Layer 09
 * Polished champagne-gold SVG architectural light ribbon with subtle specular sheen.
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
      className={`pointer-events-none absolute inset-x-0 z-10 h-14 w-full opacity-75 ${
        position === "top" ? "top-0" : "bottom-2"
      }`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#805317" stopOpacity="0" />
          <stop offset="22%" stopColor="#E2B765" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#FFF5D6" stopOpacity="0.95" />
          <stop offset="78%" stopColor="#E2B765" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#805317" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 54 C360 94, 960 4, 1440 48"
        stroke={`url(#${gradId})`}
        strokeWidth="2.2"
      />
      <path
        d="M0 64 C420 22, 1020 88, 1440 36"
        stroke="#38BDF8"
        strokeOpacity="0.28"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * PorcelainBenefitStrip — Layer 10
 * Curved luxury champagne-gold-rimmed porcelain benefit panel connecting dark showcases.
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
 * ReflectivePedestal — Shared multi-tier brushed champagne-gold circular pedestal
 * with specular contact shadow for 3D hardcover book displays.
 */
export function ReflectivePedestal() {
  return (
    <div aria-hidden="true" className="relative mx-auto mt-1 flex flex-col items-center">
      <div className="gold-book-pedestal h-4 w-44 rounded-full" />
      <div className="-mt-1 h-2 w-48 rounded-full bg-gradient-to-r from-transparent via-[#FFE5A0]/40 to-transparent blur-[3px]" />
      <div className="-mt-0.5 h-3 w-40 rounded-full bg-[#38BDF8]/18 blur-md" />
    </div>
  );
}

/**
 * CinematicSection — 10-Layer Luxury Visual Environment Container
 * Ensures every section possesses authentic background → midground → foreground depth,
 * directional gold/cyan lighting, reflections, and seamless transitions.
 */
export function CinematicSection({
  id,
  sectionRef,
  theme = "dark",
  roomBackdrop,
  gradeClassName = "",
  midground,
  foreground,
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
        {/* Layers 02 & 03: Full-width architectural environment & color grade */}
        <ArchitecturalEnvironment
          src={roomBackdrop}
          theme={theme}
          gradeClassName={gradeClassName}
        />

        {/* Layer 04: Directional warm gold & cool cyan studio lighting */}
        <AmbientLighting theme={theme} />

        {/* Layer 05: Midground architectural 3D props & flanking scenes */}
        {midground}

        {/* Layers 06 & 07: Foreground surfaces, marble desks & reflections */}
        {foreground}

        {/* Layer 09: Animated champagne-gold light ribbon */}
        {showGoldTrail && <GoldLightTrail position="bottom" />}

        {/* Layer 08: Interactive HTML & 3D content */}
        <div className="relative z-20">{children}</div>
      </div>

      {/* Layer 10: Seamless wave / porcelain benefit strip transition */}
      {bottomTransition}
    </section>
  );
}
