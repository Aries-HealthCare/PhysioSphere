"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import {
  REGISTRATION_UNIVERSE_COPY,
  getCountryRegistrationBannerCopy,
} from "@/data/registrationUniverse";
import { trackRegistrationFunnelEvent } from "@/lib/analytics";
import { saveRegistrationUniverseAttribution } from "@/lib/registrationAttribution";

interface CompactRegistrationBannerProps {
  originatingPage: string;
  pathwayCode?: string;
  countryName?: string;
  heading?: string;
  subheading?: string;
  careerInterest?: string;
}

export function CompactRegistrationBanner({
  originatingPage,
  pathwayCode,
  countryName,
  heading,
  subheading,
  careerInterest,
}: CompactRegistrationBannerProps) {
  const autoCopy =
    pathwayCode && countryName
      ? getCountryRegistrationBannerCopy(pathwayCode, countryName)
      : {
          heading: REGISTRATION_UNIVERSE_COPY.mainHeading,
          subheading: REGISTRATION_UNIVERSE_COPY.supportingSecondLine,
        };

  const resolvedHeading = heading || autoCopy.heading;
  const resolvedSubheading = subheading || autoCopy.subheading;

  return (
    <aside
      aria-label="100% Free Student Registration"
      className="my-8 rounded-3xl border border-[#D4AF70]/45 bg-gradient-to-br from-[#0B1F38] via-[#0E284B] to-[#061321] p-6 text-[#F5F7FA] shadow-[0_18px_45px_-20px_rgba(0,0,0,0.85)] sm:p-7"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F2D99C]/45 bg-[#D4AF70]/15 px-3 py-1 text-[11px] font-bold tracking-[0.16em] text-[#F2D99C] uppercase">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>{REGISTRATION_UNIVERSE_COPY.primaryHighlight}</span>
          </div>
          <h2 className="mt-3 font-serif text-xl font-bold text-[#F5F7FA] sm:text-2xl">
            {resolvedHeading}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#B8C8D9]">
            {resolvedSubheading}
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#76C7DF]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{REGISTRATION_UNIVERSE_COPY.trustMessage}</span>
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col lg:items-end">
          <Link
            href="/register/"
            onClick={() => {
              saveRegistrationUniverseAttribution({
                component: "Compact Registration Banner",
                originatingPage,
                careerInterest: careerInterest || pathwayCode || null,
              });
              trackRegistrationFunnelEvent("free_registration_cta_clicked", {
                originatingPage,
                countryContext: pathwayCode || countryName,
                sphereKey: careerInterest || pathwayCode,
                label: "compact_banner",
              });
            }}
            className="btn-gold inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-6 py-3 text-sm font-bold"
          >
            <span>{REGISTRATION_UNIVERSE_COPY.primaryCtaLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/free-student-registration/"
            className="text-center text-xs font-semibold text-[#76C7DF] underline underline-offset-4 hover:text-[#F2D99C]"
          >
            {REGISTRATION_UNIVERSE_COPY.secondaryCtaLabel}
          </Link>
        </div>
      </div>
    </aside>
  );
}
