"use client";

import React, { useRef } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  ClipboardCheck,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Infinity as InfinityIcon,
  ShieldCheck,
  Target,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { TiltCard } from "@/components/TiltCard";
import {
  GoldWaveDivider,
  LaurelHeading,
  useGsapStagger,
} from "@/components/LuxuryPrimitives";

const FEATURE_CARDS = [
  {
    icon: Calendar,
    title: "14+ Years",
    subtitle: "of Real-World Experience",
    highlight: true,
  },
  {
    icon: Users,
    title: "1,500+",
    subtitle: "Physiotherapists Guided Globally",
    highlight: true,
  },
  {
    icon: Target,
    title: "95%",
    subtitle: "Licensing & Exam Success Rate",
    highlight: true,
  },
  {
    icon: Globe2,
    title: "9",
    subtitle: "International Licensure Pathways",
    highlight: true,
  },
  {
    icon: BookOpen,
    title: "4",
    subtitle: "Published Physiotherapy Textbooks",
    highlight: true,
  },
  {
    icon: UserCheck,
    title: "1-on-1",
    subtitle: "Personalized Counseling & Coaching",
    highlight: true,
  },
  {
    icon: ClipboardCheck,
    title: "Expert Exam Preparation",
    subtitle: "with Structured Guidance",
    highlight: false,
  },
  {
    icon: GraduationCap,
    title: "Evidence-Based & Practical Learning",
    subtitle: "for Exam & Clinical Readiness",
    highlight: false,
  },
  {
    icon: TrendingUp,
    title: "Global Career Growth",
    subtitle: "with the Right Credentials",
    highlight: false,
  },
] as const;

const BENEFIT_PILLARS = [
  { icon: Award, label: "Trusted Expertise" },
  { icon: Globe2, label: "Global Approach" },
  { icon: HeartHandshake, label: "Student-Centric Approach" },
  { icon: ShieldCheck, label: "Ethical & Transparent Guidance" },
  { icon: InfinityIcon, label: "Long-Term Career Support" },
] as const;

interface WhyChooseSectionProps {
  onBookCounseling?: () => void;
}

export function WhyChooseSection({ onBookCounseling }: WhyChooseSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useGsapStagger(sectionRef, "[data-why-card]");

  const handleBook = () => {
    if (onBookCounseling) {
      onBookCounseling();
      return;
    }
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="why-us"
      ref={sectionRef}
      className="relative overflow-hidden bg-white"
    >
      {/* Top Dark Sapphire Educational Stage */}
      <div className="stage-sapphire-dark relative overflow-hidden pb-0 pt-16 text-white sm:pt-20">
        {/* Left Photorealistic Architectural Clinic Flank (3D Spine, Plant & Stacked Textbooks) */}
        <img
          src="/images/env/why-left-studio.jpg"
          alt=""
          aria-hidden="true"
          className="env-fade-right pointer-events-none absolute bottom-10 left-0 top-6 hidden w-[210px] select-none object-cover object-left opacity-92 xl:block 2xl:w-[250px]"
        />
        {/* Right Photorealistic Architectural Clinic Flank (Luminous Sapphire Globe & Stethoscope) */}
        <img
          src="/images/env/why-right-studio.jpg"
          alt=""
          aria-hidden="true"
          className="env-fade-left pointer-events-none absolute bottom-10 right-0 top-6 hidden w-[225px] select-none object-cover object-right opacity-92 xl:block 2xl:w-[270px]"
        />

        {/* Ambient Architectural Light Beams */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-[#E2B765]/14 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-[#38BDF8]/18 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
            prefix="Why Choose"
            highlight="PhysioSphere?"
            subtitle="A Trusted Global Partner for Physiotherapy Licensure & Exam Success"
          />

          {/* 3x3 Grid of 9 Illuminated Sapphire Glass Feature Cards */}
          <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:max-w-[54rem]">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <TiltCard
                  key={card.title}
                  maxTilt={5}
                  glowColor="rgba(226, 183, 101, 0.22)"
                  className="glass-sapphire-card group rounded-2xl p-5 transition-all hover:border-[#FFE5A0]/70"
                >
                  <div
                    data-why-card
                    className="relative z-10 flex items-center gap-4"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E2B765]/40 bg-[#E2B765]/12 text-[#FFE5A0] shadow-[0_0_20px_rgba(226,183,101,0.18)]">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3
                        className={`font-serif font-bold leading-tight ${
                          card.highlight
                            ? "text-xl text-gold-gradient sm:text-2xl"
                            : "text-base text-white sm:text-lg"
                        }`}
                      >
                        {card.title}
                      </h3>
                      <p className="mt-1 text-xs leading-snug text-slate-300">
                        {card.subtitle}
                      </p>
                    </div>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </div>

        {/* Sweeping Champagne-Gold Wave into Porcelain Benefit Strip */}
        <div className="mt-14">
          <GoldWaveDivider fill="#FFFFFF" />
        </div>
      </div>

      {/* Lower Porcelain-White Benefit Strip + Liquid Gold CTA */}
      <div className="relative bg-white pb-16 pt-6 text-[#060D1A] sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {BENEFIT_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.label}
                  className={`flex flex-col items-center text-center ${
                    idx < BENEFIT_PILLARS.length - 1
                      ? "lg:border-r lg:border-slate-200/90 lg:pr-4"
                      : ""
                  }`}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E2B765]/55 bg-[#FDF7E7] text-[#9A6B16] shadow-sm">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="mt-2.5 text-sm font-semibold leading-snug text-[#060D1A]">
                    {pillar.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-9 text-center">
            <button
              type="button"
              onClick={handleBook}
              className="btn-gold inline-flex cursor-pointer items-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-bold sm:text-base"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Book a Free Counseling Session</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
