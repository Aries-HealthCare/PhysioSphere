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
  LaurelHeading,
  useGsapStagger,
} from "@/components/LuxuryPrimitives";
import {
  CinematicSection,
  PorcelainBenefitStrip,
} from "@/components/CinematicSection";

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
    <CinematicSection
      id="why-us"
      sectionRef={sectionRef}
      roomBackdrop="/images/rooms/room-why.webp"
      stageClassName="pb-16 pt-16 sm:pb-20 sm:pt-20"
      midground={
        <>
          {/* Left Architectural Clinic Flank (3D Spine, Plant & Stacked Textbooks) */}
          <img
            src="/images/env/why-left-studio.jpg"
            alt=""
            aria-hidden="true"
            className="env-fade-right pointer-events-none absolute bottom-4 left-0 top-4 hidden w-[230px] select-none object-cover object-left opacity-92 lg:block xl:w-[310px] 2xl:w-[385px]"
          />
          {/* Right Architectural Clinic Flank (Luminous Sapphire Globe & Stethoscope) */}
          <img
            src="/images/env/why-right-studio.jpg"
            alt=""
            aria-hidden="true"
            className="env-fade-left pointer-events-none absolute bottom-4 right-0 top-4 hidden w-[240px] select-none object-cover object-right opacity-92 lg:block xl:w-[325px] 2xl:w-[405px]"
          />
        </>
      }
      bottomTransition={
        <PorcelainBenefitStrip
          pillars={BENEFIT_PILLARS}
          cta={
            <button
              type="button"
              onClick={handleBook}
              className="btn-gold inline-flex cursor-pointer items-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-bold sm:text-base"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Book a Free Counseling Session</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          }
        />
      }
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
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
        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:max-w-[50rem] lg:grid-cols-3 xl:max-w-[56rem]">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <TiltCard
                key={card.title}
                maxTilt={5}
                glowColor="rgba(226, 183, 101, 0.25)"
                className="glass-sapphire-card group rounded-2xl p-5"
              >
                <div
                  data-why-card
                  className="relative z-10 flex items-center gap-4"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E2B765]/50 bg-[#E2B765]/14 text-[#FFE5A0] shadow-[0_0_22px_rgba(226,183,101,0.24)]">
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
    </CinematicSection>
  );
}
