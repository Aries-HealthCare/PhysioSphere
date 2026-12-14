import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  Globe2,
  GraduationCap,
  Languages,
  MessageCircle,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { CountryFlag } from "@/components/Flags";
import { SmartEnquiryForm } from "@/components/SmartEnquiryForm";
import { CompactRegistrationBanner } from "@/components/universe/CompactRegistrationBanner";
import { PathwayViewTracker } from "@/components/PathwayViewTracker";
import { BOOKS } from "@/data/books";
import {
  ALL_PATHWAY_DETAILS,
  type PathwayDetail,
} from "@/data/pathwayDetails";
import { buildPathwayWhatsAppUrl } from "@/lib/contact";
import {
  LAST_REGULATORY_REVIEW_DATE,
  LAST_REGULATORY_REVIEW_ISO,
} from "@/lib/seo";
import { buildPathwayPageGraph } from "@/lib/structuredData";

export function PathwayLandingPage({ pathway }: { pathway: PathwayDetail }) {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Global Pathways", path: "/pathways/" },
    { name: `${pathway.code} — ${pathway.country}`, path: pathway.slug },
  ];

  const jsonLd = buildPathwayPageGraph({
    name: pathway.seoTitle,
    description: pathway.seoDescription,
    path: pathway.slug,
    serviceName: `${pathway.code} (${pathway.country}) Physiotherapy ${pathway.routeType}`,
    routeType: pathway.routeType,
    breadcrumbs,
    faqs: pathway.faqs,
    dateModified: LAST_REGULATORY_REVIEW_ISO,
  });

  const waHref = buildPathwayWhatsAppUrl(`${pathway.code} (${pathway.country})`);
  const recommendedBooks = BOOKS.filter((b) =>
    pathway.recommendedBookIds.includes(b.id)
  );
  const relatedPathways = ALL_PATHWAY_DETAILS.filter((p) =>
    pathway.relatedIds.includes(p.id)
  );

  return (
    <PageShell
      currentPath={pathway.slug}
      breadcrumbs={breadcrumbs}
      pathwayLabel={`${pathway.code} (${pathway.country})`}
      jsonLd={jsonLd}
    >
      <PathwayViewTracker pathwayCode={pathway.code} />

      {/* 1. Premium Country-Specific Hero */}
      <section className="relative overflow-hidden border-b border-[#E2B765]/35 bg-[#040B18] py-14 sm:py-20">
        <img
          src={pathway.landmarkImage}
          alt={`${pathway.country} landmark backdrop for ${pathway.code} physiotherapy licensing`}
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#030812]/95 via-[#051226]/86 to-[#030812]/80"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#E2B765]/55 bg-[#07182E]/90 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase">
                  <CountryFlag code={pathway.flag} size={18} />
                  <span>{pathway.country}</span>
                </span>
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-[11px] font-semibold text-sky-200 sm:text-xs">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate sm:whitespace-normal">{pathway.routeBadge}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-[#E2B765]" aria-hidden="true" />
                  <span>Regulatory info reviewed: {LAST_REGULATORY_REVIEW_DATE}</span>
                </span>
              </div>

              <h1 className="mt-5 font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                {pathway.h1}
              </h1>

              <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-200 sm:text-lg">
                {pathway.heroSubtitle}
              </p>

              {/* High-Conversion CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href="#book-evaluation"
                  className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  <span>Book {pathway.code} Evaluation</span>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/45 bg-gradient-to-b from-[#2AD369] to-[#1DA952] px-5 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:brightness-105"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp {pathway.code} Mentor</span>
                </a>
                <Link
                  href="/mock-tests/"
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-400/45 bg-sky-500/15 px-5 py-3.5 text-sm font-semibold text-sky-100 transition-colors hover:bg-sky-500/25"
                >
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  <span>Explore Mock Tests</span>
                </Link>
              </div>
            </div>

            {/* Quick Facts Card */}
            <div className="lg:col-span-4">
              <div className="rounded-3xl border border-[#E2B765]/45 bg-[#07162E]/90 p-6 shadow-2xl backdrop-blur-xl">
                <p className="text-xs font-bold tracking-[0.18em] text-[#FFE5A0] uppercase">
                  {pathway.code} Quick Snapshot
                </p>
                <dl className="mt-4 space-y-3.5 text-sm">
                  <div className="border-b border-white/10 pb-2.5">
                    <dt className="text-xs text-slate-400">Regulatory Authority</dt>
                    <dd className="mt-0.5 font-semibold text-white">
                      {pathway.comparisonRow.registrationBody}
                    </dd>
                  </div>
                  <div className="border-b border-white/10 pb-2.5">
                    <dt className="text-xs text-slate-400">Assessment Model</dt>
                    <dd className="mt-0.5 font-semibold text-sky-200">
                      {pathway.comparisonRow.examRequirement}
                    </dd>
                  </div>
                  <div className="border-b border-white/10 pb-2.5">
                    <dt className="text-xs text-slate-400">Language Requirement</dt>
                    <dd className="mt-0.5 text-slate-200">
                      {pathway.comparisonRow.language}
                    </dd>
                  </div>
                  <div className="border-b border-white/10 pb-2.5">
                    <dt className="text-xs text-slate-400">Typical Timeline</dt>
                    <dd className="mt-0.5 text-slate-200">
                      {pathway.comparisonRow.estimatedTimeline}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-400">Delivery Mode</dt>
                    <dd className="mt-0.5 text-emerald-300 font-medium">
                      1-to-1 Online Coaching Across All of India
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. AEO Direct Answer + Pathway Overview */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-sky-400/35 bg-gradient-to-br from-[#081A36] to-[#061124] p-6 sm:p-8">
          <p className="text-xs font-bold tracking-[0.18em] text-sky-300 uppercase">
            Quick Summary for Indian Physiotherapists
          </p>
          <p className="mt-3 text-base leading-relaxed text-white sm:text-lg">
            {pathway.directAnswer}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            {pathway.overview}
          </p>
        </div>

        {/* 3 & 4. Who Should Apply + Eligibility Criteria */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-bold text-white">
              Who Should Apply for {pathway.code}?
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200">
              {pathway.whoShouldApply.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B765]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-bold text-white">
              Eligibility Criteria for Indian Physiotherapists
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200">
              {pathway.eligibilityIndia.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-300"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 5 & 6. BPT/MPT Qualification + Clinical Experience */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/12 bg-[#061226] p-6 sm:p-7">
            <h2 className="font-serif text-xl font-bold text-[#FFE5A0]">
              BPT &amp; MPT Qualification Requirements
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">
              {pathway.bptMptRequirements}
            </p>
          </div>
          <div className="rounded-3xl border border-white/12 bg-[#061226] p-6 sm:p-7">
            <h2 className="font-serif text-xl font-bold text-[#FFE5A0]">
              Clinical Experience Expectations
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">
              {pathway.clinicalExperience}
            </p>
          </div>
        </div>

        {/* 7. Credential Evaluation Process */}
        <div className="mt-10 rounded-3xl border border-[#E2B765]/30 bg-[#07152B]/90 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#FFE5A0] uppercase">
            <FileCheck2 className="h-4 w-4" aria-hidden="true" />
            <span>Credential Evaluation &amp; Verification</span>
          </div>
          <h2 className="mt-2 font-serif text-2xl font-bold text-white">
            {pathway.credentialEvaluation.body}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
            {pathway.credentialEvaluation.summary}
          </p>
          <ol className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {pathway.credentialEvaluation.steps.map((step, idx) => (
              <li
                key={step}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#040E1E]/85 p-4 text-sm text-slate-200"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E2B765]/20 text-xs font-bold text-[#FFE5A0]">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* 8 & 9. Exam / Assessment Pattern & Syllabus */}
        <div className="mt-10 rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-2xl font-bold text-white">
              {pathway.examOrAssessment.title}
            </h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                pathway.examOrAssessment.isStandaloneExam
                  ? "border border-sky-400/40 bg-sky-500/15 text-sky-200"
                  : "border border-[#E2B765]/45 bg-[#E2B765]/15 text-[#FFE5A0]"
              }`}
            >
              {pathway.examOrAssessment.isStandaloneExam
                ? "Examination-Based Licensing Route"
                : "Qualification Recognition / Scrutiny Route"}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            {pathway.examOrAssessment.summary}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <h3 className="text-sm font-bold tracking-wider text-[#FFE5A0] uppercase">
                Structure &amp; Assessment Pattern
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-200">
                {pathway.examOrAssessment.pattern.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-sky-300"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-wider text-[#FFE5A0] uppercase">
                Core Clinical Domains &amp; Focus Areas
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-200">
                {pathway.examOrAssessment.syllabusHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B765]"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 10 & 11. Step-by-Step Application Process + Documentation Checklist */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-bold text-white">
              Official Step-by-Step Application Process
            </h2>
            <ol className="mt-5 space-y-3.5 text-sm text-slate-200">
              {pathway.applicationProcess.map((step, idx) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E2B765]/50 bg-[#0A1E3D] text-xs font-bold text-[#FFE5A0]">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-bold text-white">
              Documentation Checklist ({pathway.code})
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-200">
              {pathway.documentationChecklist.map((doc) => (
                <li key={doc} className="flex items-start gap-2.5">
                  <FileCheck2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{doc}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-white/10 pt-4">
              <Link
                href="/resources/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFE5A0] hover:underline"
              >
                <span>Open Interactive Printable Checklist Generator</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* 12, 13 & 14. Fees, Duration, Language */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-white/12 bg-[#061226] p-6">
            <div className="flex items-center gap-2 text-[#FFE5A0]">
              <Scale className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-serif text-lg font-bold text-white">
                Official Fees Guidance
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {pathway.feesGuidance}
            </p>
          </div>

          <div className="rounded-3xl border border-white/12 bg-[#061226] p-6">
            <div className="flex items-center gap-2 text-sky-300">
              <Clock className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-serif text-lg font-bold text-white">
                Estimated Duration
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {pathway.estimatedDuration}
            </p>
          </div>

          <div className="rounded-3xl border border-white/12 bg-[#061226] p-6">
            <div className="flex items-center gap-2 text-emerald-300">
              <Languages className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-serif text-lg font-bold text-white">
                Language Requirements
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {pathway.languageRequirements}
            </p>
          </div>
        </div>

        {/* 15 & 16. Preparation Strategy + Common Application Mistakes */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-bold text-white">
              Recommended Preparation Strategy
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200">
              {pathway.preparationStrategy.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-amber-400/25 bg-[#121622]/90 p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-bold text-white">
              Common Application &amp; Preparation Mistakes
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200">
              {pathway.commonMistakes.map((mistake) => (
                <li key={mistake} className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <span>{mistake}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 17, 18 & 19. PhysioSphere Coaching + Mock Tests + Published Books */}
        <div className="mt-10 rounded-3xl border border-[#E2B765]/40 bg-gradient-to-br from-[#081A36] via-[#061328] to-[#040D1B] p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold tracking-[0.18em] text-[#FFE5A0] uppercase">
                PhysioSphere Online Mentorship (Pan-India)
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-white sm:text-3xl">
                How PhysioSphere Supports Your {pathway.code} Journey
              </h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200">
                {pathway.physiosphereSupport.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B765]"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-slate-400">
                Established in 2012 by Dr. Khyati M. Shah (MSc Neurorehabilitation, Oxford Brookes
                University, UK), PhysioSphere has guided 1,500+ physiotherapists globally. Final
                eligibility, exam results, registration approval, employment, and visas remain
                solely at the discretion of official regulatory and immigration authorities.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/mock-tests/"
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-400/50 bg-sky-500/15 px-4 py-2.5 text-sm font-semibold text-sky-100 hover:bg-sky-500/25"
                >
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  <span>Practice Clinical Mock Test</span>
                </Link>
                <Link
                  href="/country-comparison/"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:border-[#E2B765]"
                >
                  <Globe2 className="h-4 w-4 text-[#E2B765]" aria-hidden="true" />
                  <span>Compare All 9 Countries</span>
                </Link>
              </div>
            </div>

            {/* Recommended Study Books */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/12 bg-[#040E1E]/90 p-5">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Recommended Books by Dr. Khyati M. Shah</span>
                </div>
                <div className="mt-4 space-y-3.5">
                  {recommendedBooks.map((book) => (
                    <div
                      key={book.id}
                      className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                    >
                      <img
                        src={book.coverImage}
                        alt={book.coverAlt}
                        width={48}
                        height={68}
                        loading="lazy"
                        className="h-16 w-12 shrink-0 rounded object-cover"
                      />
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-white">
                          {book.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {book.badge} • {book.publisher}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <Link
                  href="/books/"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFE5A0] hover:underline"
                >
                  <span>Explore All 4 Published Licensure Books</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 21. Official Regulatory Authority References */}
        <div className="mt-10 rounded-3xl border border-white/12 bg-[#061226] p-6 sm:p-7">
          <h2 className="font-serif text-2xl font-bold text-white">
            Official Regulatory Authorities &amp; Verification Portals
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Always confirm live exam fees, PQR updates, and registration rules directly on the
            official governing portals listed below (last reviewed {LAST_REGULATORY_REVIEW_DATE}):
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {pathway.officialLinks.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-white/12 bg-[#071832]/80 p-4 transition-colors hover:border-[#E2B765]/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#FFE5A0] group-hover:underline">
                    {link.name}
                  </span>
                  <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {link.purpose}
                </p>
              </a>
            ))}
          </div>
        </div>

        {/* 22. Frequently Asked Questions */}
        <div className="mt-10 rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-white">
            Frequently Asked Questions — {pathway.code} ({pathway.country})
          </h2>
          <div className="mt-5 divide-y divide-white/10">
            {pathway.faqs.map((faq) => (
              <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                <h3 className="text-base font-semibold text-[#FFE5A0]">
                  {faq.question}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Contextual Free Student Registration CTA */}
        <CompactRegistrationBanner
          originatingPage={pathway.slug}
          pathwayCode={pathway.code}
          countryName={pathway.country}
          careerInterest={`pathway_${pathway.id}`}
        />

        {/* 23 & 24. Country-Specific Enquiry Form */}
        <div id="book-evaluation" className="mt-12 scroll-mt-24">
          <SmartEnquiryForm
            defaultPathwayId={pathway.id}
            sourcePage={pathway.slug}
            formId={`pathway_${pathway.id}_enquiry`}
            formType="country_pathway_enquiry"
            formName={`${pathway.code} (${pathway.country}) Pathway Enquiry Form`}
            leadSubsource="country_pathway"
            defaultCountry={pathway.country}
            defaultExamination={pathway.code}
            submitLabel="Request Profile Evaluation"
            heading={`Request Your ${pathway.code} (${pathway.country}) Profile Evaluation`}
            subheading={`Speak with Dr. Khyati M. Shah's team to review your BPT/MPT credentials, timeline, and personalised ${pathway.code} preparation strategy.`}
          />
        </div>

        {/* 25. Related International Pathways */}
        <div className="mt-12">
          <h2 className="font-serif text-2xl font-bold text-white">
            Explore Related International Physiotherapy Pathways
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedPathways.map((rel) => (
              <Link
                key={rel.id}
                href={rel.slug}
                className="group rounded-2xl border border-white/12 bg-[#07152B]/85 p-5 transition-all hover:border-[#E2B765]/60 hover:bg-[#0A1D3A]"
              >
                <div className="flex items-center gap-2.5">
                  <CountryFlag code={rel.flag} size={22} />
                  <div>
                    <p className="font-serif text-lg font-bold text-white group-hover:text-[#FFE5A0]">
                      {rel.code}
                    </p>
                    <p className="text-xs text-slate-400">{rel.country}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  {rel.comparisonRow.examRequirement}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sky-300">
                  <span>View {rel.code} Guide</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
