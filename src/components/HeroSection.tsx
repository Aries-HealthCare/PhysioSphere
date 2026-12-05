"use client";

import React, { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Calendar,
  Globe2,
  GraduationCap,
  MessageCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { PATHWAYS } from "@/data/pathways";
import { buildWhatsAppUrl } from "@/lib/contact";
import { trackEvent } from "@/lib/analytics";
import { CountryFlag } from "@/components/Flags";
import { GlobeFallback } from "@/components/globe/GlobeFallback";
import { AnimatedStatValue } from "@/components/LuxuryPrimitives";

const DynamicGlobeCanvas = dynamic(
  () =>
    import("@/components/globe/GlobeCanvas").then((mod) => mod.GlobeCanvas),
  {
    ssr: false,
    loading: () => (
      <GlobeFallback activePathwayId="hcpc" onSelectPathway={() => {}} />
    ),
  }
);

export interface HeroSectionProps {
  activePathwayId: string;
  onSelectPathway: (pathwayId: string) => void;
  onStartMockTest: () => void;
  onExplorePathway: (pathwayId: string) => void;
}

const AUTHORITY_STATS = [
  {
    icon: Calendar,
    target: 2012,
    prefix: "Est. ",
    suffix: "",
    fallback: "Est. 2012",
    label: "PhysioSphere",
    animate: false,
  },
  {
    icon: Users,
    target: 1500,
    prefix: "",
    suffix: "+",
    fallback: "1,500+",
    label: "Physiotherapists Guided",
    animate: true,
  },
  {
    icon: Award,
    target: 95,
    prefix: "",
    suffix: "%",
    fallback: "95%",
    label: "Licensing & Exam Success",
    animate: true,
  },
  {
    icon: Globe2,
    target: 9,
    prefix: "",
    suffix: "",
    fallback: "9",
    label: "Global Pathways",
    animate: true,
  },
] as const;

export function HeroSection({
  activePathwayId,
  onSelectPathway,
  onStartMockTest,
  onExplorePathway,
}: HeroSectionProps) {
  const [webglActive, setWebglActive] = useState(true);
  const handleWebGLStatus = useCallback((active: boolean) => {
    setWebglActive(active);
  }, []);

  const activePathway =
    PATHWAYS.find((p) => p.id === activePathwayId) ?? PATHWAYS[0];

  const whatsappHref = buildWhatsAppUrl(activePathway.whatsappPrompt);

  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-[#E2B765]/35 bg-[#030812] pb-16 pt-24 text-white sm:pb-20 sm:pt-28 lg:pb-24 lg:pt-28"
    >
      {/* Supplied 1672x941 Architectural Stage: Globe-free studio when live WebGL is active; static globe background only on fallback */}
      <img
        src={
          webglActive
            ? "/images/backgrounds/01-hero-live-stage.webp"
            : "/images/backgrounds/01-hero-static-globe.webp"
        }
        alt=""
        aria-hidden="true"
        width={1672}
        height={941}
        fetchPriority="high"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
      />
      {/* Cinematic Depth Vignette & Readability Scrim */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          webglActive
            ? "bg-gradient-to-r from-[#030812]/88 via-[#051226]/70 to-[#030812]/82"
            : "bg-gradient-to-r from-[#030812]/82 via-[#041022]/38 to-[#030812]/72"
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030812]/65 via-transparent to-[#030812]/85"
      />
      <div
        aria-hidden="true"
        className="light-sweep-beam pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-[#FFE5A0]/[0.06] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-px bg-gradient-to-r from-transparent via-[#E2B765]/80 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1520px] px-4 sm:px-6 lg:px-10">
        {/* 3-Column Wide Cinematic Editorial (40%) + Dominant 3D Globe (44%) + Country Rail (16%) */}
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-4">
          {/* Left Editorial Column */}
          <div className="text-center lg:col-span-5 lg:text-left">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E2B765]/60 bg-[#07182E]/88 px-4 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#FFE5A0] uppercase shadow-[0_0_28px_rgba(226,183,101,0.22)]">
              <Sparkles
                className="h-3.5 w-3.5 text-[#E2B765]"
                aria-hidden="true"
              />
              <span>Est. 2012 • 95% Licensing &amp; Exam Success Rate</span>
            </div>

            <h1 className="font-serif text-[clamp(2.35rem,4.2vw,4.35rem)] font-semibold leading-[1.06] tracking-tight text-white">
              Clear Your Global Physiotherapy License —{" "}
              <span className="text-gold-gradient italic font-semibold">
                First Attempt.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg lg:mx-0">
              International physiotherapy licensing exam coaching &amp;
              registration mentorship across India for{" "}
              <strong className="font-semibold text-white">
                DHA, DOH, MOH, NPTE, CPTE, APC, HCPC, CORU &amp; Germany
              </strong>{" "}
              by{" "}
              <strong className="font-semibold text-white">
                Dr. Khyati M. Shah.
              </strong>
            </p>

            {/* Dual High-Contrast Glass CTAs */}
            <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
              <button
                type="button"
                onClick={() => {
                  trackEvent("mock_test_start", { label: "hero_cta" });
                  onStartMockTest();
                }}
                className="btn-cerulean inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-3.5 text-sm font-semibold"
              >
                <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Try Sample Mock Test</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("whatsapp_click", {
                    pathway: activePathway.code,
                    label: "hero_cta",
                  })
                }
                className="btn-emerald inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-3.5 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp Counseling</span>
              </a>
            </div>

            {/* Subtle Crawlable SEO Tool Links */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-slate-300 lg:justify-start">
              <Link
                href="/free-physiotherapy-career-evaluation/"
                className="font-medium text-[#FFE5A0] underline-offset-4 hover:underline"
              >
                Check Eligibility →
              </Link>
              <Link
                href="/country-comparison/"
                className="font-medium text-sky-300 underline-offset-4 hover:underline"
              >
                Compare 9 Countries
              </Link>
              <Link
                href="/online-physiotherapy-exam-coaching-india/"
                className="font-medium text-slate-300 underline-offset-4 hover:text-white hover:underline"
              >
                Pan-India Online Coaching
              </Link>
            </div>
          </div>

          {/* Center 3D Interactive Global Licensure Sphere */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-5">
            {webglActive ? (
              <DynamicGlobeCanvas
                activePathwayId={activePathwayId}
                onSelectPathway={onSelectPathway}
                onWebGLStatusChange={handleWebGLStatus}
              />
            ) : (
              /* Non-WebGL Fallback: Static hero globe background shines through without rendering a duplicate globe */
              <div className="flex min-h-[340px] w-full flex-col items-center justify-end pb-4 sm:min-h-[420px]">
                <span className="rounded-full border border-[#E2B765]/65 bg-[#040D1E]/85 px-4 py-1.5 text-xs font-semibold text-[#FFE5A0] shadow-lg backdrop-blur-md">
                  Mumbai → {activePathway.code} ({activePathway.country})
                </span>
              </div>
            )}
            <p className="mt-1 hidden text-center text-xs tracking-wide text-slate-300/90 md:block">
              {webglActive
                ? "Drag globe or click any country beacon to explore your route"
                : "Select any destination on the right to preview your licensure route"}
            </p>
          </div>

          {/* Right Vertical 9-Country Glass Selector Rail */}
          <div className="lg:col-span-2">
            <div
              role="group"
              aria-label="Select a Global Licensure Pathway"
              className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:flex lg:flex-col lg:gap-1.5"
            >
              {PATHWAYS.map((pathway) => {
                const isActive = pathway.id === activePathway.id;
                return (
                  <button
                    key={pathway.id}
                    type="button"
                    onClick={() => onSelectPathway(pathway.id)}
                    aria-pressed={isActive}
                    className={`group flex cursor-pointer items-center gap-2 rounded-full border px-2.5 py-2 text-left text-xs font-semibold transition-all duration-200 sm:gap-2.5 sm:px-3 sm:text-sm ${
                      isActive
                        ? "border-[#38BDF8] bg-gradient-to-r from-[#0284C7]/90 to-[#0C264A]/95 text-white shadow-[0_0_24px_rgba(56,189,248,0.5)]"
                        : "border-white/15 bg-[#0A182D]/78 text-slate-200 hover:border-[#E2B765]/60 hover:bg-[#10223E]/90 hover:text-white"
                    }`}
                  >
                    <CountryFlag code={pathway.flag} size={20} />
                    <span className="truncate">{pathway.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Frosted Gold-Bordered Stats Dock + Live Active Pathway Card */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:mt-8 lg:grid-cols-12">
          <div className="glass-sapphire-card grid grid-cols-2 gap-4 rounded-2xl border-[#E2B765]/45 px-6 py-4 sm:grid-cols-4 lg:col-span-8">
            {AUTHORITY_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.fallback}
                  className="flex items-center gap-3 border-white/12 sm:border-r sm:pr-3 sm:last:border-r-0 sm:last:pr-0"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2B765]/40 bg-[#E2B765]/12 text-[#FFE5A0]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-serif text-lg font-bold leading-tight text-white sm:text-xl">
                      <AnimatedStatValue
                        target={stat.target}
                        prefix={stat.prefix}
                        suffix={stat.suffix}
                        fallbackText={stat.fallback}
                        animate={false}
                      />
                    </div>
                    <div className="text-[11px] leading-snug text-slate-300/90">
                      {stat.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live-Synced Active Pathway Snapshot Card */}
          <button
            type="button"
            data-testid="active-pathway-snapshot"
            aria-live="polite"
            onClick={() => onExplorePathway(activePathway.id)}
            className="glass-obsidian group flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-[#E2B765]/40 px-5 py-4 text-left transition-all hover:border-[#FFE5A0]/75 hover:bg-[#102342]/85 lg:col-span-4"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <CountryFlag code={activePathway.flag} size={34} />
              <div className="min-w-0">
                <div className="truncate font-serif text-base font-semibold text-white sm:text-lg">
                  {activePathway.code} – {activePathway.country}
                </div>
                <div className="truncate text-xs font-medium text-[#38BDF8]">
                  {activePathway.routeType} • {activePathway.authority}
                </div>
              </div>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E2B765]/45 bg-[#E2B765]/12 text-[#FFE5A0] transition-transform group-hover:translate-x-1">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
