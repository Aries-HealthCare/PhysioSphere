"use client";

import React, { useRef } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Globe2,
  GraduationCap,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import {
  AnimatedStatValue,
  GoldWaveDivider,
  useGsapStagger,
} from "@/components/LuxuryPrimitives";

const CREDENTIAL_TILES = [
  {
    icon: GraduationCap,
    title: "BPTh",
    subtitle: "MUHS",
  },
  {
    icon: Award,
    title: "MIAP",
    subtitle: "Member",
  },
  {
    icon: GraduationCap,
    title: "MSc",
    subtitle: "Neurorehabilitation — Oxford Brookes University, UK",
  },
  {
    icon: ShieldCheck,
    title: "HCPC",
    subtitle: "Registered (UK)",
  },
  {
    icon: BookOpen,
    title: "Author",
    subtitle: "4 Physiotherapy Textbooks",
  },
] as const;

const IMPACT_RIBBON = [
  {
    icon: Users,
    target: 1500,
    suffix: "+",
    fallback: "1,500+",
    label: "Physiotherapists Guided Globally",
  },
  {
    icon: Target,
    target: 95,
    suffix: "%",
    fallback: "95%",
    label: "Licensing & Exam Success Rate",
  },
  {
    icon: Globe2,
    target: 9,
    suffix: "",
    fallback: "9",
    label: "International Licensure Pathways",
  },
  {
    icon: BookOpen,
    target: 4,
    suffix: "",
    fallback: "4",
    label: "Published Physiotherapy Textbooks",
  },
] as const;

export function FounderSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useGsapStagger(sectionRef, "[data-cred-tile]");

  return (
    <section
      id="founder"
      ref={sectionRef}
      className="relative overflow-hidden bg-white"
    >
      {/* Top Cinematic Midnight Sapphire Founder Stage */}
      <div className="relative overflow-hidden bg-[#030812] text-white">
        {/* Supplied 1672x941 Executive Founder Academic Office Background */}
        <img
          src="/images/backgrounds/06-founder-office.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#040C1B]/52 via-[#051023]/62 to-[#040C1B]/82"
        />
        <div
          aria-hidden="true"
          className="light-sweep-beam pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-[#FFE5A0]/[0.06] to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 pb-16 pt-16 sm:px-6 sm:pb-20 sm:pt-20 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left: Approved Studio Founder Portrait Organically Integrated into Academic Library */}
            <div className="relative lg:col-span-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(circle_at_42%_48%,rgba(226,183,101,0.26),rgba(56,189,248,0.14)_52%,transparent_75%)] blur-2xl"
              />
              <div className="group relative mx-auto max-w-[490px] overflow-hidden rounded-[2rem]">
                <img
                  src="/images/dr-khyati-shah.jpg"
                  alt="Dr. Khyati M. Shah, Founder of PhysioSphere, in embroidered navy clinical scrubs with arms folded"
                  className="env-fade-oval aspect-[4/3] w-full object-cover object-left transition-transform duration-700 ease-out group-hover:scale-[1.02] sm:aspect-[10/9]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#040D1D] via-[#040D1D]/45 to-transparent"
                />
                <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between text-xs font-semibold">
                  <span className="font-serif text-sm text-[#FFE5A0] drop-shadow">
                    Dr. Khyati M. Shah
                  </span>
                  <span className="rounded-full border border-[#E2B765]/60 bg-[#050D1A]/85 px-3 py-0.5 text-[11px] text-[#FFE5A0] backdrop-blur-md">
                    Founded 2012
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Editorial Serif Authority Profile & Animated Credential Cards */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-4">
                <BrandMark size="sm" />
                <span
                  aria-hidden="true"
                  className="hidden h-px flex-1 bg-gradient-to-r from-[#E2B765]/55 to-transparent sm:block"
                />
              </div>

              <p className="mt-4 text-xs font-bold tracking-[0.26em] text-slate-200 uppercase">
                Meet the Founder
              </p>
              <h2 className="mt-1.5 font-serif text-4xl font-bold tracking-tight text-gold-gradient sm:text-5xl">
                Dr. Khyati M. Shah
              </h2>
              <p className="mt-2 text-sm font-medium tracking-wide text-slate-200 sm:text-base">
                Physiotherapist &nbsp;|&nbsp; Educator &nbsp;|&nbsp; Global
                Licensure Mentor
              </p>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Established in <strong className="text-white">2012</strong>,
                PhysioSphere began by helping candidates with HCPC registration
                and UK placements and has expanded across nine international
                licensure pathways—including HCPC, CORU, NPTE, CPTE, APC, DHA,
                DOH (HAAD), MOH, and Germany.
              </p>

              {/* 5 Glass Gold-Bordered Credential Cards */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {CREDENTIAL_TILES.map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <div
                      key={tile.title}
                      data-cred-tile
                      className="flex flex-col items-center rounded-2xl border border-[#E2B765]/45 bg-[#071832]/82 px-2.5 py-3.5 text-center backdrop-blur-md transition-all hover:border-[#FFE5A0] hover:bg-[#0B2346]/85"
                    >
                      <Icon
                        className="h-5 w-5 text-[#FFE5A0]"
                        aria-hidden="true"
                      />
                      <div className="mt-2 font-serif text-sm font-bold text-white sm:text-base">
                        {tile.title}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-slate-300">
                        {tile.subtitle}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Full-Width Frosted Gold-Bordered 4-Metric Ribbon */}
              <div className="mt-5 grid grid-cols-2 gap-4 rounded-2xl border border-[#E2B765]/45 bg-[#061326]/85 px-4 py-4 shadow-[0_14px_38px_-14px_rgba(0,0,0,0.7)] backdrop-blur-md sm:grid-cols-4">
                {IMPACT_RIBBON.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="flex items-start gap-2.5 border-white/10 sm:border-r sm:pr-2 sm:last:border-r-0 sm:last:pr-0"
                    >
                      <Icon
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#E2B765]"
                        aria-hidden="true"
                      />
                      <div>
                        <div className="font-serif text-xl font-bold leading-none text-[#FFE5A0]">
                          <AnimatedStatValue
                            target={stat.target}
                            suffix={stat.suffix}
                            fallbackText={stat.fallback}
                            animate={false}
                          />
                        </div>
                        <div className="mt-1 text-[11px] leading-tight text-slate-300">
                          {stat.label}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <GoldWaveDivider fill="#FFFFFF" />
      </div>

      {/* Authentic Founder Mentorship Overview Strip (No Invented Quotes / No Fake Video) */}
      <div className="bg-white py-10 text-[#060D1A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#ECE4D4] bg-gradient-to-r from-[#FFFDF8] via-[#FFFFFF] to-[#F7FAFE] p-7 shadow-[0_14px_40px_-24px_rgba(11,23,42,0.14)] lg:grid-cols-12 sm:p-9">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <span className="font-serif text-xl font-bold text-[#060D1A]">
                  About Dr. Khyati M. Shah’s Mentorship
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-14 bg-gradient-to-r from-[#C99A3B] to-transparent"
                />
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                Holding a Bachelor’s degree in Physiotherapy (MUHS) and a
                Master’s degree in Neurorehabilitation from{" "}
                <strong className="text-[#060D1A]">
                  Oxford Brookes University, UK
                </strong>
                , Dr. Khyati Shah founded PhysioSphere in 2012 driven by a
                passion for teaching and mentorship. She has guided over{" "}
                <strong className="text-[#060D1A]">
                  1,500+ physiotherapy professionals
                </strong>{" "}
                through exam preparation, licensing processes, and international
                career transitions.
              </p>
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-slate-200/80 pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <p className="text-sm leading-relaxed text-slate-600">
                Every candidate begins with an individual evaluation of their
                academic background and goals—never a one-size-fits-all template.
              </p>
              <div>
                <a
                  href="#contact"
                  className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
                >
                  <span>Book 1-on-1 Profile Evaluation</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
