"use client";

import React from "react";
import Link from "next/link";
import { Calendar, MessageCircle, UserPlus } from "lucide-react";
import { buildPathwayWhatsAppUrl, buildWhatsAppUrl } from "@/lib/contact";
import { trackEvent, trackRegistrationFunnelEvent } from "@/lib/analytics";
import { saveRegistrationUniverseAttribution } from "@/lib/registrationAttribution";

interface MobileStickyCtaProps {
  pathwayLabel?: string;
  evaluationHref?: string;
  originatingPage?: string;
}

/**
 * Responsive mobile sticky action bar (< md) with Register Free, pathway-aware
 * WhatsApp, and Evaluation actions. Keeps desktop floating controls unobstructed.
 */
export function MobileStickyCta({
  pathwayLabel,
  evaluationHref = "/physiotherapy-career-evaluation/",
  originatingPage = "/",
}: MobileStickyCtaProps) {
  const whatsappUrl = pathwayLabel
    ? buildPathwayWhatsAppUrl(pathwayLabel)
    : buildWhatsAppUrl(
        "Hello PhysioSphere, I am a physiotherapist from India looking for international licensing exam coaching and registration guidance."
      );

  return (
    <div
      role="region"
      aria-label="Quick Contact and Registration Actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E2B765]/35 bg-[#050F20]/96 px-3 py-2.5 shadow-[0_-12px_32px_rgba(0,0,0,0.75)] backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
        <Link
          href="/register/"
          onClick={() => {
            saveRegistrationUniverseAttribution({
              component: "Mobile Sticky CTA",
              originatingPage,
              careerInterest: pathwayLabel || null,
            });
            trackRegistrationFunnelEvent("free_registration_cta_clicked", {
              originatingPage,
              countryContext: pathwayLabel,
              label: "mobile_sticky_register_free",
            });
          }}
          className="btn-gold inline-flex items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[11px] font-bold shadow-md"
        >
          <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Register Free</span>
        </Link>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent("whatsapp_click", {
              pathway: pathwayLabel || "general",
              label: "mobile_sticky_bar",
            })
          }
          className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-b from-[#2AD369] to-[#1DA952] px-2 py-2.5 text-[11px] font-semibold text-white shadow-md"
        >
          <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <Link
          href={evaluationHref}
          onClick={() =>
            trackEvent("evaluation_start", {
              pathway: pathwayLabel || "general",
              label: "mobile_sticky_bar",
            })
          }
          className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#76C7DF]/45 bg-[#0B1F38] px-2 py-2.5 text-[11px] font-semibold text-[#F5F7FA]"
        >
          <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Evaluate</span>
        </Link>
      </div>
    </div>
  );
}
