"use client";

import React from "react";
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

const CREDENTIAL_TILES = [
  {
    icon: GraduationCap,
    title: "BPTh",
    subtitle: "(MUHS)",
  },
  {
    icon: Award,
    title: "MIAP",
    subtitle: "Member",
  },
  {
    icon: GraduationCap,
    title: "MSc",
    subtitle: "Neurorehabilitation (Oxford Brookes University, UK)",
  },
  {
    icon: ShieldCheck,
    title: "HCPC",
    subtitle: "Registered (UK)",
  },
] as const;

const IMPACT_RIBBON = [
  {
    icon: Users,
    value: "1,500+",
    label: "Physiotherapists Guided Globally",
  },
  {
    icon: Target,
    value: "95%",
    label: "Licensing & Exam Success Rate",
  },
  {
    icon: Globe2,
    value: "9",
    label: "International Licensure Pathways",
  },
  {
    icon: BookOpen,
    value: "4",
    label: "Published Physiotherapy Textbooks",
  },
] as const;

export function FounderSection() {
  return (
    <section id="founder" className="relative overflow-hidden bg-white">
      {/* Top Cinematic Full-Bleed Midnight Sapphire Founder Stage */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#06142B] via-[#0A2044] to-[#040D1E] text-white">
        {/* Sweeping Golden & Cyan Ambient Light Ribbons */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#E5C16C]/14 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-[#38BDF8]/15 blur-3xl"
        />

        <div className="mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-18 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left: Uploaded Studio Founder Portrait seamlessly blended into Sapphire stage */}
            <div className="relative lg:col-span-5">
              <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border border-[#E5C16C]/45 bg-[#0A1E3D] shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)]">
                <img
                  src="/images/dr-khyati-shah.jpg"
                  alt="Dr. Khyati M. Shah, Physiotherapist and Founder of PhysioSphere, in embroidered navy clinical scrubs"
                  className="aspect-[4/3] w-full object-cover object-left sm:aspect-[4/4]"
                />
                {/* Soft Vignette Integration */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/15"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#051024]/85 via-[#051024]/30 to-transparent"
                />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#F5DF9E]">Dr. Khyati M. Shah</span>
                  <span className="rounded-full border border-[#E5C16C]/45 bg-[#050D1A]/75 px-2.5 py-0.5 text-[11px] text-slate-200 backdrop-blur-md">
                    Founded 2012
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Golden Typography, 4 Credential Tiles, and 4-Metric Ribbon */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-4">
                <BrandMark size="sm" />
                <span
                  aria-hidden="true"
                  className="hidden h-px flex-1 bg-gradient-to-r from-[#E5C16C]/50 to-transparent sm:block"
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

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300">
                A globally recognized physiotherapy mentor with{" "}
                <strong className="text-white">14+ years of experience</strong>{" "}
                in clinical practice, academic publishing, and international
                licensure guidance—starting with HCPC &amp; UK placements in
                2012 and expanding across 9 global markets.
              </p>

              {/* 4 Glass Gold-Bordered Credential Cards */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {CREDENTIAL_TILES.map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <div
                      key={tile.title}
                      className="flex flex-col items-center rounded-2xl border border-[#E5C16C]/40 bg-[#071832]/80 px-3 py-4 text-center backdrop-blur-md transition-colors hover:border-[#F5DF9E]"
                    >
                      <Icon
                        className="h-5 w-5 text-[#F5DF9E]"
                        aria-hidden="true"
                      />
                      <div className="mt-2 font-serif text-base font-bold text-white">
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
              <div className="mt-5 grid grid-cols-2 gap-4 rounded-2xl border border-[#E5C16C]/45 bg-[#061326]/85 px-4 py-4 shadow-[0_14px_38px_-14px_rgba(0,0,0,0.7)] backdrop-blur-md sm:grid-cols-4">
                {IMPACT_RIBBON.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="flex items-start gap-2.5 border-white/10 sm:border-r sm:pr-2 sm:last:border-r-0 sm:last:pr-0"
                    >
                      <Icon
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#E5C16C]"
                        aria-hidden="true"
                      />
                      <div>
                        <div className="font-serif text-xl font-bold leading-none text-[#F5DF9E]">
                          {stat.value}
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

        {/* Sweeping Golden-Pearl Wave Divider into Mission Quote Strip */}
        <svg
          viewBox="0 0 1440 86"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="relative -mb-px block h-12 w-full sm:h-16"
        >
          <path
            d="M0 32 C320 96, 780 -12, 1440 52 L1440 86 L0 86 Z"
            fill="#FFFFFF"
          />
          <path
            d="M0 32 C320 96, 780 -12, 1440 52"
            stroke="#E5C16C"
            strokeWidth="3"
          />
        </svg>
      </div>

      {/* Bottom Pearl "From the Founder" Mission Quote & Mentorship Bridge */}
      <div className="bg-white pb-6 pt-8 text-[#0B172A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#ECE4D4] bg-gradient-to-r from-[#FFFDF8] via-[#FFFFFF] to-[#F7FAFE] p-7 shadow-[0_14px_40px_-24px_rgba(11,23,42,0.14)] lg:grid-cols-12 sm:p-9">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="font-serif text-4xl leading-none text-[#C99A3B]"
                >
                  “
                </span>
                <span className="font-serif text-xl font-bold text-[#0B172A]">
                  From the Founder
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-14 bg-gradient-to-r from-[#C99A3B] to-transparent"
                />
              </div>

              <blockquote className="mt-3 font-serif text-lg italic leading-relaxed text-slate-700 sm:text-xl">
                “My mission is to empower physiotherapists worldwide with the
                right knowledge, exam preparation, and guidance to build a
                successful international career.”
              </blockquote>
              <p className="mt-3 text-sm font-semibold text-[#9A6B16]">
                — Dr. Khyati M. Shah, BPTh, MIAP, MSc Neurorehabilitation (Oxford Brookes, UK), HCPC
              </p>
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-slate-200/80 pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <p className="text-sm leading-relaxed text-slate-600">
                Driven by a passion for clinical teaching and personalized
                mentorship, Dr. Khyati works directly with every candidate from
                initial country evaluation to exam readiness and global
                licensure.
              </p>
              <div>
                <a
                  href="#contact"
                  className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                >
                  <span>Book 1-on-1 Mentorship Evaluation</span>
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
