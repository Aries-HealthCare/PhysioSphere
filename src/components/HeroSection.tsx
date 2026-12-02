"use client";

import React from "react";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  Award,
  Calendar,
  Globe2,
  MessageCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { PATHWAYS } from "@/data/pathways";
import { buildWhatsAppUrl } from "@/lib/contact";
import { CountryFlag } from "@/components/Flags";
import { GlobeFallback } from "@/components/globe/GlobeFallback";

const DynamicGlobeCanvas = dynamic(
  () =>
    import("@/components/globe/GlobeCanvas").then((mod) => mod.GlobeCanvas),
  {
    ssr: false,
    loading: () => (
      <GlobeFallback activePathwayId="dha" onSelectPathway={() => {}} />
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
  { icon: Calendar, value: "Est. 2012", label: "14+ Yrs Mentorship" },
  { icon: Users, value: "1,500+", label: "Physios Guided" },
  { icon: Award, value: "95%", label: "Licensing Success" },
  { icon: Globe2, value: "9", label: "Global Pathways" },
] as const;

export function HeroSection({
  activePathwayId,
  onSelectPathway,
  onStartMockTest,
  onExplorePathway,
}: HeroSectionProps) {
  const activePathway =
    PATHWAYS.find((p) => p.id === activePathwayId) ?? PATHWAYS[0];

  const whatsappHref = buildWhatsAppUrl(activePathway.whatsappPrompt);

  return (
    <section
      id="hero"
      className="hero-atmosphere relative overflow-hidden border-b border-[#E5C16C]/15 pb-12 pt-8 text-white sm:pb-16 sm:pt-12 lg:pt-14"
    >
      {/* Subtle Architectural Gold Top Hairline Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E5C16C]/45 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 3-Column Editorial + 3D Globe + Country Flag Rail */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Left Editorial Column */}
          <div className="text-center lg:col-span-5 lg:text-left">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E5C16C]/40 bg-[#0D1B30]/75 px-4 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-[#F5DF9E] uppercase shadow-[0_0_24px_rgba(229,193,108,0.12)]">
              <Sparkles className="h-3.5 w-3.5 text-[#E5C16C]" aria-hidden="true" />
              <span>Est. 2012 • 95% Licensing &amp; Exam Success Rate</span>
            </div>

            <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
              Clear Your Global Physiotherapy License —{" "}
              <span className="text-gold-gradient italic font-semibold">
                First Attempt.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg lg:mx-0">
              Trusted by <strong className="font-semibold text-white">1,500+ physiotherapists</strong>{" "}
              worldwide. One-to-one exam coaching, registration guidance, and
              end-to-end international career mentorship by{" "}
              <span className="text-[#F5DF9E]">Dr. Khyati M. Shah</span>.
            </p>

            {/* Dual High-Contrast CTAs */}
            <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
              <button
                type="button"
                onClick={onStartMockTest}
                className="btn-cerulean inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3.5 text-sm font-semibold"
              >
                <span>Try Sample Mock Test</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-emerald inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3.5 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp Counseling</span>
              </a>
            </div>
          </div>

          {/* Center 3D Interactive Global Licensure Sphere */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-5">
            <DynamicGlobeCanvas
              activePathwayId={activePathwayId}
              onSelectPathway={onSelectPathway}
            />
            <p className="mt-3 hidden text-center text-xs tracking-wide text-slate-400 md:block">
              Drag globe or click any country beacon to explore your licensure route
            </p>
          </div>

          {/* Right Vertical 9-Country Glass Selector Rail (Desktop) / Compact Pill Grid (Mobile) */}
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
                    className={`group flex cursor-pointer items-center gap-2.5 rounded-full border px-3 py-2 text-left text-xs font-semibold transition-all duration-200 sm:text-sm ${
                      isActive
                        ? "border-[#38BDF8] bg-gradient-to-r from-[#0B63A8]/80 to-[#0C264A]/90 text-white shadow-[0_0_20px_rgba(56,189,248,0.35)]"
                        : "border-white/12 bg-[#0B182C]/75 text-slate-200 hover:border-[#E5C16C]/50 hover:bg-[#10223E]/90 hover:text-white"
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
        <div className="mt-8 grid grid-cols-1 gap-4 lg:mt-10 lg:grid-cols-12">
          <div className="glass-obsidian grid grid-cols-2 gap-4 rounded-2xl px-5 py-4 sm:grid-cols-4 lg:col-span-8">
            {AUTHORITY_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.value}
                  className="flex items-center gap-3 border-white/10 sm:border-r sm:pr-4 sm:last:border-r-0 sm:last:pr-0"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5C16C]/30 bg-[#E5C16C]/10 text-[#F5DF9E]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-serif text-lg font-bold leading-tight text-white sm:text-xl">
                      {stat.value}
                    </div>
                    <div className="truncate text-xs text-slate-300/85">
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
            className="glass-obsidian group flex cursor-pointer items-center justify-between gap-3 rounded-2xl px-5 py-4 text-left transition-all hover:border-[#E5C16C]/60 hover:bg-[#102342]/85 lg:col-span-4"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <CountryFlag code={activePathway.flag} size={34} />
              <div className="min-w-0">
                <div className="truncate font-serif text-base font-semibold text-white sm:text-lg">
                  {activePathway.code} – {activePathway.country}
                </div>
                <div className="truncate text-xs font-medium text-[#7DD3FC]">
                  {activePathway.routeType} • {activePathway.authority}
                </div>
              </div>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5C16C]/35 bg-[#E5C16C]/10 text-[#F5DF9E] transition-transform group-hover:translate-x-1">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
