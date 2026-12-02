"use client";

import React from "react";
import { Award, BookOpen, Globe2, GraduationCap, ShieldCheck } from "lucide-react";
import { TiltCard } from "@/components/TiltCard";

const CREDENTIAL_PILLS = [
  { icon: GraduationCap, label: "MSc Neurorehabilitation — Oxford Brookes, UK" },
  { icon: ShieldCheck, label: "HCPC Registered Physiotherapist (UK)" },
  { icon: Award, label: "BPTh (MUHS) • MIAP • Founded 2012" },
  { icon: Globe2, label: "DHA • DOH • MOH • NPTE • PCE • APC • CORU • Germany" },
  { icon: BookOpen, label: "Author of 4 Published Physiotherapy Books" },
] as const;

export function FounderSection() {
  return (
    <section id="founder" className="bg-[#F4F7FB] pb-18 pt-2 sm:pb-22">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <TiltCard
          maxTilt={2.5}
          glowColor="rgba(229, 193, 108, 0.14)"
          className="rounded-3xl border border-[#E5C16C]/35 bg-gradient-to-br from-[#061122] via-[#0B1D38] to-[#050D1A] p-7 text-white shadow-[0_28px_70px_-28px_rgba(5,13,26,0.85)] sm:p-10 lg:p-12"
        >
          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Uploaded Clinical Founder Portrait */}
            <div className="mx-auto w-full max-w-[260px] lg:col-span-3 lg:max-w-none">
              <div className="relative overflow-hidden rounded-2xl border border-[#E5C16C]/55 bg-[#081529] p-1.5 shadow-[0_20px_45px_-16px_rgba(0,0,0,0.8)]">
                <img
                  src="/images/dr-khyati-shah.jpg"
                  alt="Dr. Khyati M. Shah, Founder of PhysioSphere, in clinical physiotherapy scrubs"
                  className="aspect-[3/4] w-full rounded-xl object-cover object-top"
                />
                <div className="mt-2 flex items-center justify-between px-2 pb-1 text-[11px] font-medium text-[#F5DF9E]">
                  <span>Dr. Khyati M. Shah</span>
                  <span className="text-slate-300">Est. 2012</span>
                </div>
              </div>
            </div>

            {/* Authentic Founder Story */}
            <div className="lg:col-span-5">
              <span className="text-xs font-semibold tracking-[0.16em] text-[#F5DF9E] uppercase">
                Meet the Founder
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
                Dr. Khyati M. Shah
              </h2>
              <p className="mt-1.5 text-sm font-medium text-[#7DD3FC]">
                Physiotherapist, Author &amp; Global Licensure Mentor
              </p>

              <p className="mt-5 text-sm leading-relaxed text-slate-200 sm:text-base">
                Established in <strong className="text-white">2012</strong>,
                PhysioSphere began by guiding physiotherapists through HCPC
                registration and UK placements. Over the past 14+ years, we have
                expanded across nine international licensure pathways—helping{" "}
                <strong className="text-white">1,500+ physiotherapists</strong>{" "}
                successfully obtain their licenses and launch global clinical
                careers.
              </p>

              <p className="mt-3.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                Dr. Khyati holds a Bachelor’s degree in Physiotherapy (MUHS) and
                a Master’s degree in Neurorehabilitation from{" "}
                <strong className="text-[#F5DF9E]">
                  Oxford Brookes University, UK
                </strong>
                . Driven by a passion for clinical teaching and mentorship, she
                personally guides professionals through exam strategy,
                credentialing, and career transitions.
              </p>
            </div>

            {/* Stacked Dark Glass Credential & Pathway Pills */}
            <div className="lg:col-span-4">
              <ul className="space-y-3">
                {CREDENTIAL_PILLS.map((cred) => {
                  const Icon = cred.icon;
                  return (
                    <li
                      key={cred.label}
                      className="flex items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-3 text-sm text-slate-100 backdrop-blur-md transition-colors hover:border-[#E5C16C]/50 hover:bg-white/[0.09]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E5C16C]/35 bg-[#E5C16C]/12 text-[#F5DF9E]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="leading-snug">{cred.label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </TiltCard>
      </div>
    </section>
  );
}
