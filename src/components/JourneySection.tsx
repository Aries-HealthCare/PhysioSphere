"use client";

import React, { useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calendar,
  ChevronsRight,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  Plane,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { CountryFlag } from "@/components/Flags";
import {
  GoldWaveDivider,
  LaurelHeading,
  useGsapStagger,
} from "@/components/LuxuryPrimitives";
import type { FlagCode } from "@/data/pathways";

const JOURNEY_STEPS = [
  {
    number: "01",
    title: "1. Evaluate",
    shortDesc: "Your Profile & Eligibility",
    detail:
      "We start with a thorough evaluation of your academic background, clinical experience, and career goals to determine which international pathways fit your profile best.",
    icon: ClipboardCheck,
  },
  {
    number: "02",
    title: "2. Plan",
    shortDesc: "Your Exam & Licensing Strategy",
    detail:
      "Together we select your target country and build a clear, personalized timeline covering documentation, eligibility milestones, and preparation priorities.",
    icon: Target,
  },
  {
    number: "03",
    title: "3. Prepare",
    shortDesc: "With Expert Coaching & Resources",
    detail:
      "Structured 1-to-1 exam preparation, high-yield clinical concepts, mock practice, and Dr. Khyati M. Shah's licensure textbooks keep your study focused and efficient.",
    icon: GraduationCap,
  },
  {
    number: "04",
    title: "4. Apply",
    shortDesc: "Documentation & Registration",
    detail:
      "Receive step-by-step guidance across credential verification, competency dossiers, and licensing applications for exam-based and registration-based routes.",
    icon: FileCheck2,
  },
  {
    number: "05",
    title: "5. Practice",
    shortDesc: "International Career Readiness",
    detail:
      "Continuous mentorship helps bridge the final transition from licensure preparation to confident international clinical readiness.",
    icon: Plane,
  },
] as const;

const QUICK_COUNTRIES: ReadonlyArray<{
  id: string;
  label: string;
  flag: FlagCode;
}> = [
  { id: "hcpc", label: "UK", flag: "gb" },
  { id: "pce", label: "Canada", flag: "ca" },
  { id: "apc", label: "Australia", flag: "au" },
  { id: "npte", label: "USA", flag: "us" },
  { id: "germany", label: "Germany", flag: "de" },
  { id: "dha", label: "UAE (DHA/DOH/MOH)", flag: "ae" },
];

const SUPPORT_PILLARS = [
  { icon: ShieldCheck, label: "Country-Specific Guidance" },
  { icon: BookOpen, label: "Exam Preparation Support" },
  { icon: Users, label: "1-on-1 Expert Mentorship" },
  { icon: FileCheck2, label: "Documentation & Application Help" },
  { icon: Briefcase, label: "Career Readiness Support" },
] as const;

interface JourneySectionProps {
  activePathwayId?: string;
  onSelectPathway?: (pathwayId: string) => void;
  onStartJourney?: () => void;
}

export function JourneySection({
  activePathwayId,
  onSelectPathway,
  onStartJourney,
}: JourneySectionProps) {
  const [selectedStep, setSelectedStep] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  useGsapStagger(sectionRef, "[data-journey-node]");

  const activeStepData = JOURNEY_STEPS[selectedStep];

  const handleStart = () => {
    if (onStartJourney) {
      onStartJourney();
      return;
    }
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="process"
      ref={sectionRef}
      className="relative overflow-hidden bg-white"
    >
      {/* Top Cinematic Sapphire Registration Journey Stage */}
      <div className="stage-sapphire-dark relative overflow-hidden pt-16 text-white sm:pt-20">
        {/* Left Photorealistic Global Licensure Passport, Luminous Globe & Stethoscope Flank */}
        <img
          src="/images/env/journey-left-props.jpg"
          alt=""
          aria-hidden="true"
          className="env-fade-right pointer-events-none absolute bottom-12 left-0 top-10 hidden w-[235px] select-none object-contain object-left-bottom opacity-95 xl:block 2xl:w-[275px]"
        />
        {/* Right Photorealistic Golden World Landmarks Skyline & Soaring Jet Flank */}
        <img
          src="/images/env/journey-right-skyline.jpg"
          alt=""
          aria-hidden="true"
          className="env-fade-left pointer-events-none absolute bottom-12 right-0 top-6 hidden w-[240px] select-none object-contain object-right-bottom opacity-95 xl:block 2xl:w-[285px]"
        />

        {/* Decorative Ascending Jet Trail SVG */}
        <svg
          viewBox="0 0 1200 180"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-6 hidden w-[460px] opacity-40 lg:block"
        >
          <path
            d="M40 165 C280 140, 620 92, 1140 24"
            stroke="url(#jet-arc)"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <defs>
            <linearGradient id="jet-arc" x1="40" y1="165" x2="1140" y2="24">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
              <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#FFE5A0" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
          <div className="mb-4 flex items-center justify-center gap-4">
            <span
              aria-hidden="true"
              className="hidden h-px w-20 bg-gradient-to-r from-transparent to-[#E2B765]/60 sm:block"
            />
            <BrandMark size="sm" />
            <span
              aria-hidden="true"
              className="hidden h-px w-20 bg-gradient-to-l from-transparent to-[#E2B765]/60 sm:block"
            />
          </div>

          <LaurelHeading
            prefix="Your Journey to"
            highlight="Global Registration"
            subtitle="Get step-by-step guidance for physiotherapy licensing, eligibility, and exam preparation in your target country."
          />

          {/* Country Quick-Filter Pills */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            {QUICK_COUNTRIES.map((country) => {
              const isSelected = activePathwayId === country.id;
              return (
                <button
                  key={country.id}
                  type="button"
                  onClick={() => {
                    onSelectPathway?.(country.id);
                    document
                      .getElementById("pathways")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                    isSelected
                      ? "border-[#FFE5A0] bg-[#E2B765]/20 text-[#FFE5A0] shadow-[0_0_20px_rgba(226,183,101,0.3)]"
                      : "border-white/18 bg-[#081A33]/85 text-slate-200 hover:border-[#E2B765]/60 hover:text-white"
                  }`}
                >
                  <CountryFlag code={country.flag} size={18} />
                  <span>{country.label}</span>
                </button>
              );
            })}
          </div>

          {/* Illuminated 5-Step Gold-Bordered Timeline Box */}
          <div className="relative mx-auto mt-10 max-w-4xl">
            <div className="mb-[-18px] flex justify-center relative z-20">
              <span className="btn-gold pointer-events-none inline-flex items-center rounded-full px-6 py-2 text-xs font-bold tracking-wide sm:text-sm">
                The Registration Pathway in 5 Simple Steps
              </span>
            </div>

            <div className="glass-obsidian relative rounded-3xl border-[#E2B765]/55 px-5 pb-7 pt-12 shadow-[0_24px_65px_-22px_rgba(0,0,0,0.85),0_0_32px_-12px_rgba(226,183,101,0.28)] sm:px-8">
              {/* Desktop Horizontal Connected Timeline / Mobile Vertical Connected Timeline */}
              <ol className="grid grid-cols-1 gap-4 lg:grid-cols-5 lg:gap-2">
                {JOURNEY_STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = idx === selectedStep;
                  return (
                    <li
                      key={step.number}
                      data-journey-node
                      className="relative flex items-center lg:flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedStep(idx)}
                        onMouseEnter={() => setSelectedStep(idx)}
                        aria-current={isActive ? "step" : undefined}
                        className={`group flex w-full cursor-pointer items-center gap-4 rounded-2xl border p-3.5 text-left transition-all lg:flex-col lg:p-4 lg:text-center ${
                          isActive
                            ? "border-[#FFE5A0]/80 bg-[#0D2548]/90 shadow-[0_0_26px_-6px_rgba(226,183,101,0.45)]"
                            : "border-transparent bg-transparent hover:border-[#E2B765]/35 hover:bg-white/[0.04]"
                        }`}
                      >
                        <div
                          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                            isActive
                              ? "border-[#FFE5A0] bg-gradient-to-br from-[#E2B765]/30 to-[#0B2242] text-[#FFE5A0] shadow-[0_0_24px_rgba(226,183,101,0.55)]"
                              : "border-[#E2B765]/55 bg-[#071933] text-[#E2B765]"
                          }`}
                        >
                          <Icon className="h-6 w-6" aria-hidden="true" />
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-serif text-base font-bold text-white sm:text-lg">
                            {step.title}
                          </h3>
                          <p className="mt-0.5 text-xs leading-snug text-slate-300">
                            {step.shortDesc}
                          </p>
                        </div>
                      </button>

                      {/* Gold Chevron Trail Connector on Desktop */}
                      {idx < JOURNEY_STEPS.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none hidden lg:flex absolute -right-2.5 top-9 z-10 text-[#E2B765]"
                        >
                          <ChevronsRight className="h-5 w-5" />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>

              {/* Interactive Step Deep-Dive Detail Strip */}
              <div
                aria-live="polite"
                className="mt-6 rounded-2xl border border-[#38BDF8]/30 bg-[#051226]/85 px-5 py-4 text-center text-sm leading-relaxed text-slate-200"
              >
                <span className="font-serif font-bold text-[#FFE5A0]">
                  Step {activeStepData.number} ({activeStepData.title.replace(/^\d+\.\s*/, "")}):{" "}
                </span>
                {activeStepData.detail}
              </div>
            </div>
          </div>

          <div className="mt-9 text-center">
            <button
              type="button"
              onClick={handleStart}
              className="btn-gold inline-flex cursor-pointer items-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-bold sm:text-base"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Start Your Global Licensing Journey</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <GoldWaveDivider fill="#FFFFFF" flip />
      </div>

      {/* Porcelain-White 5-Pillar Support Strip */}
      <div className="bg-white pb-16 pt-6 text-[#060D1A] sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {SUPPORT_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.label}
                  className={`flex flex-col items-center text-center ${
                    idx < SUPPORT_PILLARS.length - 1
                      ? "lg:border-r lg:border-slate-200 lg:pr-4"
                      : ""
                  }`}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E2B765]/55 bg-[#FDF7E7] text-[#9A6B16]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="mt-2.5 text-sm font-semibold leading-snug text-[#060D1A]">
                    {pillar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
