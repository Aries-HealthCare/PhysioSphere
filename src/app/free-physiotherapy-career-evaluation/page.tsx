import React from "react";
import { PageShell } from "@/components/PageShell";
import { EligibilityCheckerTool } from "@/components/tools/EligibilityCheckerTool";
import { SmartEnquiryForm } from "@/components/SmartEnquiryForm";
import { buildPageMetadata } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "Free International Physiotherapy Career Evaluation & Eligibility Checker",
  description:
    "Check your indicative eligibility for DHA, DOH, MOH, NPTE, CPTE Canada, APC Australia, HCPC UK, CORU Ireland & Germany. Get a personalized international career roadmap and book a free evaluation.",
  path: "/free-physiotherapy-career-evaluation/",
  keywords: [
    "Physiotherapist jobs abroad eligibility",
    "Which physiotherapy licensing pathway suits my qualifications",
    "Best country for Indian physiotherapists",
    "Free physiotherapy career evaluation India",
  ],
});

export default function FreeEvaluationPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Free Career Evaluation", path: "/free-physiotherapy-career-evaluation/" },
  ];

  const jsonLd = buildGenericPageGraph({
    name: "Free International Physiotherapy Career Evaluation & Eligibility Checker",
    description:
      "Interactive international physiotherapy eligibility checker, roadmap generator, and free 1-on-1 profile evaluation by PhysioSphere.",
    path: "/free-physiotherapy-career-evaluation/",
    breadcrumbs,
  });

  return (
    <PageShell
      currentPath="/free-physiotherapy-career-evaluation/"
      breadcrumbs={breadcrumbs}
      jsonLd={jsonLd}
    >
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Free Interactive Assessment • Pan-India Online Guidance
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            Free International Physiotherapy Career Evaluation
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Use our free eligibility checker below to shortlist suitable international licensing
            and registration pathways based on your BPT/MPT degree, clinical experience, and
            timeline—then book a 1-on-1 evaluation with Dr. Khyati M. Shah&apos;s team.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <EligibilityCheckerTool />
        <SmartEnquiryForm
          sourcePage="/free-physiotherapy-career-evaluation/"
          heading="Request Your Personalized 1-on-1 Profile Evaluation"
          subheading="Receive honest, transparent feedback on your academic syllabus, clinical experience letters, and realistic timelines across all 9 countries."
        />
      </section>
    </PageShell>
  );
}
