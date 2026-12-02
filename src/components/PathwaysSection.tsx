"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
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
import { CountryFlag } from "@/components/Flags";
import { LandmarkSilhouette } from "@/components/Landmarks";
import { TiltCard } from "@/components/TiltCard";

export interface PathwaysSectionProps {
  activePathwayId: string;
  onFocusOnGlobe: (pathwayId: string) => void;
}

export function PathwaysSection({
  activePathwayId,
  onFocusOnGlobe,
}: PathwaysSectionProps) {
  const [selectedRegion, setSelectedRegion] = useState<RegionKey>("all");
  const [detailPathway, setDetailPathway] = useState<Pathway | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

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
      className="relative bg-[#F4F7FB] py-18 text-[#0B172A] sm:py-22"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Gold-Flanked Editorial Serif Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="flex items-center justify-center gap-4">
            <span
              aria-hidden="true"
              className="hidden h-px w-14 bg-gradient-to-r from-transparent to-[#C99A3B] sm:block"
            />
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[#0B172A] sm:text-4xl">
              Explore Your Global Licensure Pathways
            </h2>
            <span
              aria-hidden="true"
              className="hidden h-px w-14 bg-gradient-to-l from-transparent to-[#C99A3B] sm:block"
            />
          </div>
          <p className="mt-3 text-base text-slate-600 sm:text-lg">
            Choose your target country or exam and get focused 1-to-1 guidance on
            eligibility, registration, and exam preparation.
          </p>
        </div>

        {/* Region Filter Tabs */}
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
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                  isSelected
                    ? "border-[#0B172A] bg-[#0B172A] text-white shadow-md"
                    : "border-slate-300/80 bg-white text-slate-700 hover:border-[#0B63A8]/50 hover:text-[#0B63A8]"
                }`}
              >
                <span>{region.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                    isSelected
                      ? "bg-[#E5C16C]/25 text-[#F5DF9E]"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {region.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 3-Column Elevated 3D Tilt Pathway Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visiblePathways.map((pathway) => {
            const isActiveOnGlobe = pathway.id === activePathwayId;
            return (
              <TiltCard
                key={pathway.id}
                data-testid="pathway-card"
                glowColor="rgba(14, 132, 198, 0.12)"
                className={`group flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,23,42,0.18)] transition-all ${
                  isActiveOnGlobe
                    ? "border-[#0B63A8]/60 ring-2 ring-[#0B63A8]/15"
                    : "border-slate-200/90 hover:border-[#C99A3B]/55"
                }`}
              >
                {/* Background Landmark Silhouette */}
                <LandmarkSilhouette
                  landmark={pathway.landmark}
                  className="absolute bottom-2 right-2 h-24 w-32 opacity-75 transition-transform duration-300 group-hover:scale-105"
                />

                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CountryFlag
                        code={pathway.flag}
                        size={36}
                        className="ring-slate-200 shadow-sm"
                      />
                      <div>
                        <h3 className="font-serif text-xl font-bold text-[#0B172A]">
                          {pathway.code}
                        </h3>
                        <p className="text-xs font-medium text-slate-500">
                          {pathway.authority}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        pathway.routeType === "Registration Assistance"
                          ? "bg-[#FDF6E3] text-[#8A5D10] ring-1 ring-[#E5C16C]/50"
                          : "bg-sky-50 text-[#0B63A8] ring-1 ring-sky-200"
                      }`}
                    >
                      {pathway.routeType}
                    </span>
                  </div>

                  <p className="mt-4 pr-10 text-sm leading-relaxed text-slate-600">
                    {pathway.summary}
                  </p>
                </div>

                <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => openModal(pathway)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#0B63A8] transition-colors hover:text-[#084B80]"
                  >
                    <span>View Pathway Details</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onFocusOnGlobe(pathway.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#0B63A8]/40 hover:bg-sky-50 hover:text-[#0B63A8]"
                  >
                    <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>3D Globe</span>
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
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#E5C16C]/35 bg-[#071326] p-6 text-white shadow-2xl sm:p-8"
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
                  setDetailPathway(null);
                  onFocusOnGlobe(id);
                }}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#E5C16C]/45 bg-[#E5C16C]/10 px-5 py-3 text-sm font-semibold text-[#F5DF9E] transition-colors hover:bg-[#E5C16C]/20"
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
