import React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, GraduationCap } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { DocumentationChecklistTool } from "@/components/tools/DocumentationChecklistTool";
import { CompactRegistrationBanner } from "@/components/universe/CompactRegistrationBanner";
import { ALL_PATHWAY_DETAILS } from "@/data/pathwayDetails";
import { buildPageMetadata } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "Physiotherapy Licensing Checklists, Portals & Career Resources",
  description:
    "Interactive country-specific documentation checklists, official regulatory authority links, practice mock tests, and career guides for Indian physiotherapists targeting 9 countries.",
  path: "/resources/",
  keywords: [
    "Documents required for physiotherapy registration abroad",
    "DHA documentation checklist",
    "HCPC document requirements",
    "International physiotherapy resources India",
  ],
});

export default function ResourcesPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Resources & Checklists", path: "/resources/" },
  ];

  const jsonLd = buildGenericPageGraph({
    pageType: "CollectionPage",
    name: "PhysioSphere Licensing Checklists & Career Resources",
    description:
      "Interactive documentation checklists and verified official licensing authority links for Indian physiotherapists.",
    path: "/resources/",
    breadcrumbs,
  });

  const uniqueOfficials = Array.from(
    new Map(
      ALL_PATHWAY_DETAILS.flatMap((p) => p.officialLinks).map((l) => [l.url, l])
    ).values()
  );

  return (
    <PageShell currentPath="/resources/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Practical Tools &amp; Official References
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            International Physiotherapy Documentation Checklists &amp; Resources
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Track your credential documents by country, print or copy your personalized checklist,
            and access official regulatory portals directly.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <DocumentationChecklistTool />

        {/* Quick Tool Links */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <Link
            href="/physiotherapy-career-evaluation/"
            className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 transition-colors hover:border-[#E2B765]/60"
          >
            <h2 className="font-serif text-xl font-bold text-white">
              Career Eligibility Checker
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Shortlist indicative countries and build a milestone roadmap based on your BPT/MPT
              and clinical experience.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#FFE5A0]">
              <span>Open Eligibility Checker</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/country-comparison/"
            className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 transition-colors hover:border-[#E2B765]/60"
          >
            <h2 className="font-serif text-xl font-bold text-white">
              Country Comparison Matrix
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Compare exams, scrutiny routes, language tests, fees, and timelines across all 9
              destinations.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#FFE5A0]">
              <span>Compare Countries</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/mock-tests/"
            className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 transition-colors hover:border-[#E2B765]/60"
          >
            <h2 className="font-serif text-xl font-bold text-white">
              Clinical Mock Test Lab
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Practice 10 original timed clinical vignettes with explanations and domain score
              reporting.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-300">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Start Mock Test</span>
            </span>
          </Link>
        </div>

        {/* Official Regulatory Directory */}
        <div className="rounded-3xl border border-white/12 bg-[#061226] p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-white">
            Verified Official International Regulatory Portals
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {uniqueOfficials.map((item) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-white/10 bg-[#07152B] p-4 hover:border-[#E2B765]/55"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#FFE5A0] group-hover:underline">
                    {item.name}
                  </span>
                  <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                </div>
                <p className="mt-1.5 text-xs text-slate-300">{item.purpose}</p>
              </a>
            ))}
          </div>
        </div>
        <CompactRegistrationBanner
          originatingPage="/resources/"
          careerInterest="credential_docs"
          heading="Manage Your Document Checklist Inside Your Free Student Portal."
          subheading="Create your free PhysioSphere Student Account to save country checklists, explore credential evaluation support, and book expert career guidance."
        />
      </section>
    </PageShell>
  );
}
