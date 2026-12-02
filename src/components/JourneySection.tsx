"use client";

import React from "react";
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileCheck2,
  HelpCircle,
} from "lucide-react";
import { MockTestLab } from "@/components/MockTestLab";

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Evaluate Eligibility",
    detail: "Academic background & career goals review",
    icon: ClipboardCheck,
  },
  {
    step: "02",
    title: "Plan Your Pathway",
    detail: "Personalized country & licensure selection",
    icon: Compass,
  },
  {
    step: "03",
    title: "Prepare with Guidance",
    detail: "Targeted exam prep & 1-to-1 mentorship",
    icon: BookOpenCheck,
  },
  {
    step: "04",
    title: "Apply & Register",
    detail: "Step-by-step licensing & documentation",
    icon: FileCheck2,
  },
  {
    step: "05",
    title: "Achieve Licensure",
    detail: "Continuous support through job readiness",
    icon: Award,
  },
] as const;

const PAIN_POINTS = [
  "Want to work as a physiotherapist abroad but don’t know where to begin?",
  "Confused about which country will be most rewarding for your profile?",
  "Feeling overwhelmed by complex licensing and registration requirements?",
] as const;

const ADVANTAGES = [
  "Student-centered approach with dedicated 1-to-1 guidance",
  "Personalized country and international career selection strategy",
  "End-to-end support from initial application to job readiness",
  "95% success rate across international licensing and exams",
] as const;

interface JourneySectionProps {
  activePathwayName: string;
}

export function JourneySection({ activePathwayName }: JourneySectionProps) {
  return (
    <section
      id="process"
      className="relative overflow-hidden bg-[#F4F5F8] pb-20 pt-6 text-[#0B172A] sm:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Side-by-Side Split: Dark Sample Mock Test Lab + Warm Ivory 5-Step Journey Card */}
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <MockTestLab activePathwayName={activePathwayName} />
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[#ECE4D4] bg-gradient-to-br from-[#FFFFFF] via-[#FFFDF9] to-[#FAF6EE] p-6 shadow-[0_22px_55px_-26px_rgba(11,23,42,0.18)] sm:p-8 lg:col-span-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold tracking-[0.18em] text-[#9A6B16] uppercase">
                  How We Work
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-16 bg-gradient-to-r from-[#C99A3B]/60 to-transparent"
                />
              </div>

              <h2 className="mt-2.5 font-serif text-3xl font-bold leading-tight text-[#0B172A] sm:text-[2.1rem]">
                Your Journey to Global Registration in 5 Simple Steps
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Most candidates struggle not because of a lack of knowledge, but
                due to a lack of proper strategy and guidance. We bridge that
                gap step by step.
              </p>

              <ol className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {JOURNEY_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.step}
                      className="flex items-start gap-3.5 rounded-2xl border border-[#EFE7D7] bg-[#FDFBF7] p-4 shadow-[0_6px_18px_-12px_rgba(11,23,42,0.14)] transition-all hover:border-[#C99A3B]/65 hover:bg-white"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D8B465]/60 bg-[#FAF1DB] text-[#9A6B16]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold tracking-wider text-[#9A6B16] uppercase">
                          Step {item.step}
                        </div>
                        <h3 className="text-sm font-bold text-[#0B172A]">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {item.detail}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>

        {/* Bottom 2-Column Duo: Confused About Working Abroad + Why Physiotherapists Choose PhysioSphere */}
        <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200/85 bg-white p-6 shadow-[0_16px_42px_-24px_rgba(11,23,42,0.16)] sm:p-7">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-50 text-[#0B63A8] ring-1 ring-sky-200">
                  <HelpCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-serif text-xl font-bold text-[#0B172A] sm:text-2xl">
                  Confused About Working Abroad?
                </h3>
              </div>

              <ul className="mt-5 space-y-3">
                {PAIN_POINTS.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0B63A8]"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5">
              <span className="inline-block rounded-full bg-sky-100/85 px-4 py-1.5 font-serif text-sm font-bold italic text-[#0B63A8]">
                Look no further — we’ve got you covered.
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E5C16C]/50 bg-gradient-to-br from-[#FFFDF9] via-[#FDF8EC] to-[#F6EBD2] p-6 shadow-[0_16px_42px_-24px_rgba(154,107,22,0.22)] sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FAF0D7] text-[#9A6B16] ring-1 ring-[#D8B465]/60">
                <Award className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-serif text-xl font-bold text-[#0B172A] sm:text-2xl">
                Why Physiotherapists Choose PhysioSphere
              </h3>
            </div>

            <ul className="mt-5 space-y-3">
              {ADVANTAGES.map((adv) => (
                <li
                  key={adv}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-800"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                    aria-hidden="true"
                  />
                  <span>{adv}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
