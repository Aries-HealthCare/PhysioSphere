"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  REGISTRATION_SERVICE_SPHERES,
  REGISTRATION_UNIVERSE_COPY,
  REGISTRATION_UNIVERSE_FAQS,
  type RegistrationUniverseApiData,
  type ServiceSphereMotif,
} from "@/data/registrationUniverse";
import { trackRegistrationFunnelEvent } from "@/lib/analytics";
import { saveRegistrationUniverseAttribution } from "@/lib/registrationAttribution";
import { RegistrationUniverseFallback } from "@/components/universe/RegistrationUniverseFallback";

const DynamicRegistrationUniverseCanvas = dynamic(
  () =>
    import("@/components/universe/RegistrationUniverseCanvas").then(
      (mod) => mod.RegistrationUniverseCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <RegistrationUniverseFallback
        selectedId="consultation"
        onSelectSphere={() => {}}
        onCentralClick={() => {}}
        variant="desktop"
      />
    ),
  }
);

interface RegistrationUniverseSectionProps {
  originatingPage?: string;
}

export function RegistrationUniverseSection({
  originatingPage = "/",
}: RegistrationUniverseSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<ServiceSphereMotif>("consultation");
  const [liveData, setLiveData] = useState<RegistrationUniverseApiData | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const viewTrackedRef = useRef(false);

  // Fetch authoritative non-sensitive platform capabilities & pricing from backend
  useEffect(() => {
    let active = true;
    const baseUrl = (
      process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "http://localhost:4000/api/v1"
    ).replace(/\/$/, "");
    fetch(`${baseUrl}/public/registration-universe-data`, { method: "GET" })
      .then(async (res) => {
        if (!res.ok) return;
        const json = (await res.json()) as {
          success?: boolean;
          data?: RegistrationUniverseApiData;
        };
        if (active && json?.success && json.data) {
          setLiveData(json.data);
        }
      })
      .catch(() => {
        // Static verified catalog metadata already present as baseline
      });
    return () => {
      active = false;
    };
  }, []);

  // Track section entrance once when scrolled into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !viewTrackedRef.current) {
          viewTrackedRef.current = true;
          trackRegistrationFunnelEvent("registration_universe_view", {
            originatingPage,
            label: "section_entrance",
          });
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [originatingPage]);

  const activeSpec =
    REGISTRATION_SERVICE_SPHERES.find((s) => s.id === selectedId) ??
    REGISTRATION_SERVICE_SPHERES[0];

  const handleSelectSphere = useCallback(
    (id: ServiceSphereMotif) => {
      setSelectedId(id);
      const spec = REGISTRATION_SERVICE_SPHERES.find((s) => s.id === id);
      if (spec) {
        trackRegistrationFunnelEvent("registration_sphere_interaction", {
          sphereKey: id,
          originatingPage,
        });
        trackRegistrationFunnelEvent(spec.analyticsEvent, {
          sphereKey: id,
          originatingPage,
        });
      }
    },
    [originatingPage]
  );

  const handleRegisterNavigation = useCallback(
    (ctaLabel: string) => {
      saveRegistrationUniverseAttribution({
        component: "Registration Universe",
        originatingPage,
        careerInterest: selectedId,
      });
      trackRegistrationFunnelEvent("free_registration_cta_clicked", {
        sphereKey: selectedId,
        originatingPage,
        label: ctaLabel,
      });
    },
    [originatingPage, selectedId]
  );

  const handleScrollToBenefits = () => {
    const el = document.getElementById("registration-universe-benefits");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  // Derive live enriched facts per selected sphere without fabricating anything
  const dynamicBulletSummary = (() => {
    if (!liveData) return null;
    if (selectedId === "consultation" && liveData.welcomeConsultation) {
      const wc = liveData.welcomeConsultation;
      return wc.hasActiveIntroOffer && wc.inrOfferInr !== null
        ? `Introductory 1-on-1 pricing (${wc.durationMinutes || 30} min): ₹${wc.inrStandardInr} -> ₹${wc.inrOfferInr} INR for eligible new Indian students ($${wc.usdFlatPrice} USD international). ${wc.eligibilityNote}`
        : `Standard 1-on-1 pricing (${wc.durationMinutes || 30} min): ₹${wc.inrStandardInr} INR / $${wc.usdFlatPrice} USD. ${wc.eligibilityNote}`;
    }
    if (selectedId === "country_guidance" && liveData.destinations.length > 0) {
      const uniqueCountries = Array.from(
        new Set(liveData.destinations.map((d) => `${d.countryName} (${d.authorityCode})`))
      );
      return `Active configured pathways: ${uniqueCountries.join(", ")}.`;
    }
    if (selectedId === "intl_mocks" && liveData.examLibraries.length > 0) {
      return `Published libraries available: ${liveData.examLibraries
        .map((e) => `${e.examCategory} (${e.publishedPapers})`)
        .join(", ")}.`;
    }
    if (selectedId === "subject_mocks" && liveData.subjectCategories.items.length > 0) {
      return `Subjects covered: ${liveData.subjectCategories.items.slice(0, 6).join(", ")}.`;
    }
    if (selectedId === "online_lectures") {
      return liveData.onlineLectures.hasActiveProgrammes
        ? `Active coaching cohorts configured: ${liveData.onlineLectures.programmes
            .map((p) => p.title)
            .join(", ")}.`
        : "Coaching cohorts are announced cleanly inside your Student Portal as batches open.";
    }
    return null;
  })();

  const headerBody = (
    <>
      <p className="text-xs font-bold tracking-[0.24em] text-[#D4AF70] uppercase">
        {REGISTRATION_UNIVERSE_COPY.sectionLabel}
      </p>

      <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#F2D99C]/55 bg-[#D4AF70]/15 px-4 py-1.5 text-xs font-extrabold tracking-[0.16em] text-[#F2D99C] uppercase shadow-[0_0_24px_rgba(212,175,112,0.24)]">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{REGISTRATION_UNIVERSE_COPY.primaryHighlight}</span>
      </div>

      <h2
        id="registration-universe-heading"
        className="mt-4 font-serif text-3xl font-bold leading-tight text-[#F5F7FA] sm:text-4xl lg:text-5xl"
      >
        {REGISTRATION_UNIVERSE_COPY.mainHeading}
      </h2>

      <h3 className="mt-3 font-sans text-lg font-semibold tracking-wide text-[#76C7DF] sm:text-xl">
        {REGISTRATION_UNIVERSE_COPY.supportingHeading}
      </h3>

      <p className="mt-4 text-sm leading-relaxed text-[#B8C8D9] sm:text-base">
        {REGISTRATION_UNIVERSE_COPY.supportingDescription}
      </p>
      <p className="mt-2 text-sm font-medium text-[#F5F7FA] sm:text-base">
        {REGISTRATION_UNIVERSE_COPY.supportingSecondLine}
      </p>

      {/* Accessible Immediate HTML CTAs (Guaranteed even if WebGL is unavailable) */}
      <div className="mt-7 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
        <Link
          href="/register/"
          onClick={() => handleRegisterNavigation("primary_hero_register_free")}
          className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold tracking-wide sm:w-auto sm:text-base"
        >
          <span>{REGISTRATION_UNIVERSE_COPY.primaryCtaLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={handleScrollToBenefits}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#76C7DF]/45 bg-[#0B1F38]/85 px-6 py-3.5 text-sm font-semibold text-[#F5F7FA] transition-colors hover:border-[#F2D99C] hover:text-[#F2D99C] sm:w-auto sm:text-base"
        >
          <span>{REGISTRATION_UNIVERSE_COPY.secondaryCtaLabel}</span>
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#F2D99C] sm:text-sm">
        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{REGISTRATION_UNIVERSE_COPY.trustMessage}</span>
      </p>
    </>
  );

  return (
    <section
      ref={sectionRef}
      id="registration-universe"
      aria-labelledby="registration-universe-heading"
      className="relative overflow-hidden border-t border-[#D4AF70]/25 bg-linear-to-b from-[#061321] via-[#0B1F38] to-[#061321] px-4 py-16 text-[#F5F7FA] sm:px-6 lg:px-8 lg:py-24"
    >
      {/* Subtle Ambient Gold/Sky Radial Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-24 h-130 w-205 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(40,101,138,0.22)_0%,rgba(212,175,112,0.08)_45%,transparent_72%)] blur-2xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Stage 1 & Stage 2 — Editorial Heading, 100% Free Badge & Immediate HTML CTAs */}
        <div className="mx-auto max-w-4xl text-center">{headerBody}</div>

        {/* Stage 3, 4 & 5 — Interactive 3D Planetary Registration Universe + Discovery Detail Panel */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {/* Desktop / Tablet Full 3D Orbital Canvas */}
          <div className="hidden md:block lg:col-span-8">
            <DynamicRegistrationUniverseCanvas
              selectedId={selectedId}
              onSelectSphere={handleSelectSphere}
              onCentralClick={() => handleRegisterNavigation("central_3d_sphere")}
            />
          </div>

          {/* Dedicated Responsive Mobile Experience (< md) */}
          <div className="md:hidden">
            <RegistrationUniverseFallback
              selectedId={selectedId}
              onSelectSphere={handleSelectSphere}
              onCentralClick={() => handleRegisterNavigation("central_mobile_sphere")}
              variant="mobile"
            />
          </div>

          {/* Synchronised Service Sphere Discovery Panel */}
          <div className="lg:col-span-4">
            <div
              className="rounded-3xl border border-[#D4AF70]/45 bg-[#081A33]/92 p-6 shadow-2xl backdrop-blur-xl"
              aria-live="polite"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-[#76C7DF]/40 bg-[#28658A]/25 px-3 py-1 text-[11px] font-bold tracking-wider text-[#76C7DF] uppercase">
                  Sphere {activeSpec.indexLabel} of 08
                </span>
                <span className="text-[11px] font-semibold text-[#D4AF70]">
                  Unlocked via Free Registration
                </span>
              </div>

              <h3 className="mt-4 font-serif text-2xl font-bold text-[#F5F7FA]">
                {activeSpec.title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-[#B8C8D9]">
                {activeSpec.description}
              </p>

              <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#F5F7FA]">
                {activeSpec.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF70]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {dynamicBulletSummary ? (
                <div className="mt-4 rounded-xl border border-[#76C7DF]/30 bg-[#061321]/90 p-3 text-xs leading-relaxed text-[#B8C8D9]">
                  <span className="font-semibold text-[#76C7DF]">Live Platform Details: </span>
                  {dynamicBulletSummary}
                </div>
              ) : null}

              <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                {activeSpec.disclosureNote}
              </p>

              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href="/register/"
                  onClick={() => handleRegisterNavigation(`panel_cta_${activeSpec.id}`)}
                  className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
                >
                  <span>{REGISTRATION_UNIVERSE_COPY.primaryCtaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={activeSpec.exploreHref}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-[#76C7DF] transition-colors hover:border-[#D4AF70]/60 hover:text-[#F2D99C]"
                >
                  <span>{activeSpec.exploreLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Stage 6 — Restrained Luminance Conversion Bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#D4AF70]/45 bg-linear-to-r from-[#0B1F38] via-[#113158] to-[#0B1F38] px-6 py-5 shadow-xl sm:flex-row">
          <div>
            <p className="text-sm font-semibold text-[#F2D99C]">
              {REGISTRATION_UNIVERSE_COPY.primaryHighlight}
            </p>
            <p className="mt-0.5 text-xs text-[#B8C8D9]">
              {REGISTRATION_UNIVERSE_COPY.commercialTransparencyNote}
            </p>
          </div>
          <Link
            href="/register/"
            onClick={() => handleRegisterNavigation("conversion_bar_cta")}
            className="btn-gold inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
          >
            <span>{REGISTRATION_UNIVERSE_COPY.conversionBarCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Server-Rendered SEO-Friendly Complete 8-Service Directory */}
        <div id="registration-universe-benefits" className="mt-14 scroll-mt-24">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-[#D4AF70] uppercase">
                What One Free Registration Unlocks
              </p>
              <h3 className="mt-1 font-serif text-2xl font-bold text-[#F5F7FA] sm:text-3xl">
                Complete PhysioSphere International Career Ecosystem
              </h3>
            </div>
            <Link
              href="/free-student-registration/"
              className="text-xs font-semibold text-[#76C7DF] underline underline-offset-4 hover:text-[#F2D99C]"
            >
              Read Full Free Registration Guide →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {REGISTRATION_SERVICE_SPHERES.map((spec) => (
              <article
                key={spec.id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectSphere(spec.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectSphere(spec.id);
                  }
                }}
                className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                  selectedId === spec.id
                    ? "border-[#F2D99C]/75 bg-[#0F2C52]/90 shadow-[0_0_24px_rgba(212,175,112,0.18)]"
                    : "border-white/12 bg-[#081931]/85 hover:border-[#76C7DF]/45"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-wider text-[#D4AF70]">
                    SPHERE {spec.indexLabel}
                  </span>
                  <Link
                    href={spec.exploreHref}
                    onClick={(e) => e.stopPropagation()}
                    className="text-[11px] font-semibold text-[#76C7DF] hover:text-[#F2D99C]"
                  >
                    Details →
                  </Link>
                </div>
                <h3 className="mt-2 font-serif text-lg font-bold text-[#F5F7FA]">
                  {spec.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#B8C8D9]">
                  {spec.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Section 19 — SEO-Friendly Registration FAQ Accordion */}
        <div
          id="registration-faqs"
          className="mt-14 rounded-3xl border border-white/12 bg-[#07162B]/90 p-6 sm:p-8"
        >
          <p className="text-xs font-bold tracking-[0.2em] text-[#D4AF70] uppercase">
            Free Student Registration FAQs
          </p>
          <h3 className="mt-1 font-serif text-2xl font-bold text-[#F5F7FA]">
            Frequently Asked Questions About PhysioSphere Registration
          </h3>

          <div className="mt-5 divide-y divide-white/10">
            {REGISTRATION_UNIVERSE_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={faq.question} className="py-3.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                  >
                    <span className="text-sm font-semibold text-[#F2D99C] sm:text-base">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#76C7DF] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <div className={isOpen ? "mt-2 block" : "mt-1 hidden"}>
                    <p className="text-xs leading-relaxed text-[#B8C8D9] sm:text-sm">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
