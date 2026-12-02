"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Calendar,
  Globe2,
  GraduationCap,
  Laptop,
  Minus,
  Plus,
  Scale,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { FAQS } from "@/data/faqs";
import { LaurelHeading } from "@/components/LuxuryPrimitives";
import {
  CinematicSection,
  PorcelainBenefitStrip,
} from "@/components/CinematicSection";

const FAQ_ICONS = [Target, Scale, Users, Laptop, BookOpen, Calendar] as const;

const FAQ_PILLARS = [
  { icon: ShieldCheck, label: "Expert Guidance" },
  { icon: GraduationCap, label: "Exam-Ready Preparation" },
  { icon: Globe2, label: "Global Pathways" },
  { icon: Users, label: "1-on-1 Mentorship" },
  { icon: BookOpen, label: "Trusted Resources" },
] as const;

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0]?.id ?? null);

  return (
    <CinematicSection
      id="faq"
      roomBackdrop="/images/backgrounds/08-faq-library.webp"
      bgPosition="object-left-bottom"
      gradeClassName="bg-gradient-to-r from-[#030A18]/22 via-[#041024]/56 to-[#030A18]/78"
      stageClassName="pb-22 pt-16 sm:pb-28 sm:pt-20"
      bottomTransition={<PorcelainBenefitStrip pillars={FAQ_PILLARS} flipWave />}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <LaurelHeading
          prefix="Frequently Asked"
          highlight="Questions"
          subtitle="Clear answers about country selection, 1-to-1 mentorship, mock tests, and licensure registration."
        />

        <div className="mt-3 flex justify-center">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E2B765]/40 bg-[#E2B765]/12 text-[#FFE5A0]">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Open Left Showcase Window letting the Supplied 1672x941 Luminous Globe, Stacked Books & Stethoscope shine cleanly */}
          <div className="hidden lg:col-span-5 lg:block" aria-hidden="true" />

          {/* Right Luxury Sapphire-Glass + Porcelain-Expanded Accordion */}
          <div className="space-y-3 lg:col-span-7">
              {FAQS.map((faq, idx) => {
                const isOpen = openId === faq.id;
                const Icon = FAQ_ICONS[idx % FAQ_ICONS.length];

                return (
                  <div
                    key={faq.id}
                    className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                      isOpen
                        ? "border-[#E2B765] bg-[#FFFDF8] text-[#060D1A] shadow-[0_18px_46px_-18px_rgba(0,0,0,0.8),0_0_28px_-8px_rgba(226,183,101,0.45)]"
                        : "glass-sapphire-card text-white hover:border-[#FFE5A0]/70"
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${faq.id}`}
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                    >
                      <span className="flex items-center gap-3.5">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                            isOpen
                              ? "border-[#E2B765]/70 bg-[#FDF5E0] text-[#9A6B16]"
                              : "border-[#E2B765]/40 bg-[#E2B765]/12 text-[#FFE5A0]"
                          }`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span
                          className={`font-serif text-base font-bold sm:text-lg ${
                            isOpen ? "text-[#060D1A]" : "text-white"
                          }`}
                        >
                          {faq.question}
                        </span>
                      </span>

                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isOpen
                            ? "border-[#C99A3B] bg-[#FDF6E3] text-[#9A6B16]"
                            : "border-[#E2B765]/55 bg-[#071B30] text-[#FFE5A0]"
                        }`}
                      >
                        {isOpen ? (
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div
                        id={`faq-panel-${faq.id}`}
                        className="px-5 pb-6 sm:px-6"
                      >
                        <div className="border-l-2 border-[#E2B765] pl-4 text-sm leading-relaxed text-slate-700 sm:ml-12 sm:text-base">
                          {faq.answer}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </CinematicSection>
  );
}
