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
    <section id="process" className="bg-[#F4F7FB] pb-18 pt-4 text-[#0B172A] sm:pb-22">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Side-by-Side Split: Dark Sample Mock Test Lab + Light 5-Step Journey Card */}
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <MockTestLab activePathwayName={activePathwayName} />
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_18px_45px_-22px_rgba(11,23,42,0.16)] sm:p-8 lg:col-span-6">
            <div>
              <span className="text-xs font-semibold tracking-[0.14em] text-[#9A6B16] uppercase">
                How We Work
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#0B172A] sm:text-3xl">
                Your Journey to Global Registration in 5 Simple Steps
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Most candidates struggle not because of a lack of knowledge, but
                due to a lack of proper strategy and guidance. We bridge that
                gap step by step.
              </p>

              <ol className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {JOURNEY_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.step}
                      className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-[#F8FAFD] p-4 transition-colors hover:border-[#E5C16C]/60 hover:bg-white"
                    >
                      <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-full border border-[#C99A3B]/55 bg-[#FDF7E7] text-[#8A5D10]">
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

        {/* Pain Points vs. The PhysioSphere Advantage Contrast Bar */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-sm">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#0B172A]">
              <HelpCircle className="h-5 w-5 text-[#0B63A8]" aria-hidden="true" />
              <h3>Confused About Working Abroad?</h3>
            </div>
            <ul className="mt-4 space-y-2.5">
              {PAIN_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0B63A8]"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm font-semibold text-[#0B63A8]">
              Look no further — we’ve got you covered.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5C16C]/45 bg-gradient-to-br from-[#FFFDF7] to-white p-6 shadow-sm">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#0B172A]">
              <Award className="h-5 w-5 text-[#9A6B16]" aria-hidden="true" />
              <h3>Why Physiotherapists Choose PhysioSphere</h3>
            </div>
            <ul className="mt-4 space-y-2.5">
              {ADVANTAGES.map((adv) => (
                <li
                  key={adv}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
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
