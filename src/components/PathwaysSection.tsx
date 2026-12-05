"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Globe2,
  MapPin,
  MessageCircle,
  X,
} from "lucide-react";
import {
  REGION_FILTERS,
  filterPathwaysByRegion,
  type Pathway,
  type RegionKey,
} from "@/data/pathways";
import { buildWhatsAppUrl } from "@/lib/contact";
import { trackEvent } from "@/lib/analytics";
import { CountryFlag } from "@/components/Flags";
import { TiltCard } from "@/components/TiltCard";

export interface PathwaysSectionProps {
  activePathwayId: string;
  onFocusOnGlobe: (pathwayId: string) => void;
  resetFilterSignal?: number;
}

export function PathwaysSection({
  activePathwayId,
  onFocusOnGlobe,
  resetFilterSignal = 0,
}: PathwaysSectionProps) {
  const [selectedRegion, setSelectedRegion] = useState<RegionKey>("all");
  const [detailPathway, setDetailPathway] = useState<Pathway | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (resetFilterSignal > 0) {
      setSelectedRegion("all");
    }
  }, [resetFilterSignal]);

  const visiblePathways = filterPathwaysByRegion(selectedRegion);

  const closeModal = () => {
    setDetailPathway(null);
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener) {
      opener.focus();
    }
  };

  const openModal = (pathway: Pathway) => {
    openerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setDetailPathway(pathway);
  };

  useEffect(() => {
    if (!detailPathway) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [detailPathway]);

  return (
    <section
      id="pathways"
      className="relative overflow-hidden bg-[#F8FAFC] py-20 text-[#0B172A] sm:py-24"
    >
      {/* Supplied 1672x941 Luxury Global Pathways Architectural Background */}
      <img
        src="/images/backgrounds/02-pathways.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-top"
      />
      {/* Luminous Porcelain Readability Overlay keeping Skyline & Gold Ribbons Visible */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FFFFFF]/72 via-[#F8FAFC]/80 to-[#F8FAFC]/90"
      />
      <div
        aria-hidden="true"
        className="light-sweep-beam pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-[#FFE5A0]/20 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Gold-Flanked Eyebrow & Editorial Serif Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="flex items-center justify-center gap-3.5 text-xs font-bold tracking-[0.2em] text-[#9A6B16] uppercase">
            <span
              aria-hidden="true"
              className="h-px w-10 bg-gradient-to-r from-transparent to-[#C99A3B]"
            />
            <span>Global Career Pathways</span>
            <span
              aria-hidden="true"
              className="h-px w-10 bg-gradient-to-l from-transparent to-[#C99A3B]"
            />
          </div>
          <h2 className="mt-2.5 font-serif text-3xl font-bold tracking-tight text-[#0B172A] sm:text-4xl lg:text-[2.75rem]">
            Explore Your Global Licensure Pathways
          </h2>
          <p className="mt-3 text-base text-slate-600 sm:text-lg">
            Choose your target country or exam and get focused 1-to-1 guidance on
            eligibility, registration, and exam preparation.
          </p>
        </div>

        {/* Luxury Region Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter Licensure Pathways by Region"
          className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
        >
          {REGION_FILTERS.map((region) => {
            const isSelected = selectedRegion === region.key;
            return (
              <button
                key={region.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedRegion(region.key)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all ${
                  isSelected
                    ? "border-[#E5C16C] bg-gradient-to-r from-[#06142B] to-[#0D2347] text-white shadow-[0_10px_24px_-8px_rgba(6,20,43,0.65)]"
                    : "border-slate-300/80 bg-white/95 text-slate-700 shadow-sm hover:border-[#C99A3B]/65 hover:text-[#0B172A]"
                }`}
              >
                {region.key === "all" ? (
                  <Globe2
                    className={`h-3.5 w-3.5 ${
                      isSelected ? "text-[#F5DF9E]" : "text-[#0B63A8]"
                    }`}
                    aria-hidden="true"
                  />
                ) : region.key === "middle-east" ? (
                  <MapPin
                    className={`h-3.5 w-3.5 ${
                      isSelected ? "text-[#F5DF9E]" : "text-slate-500"
                    }`}
                    aria-hidden="true"
                  />
                ) : (
                  <Compass
                    className={`h-3.5 w-3.5 ${
                      isSelected ? "text-[#F5DF9E]" : "text-slate-500"
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span>
                  {region.label} ({region.count})
                </span>
              </button>
            );
          })}
        </div>

        {/* 3-Column Photorealistic Landmark Luxury Postcard Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visiblePathways.map((pathway) => {
            const isActiveOnGlobe = pathway.id === activePathwayId;
            return (
              <TiltCard
                key={pathway.id}
                data-testid="pathway-card"
                maxTilt={5}
                glowColor="rgba(229, 193, 108, 0.16)"
                className={`group relative flex min-h-[218px] flex-col justify-between rounded-2xl border bg-white p-5 shadow-[0_16px_40px_-20px_rgba(11,23,42,0.22)] transition-all ${
                  isActiveOnGlobe
                    ? "border-[#C99A3B] ring-2 ring-[#E5C16C]/45"
                    : "border-[#E5C16C]/50 hover:border-[#C99A3B]"
                }`}
              >
                {/* Full-Color Architectural Landmark Backdrop on Right Half */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
                >
                  <img
                    src={pathway.landmarkImage}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-right transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Crisp Balanced White-to-Landmark Fade so right 50% architecture shines vividly */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.94) 44%, rgba(255,255,255,0.72) 58%, rgba(255,255,255,0.08) 76%, rgba(255,255,255,0) 100%)",
                    }}
                  />
                </div>

                {/* Card Content (Left 64% clearly legible over white fade) */}
                <div className="relative z-10 max-w-[64%]">
                  <div className="flex items-start gap-3">
                    <CountryFlag
                      code={pathway.flag}
                      size={38}
                      className="mt-0.5 ring-2 ring-white shadow-md"
                    />
                    <div>
                      <h3 className="font-serif text-xl font-bold leading-tight text-[#0B172A]">
                        <Link
                          href={pathway.slug}
                          onClick={() =>
                            trackEvent("pathway_card_click", {
                              pathway: pathway.code,
                              label: "card_heading",
                            })
                          }
                          className="hover:text-[#0B63A8] hover:underline"
                        >
                          {pathway.code}
                        </Link>
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold leading-snug text-slate-700">
                        {pathway.authority}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    {pathway.summary}
                  </p>
                </div>

                {/* Dark Obsidian Gold-Rimmed Pill CTA + Dedicated Guide Link + 3D Globe Trigger */}
                <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      trackEvent("pathway_card_click", {
                        pathway: pathway.code,
                        label: "card_modal",
                      });
                      openModal(pathway);
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E5C16C]/70 bg-gradient-to-r from-[#06142B] via-[#0B1E3E] to-[#06142B] px-3.5 py-2 text-xs font-semibold text-white shadow-md transition-all hover:border-[#F5DF9E] hover:brightness-110"
                  >
                    <span>View Pathway Details</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-[#F5DF9E] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>

                  <Link
                    href={pathway.slug}
                    onClick={() =>
                      trackEvent("pathway_card_click", {
                        pathway: pathway.code,
                        label: "card_full_guide",
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-[#0B63A8]/35 bg-white/95 px-3 py-2 text-[11px] font-semibold text-[#0B63A8] backdrop-blur-sm transition-colors hover:border-[#0B63A8] hover:bg-[#0B63A8] hover:text-white"
                  >
                    <span>Full Guide</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => onFocusOnGlobe(pathway.id)}
                    title={`Focus ${pathway.code} on 3D Globe`}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-300/80 bg-white/90 px-2.5 py-2 text-[11px] font-semibold text-[#0B172A] backdrop-blur-sm transition-colors hover:border-[#0B63A8] hover:text-[#0B63A8]"
                  >
                    <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>3D</span>
                  </button>
                </div>
              </TiltCard>
            );
          })}
        </div>
      </div>

      {/* Interactive Pathway Detail Modal */}
      {detailPathway && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050D1A]/75 p-4 backdrop-blur-md"
          onClick={closeModal}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pathway-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#E5C16C]/40 bg-[#071326] p-6 text-white shadow-2xl sm:p-8"
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeModal}
              aria-label="Close pathway details"
              className="absolute right-5 top-5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3.5">
              <CountryFlag code={detailPathway.flag} size={42} />
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-[#F5DF9E] uppercase">
                  {detailPathway.country} • {detailPathway.routeType}
                </p>
                <h3
                  id="pathway-modal-title"
                  className="font-serif text-2xl font-bold text-white"
                >
                  {detailPathway.code} — {detailPathway.authority}
                </h3>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {detailPathway.summary}
            </p>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
              <h4 className="text-xs font-semibold tracking-[0.12em] text-[#7DD3FC] uppercase">
                How PhysioSphere Supports You
              </h4>
              <ul className="mt-3 space-y-2.5">
                {detailPathway.supportHighlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-slate-200"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#E5C16C]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href={detailPathway.slug}
                onClick={closeModal}
                className="btn-gold inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
              >
                <span>Open Full {detailPathway.shortLabel} Guide</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={buildWhatsAppUrl(detailPathway.whatsappPrompt)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-emerald inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Inquire on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  const id = detailPathway.id;
                  closeModal();
                  onFocusOnGlobe(id);
                }}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#E5C16C]/45 bg-[#E5C16C]/10 px-4 py-3 text-sm font-semibold text-[#F5DF9E] transition-colors hover:bg-[#E5C16C]/20"
              >
                <Globe2 className="h-4 w-4" aria-hidden="true" />
                <span>Focus on 3D Globe</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
