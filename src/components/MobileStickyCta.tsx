"use client";

import React from "react";
import Link from "next/link";
import { Calendar, MessageCircle } from "lucide-react";
import { buildPathwayWhatsAppUrl, buildWhatsAppUrl } from "@/lib/contact";
import { trackEvent } from "@/lib/analytics";

interface MobileStickyCtaProps {
  pathwayLabel?: string;
  evaluationHref?: string;
}

/**
 * Responsive mobile sticky action bar (< md) with pathway-aware WhatsApp
 * and Free Evaluation actions. Keeps desktop floating WhatsApp pill unobstructed.
 */
export function MobileStickyCta({
  pathwayLabel,
  evaluationHref = "/free-physiotherapy-career-evaluation/",
}: MobileStickyCtaProps) {
  const whatsappUrl = pathwayLabel
    ? buildPathwayWhatsAppUrl(pathwayLabel)
    : buildWhatsAppUrl(
        "Hello PhysioSphere, I am a physiotherapist from India looking for international licensing exam coaching and registration guidance."
      );

  return (
    <div
      role="region"
      aria-label="Quick Contact Actions"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E2B765]/35 bg-[#050F20]/96 px-3 py-2.5 shadow-[0_-12px_32px_rgba(0,0,0,0.75)] backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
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
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#2AD369] to-[#1DA952] px-3 py-2.5 text-xs font-semibold text-white shadow-md"
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>WhatsApp Us</span>
        </a>
        <Link
          href={evaluationHref}
          onClick={() =>
            trackEvent("evaluation_start", {
              pathway: pathwayLabel || "general",
              label: "mobile_sticky_bar",
            })
          }
          className="btn-gold inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold"
        >
          <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Free Evaluation</span>
        </Link>
      </div>
    </div>
  );
}
