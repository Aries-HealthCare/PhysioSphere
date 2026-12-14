import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { FullMockTestTool } from "@/components/tools/FullMockTestTool";
import { CompactRegistrationBanner } from "@/components/universe/CompactRegistrationBanner";
import { ALL_PATHWAY_DETAILS } from "@/data/pathwayDetails";
import { buildPageMetadata } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "International Physiotherapy Mock Tests (DHA, DOH, NPTE, CPTE, APC)",
  description:
    "Practice original clinical vignette physiotherapy mock tests with timer, question navigator, instant explanations, and domain score breakdown for DHA, DOH, MOH, NPTE, CPTE & APC.",
  path: "/mock-tests/",
  keywords: [
    "DHA physiotherapy mock test",
    "HAAD physiotherapy mock test",
    "NPTE mock tests",
    "CPTE mock tests",
    "MOH physiotherapy mock tests",
    "International physiotherapy mock test preparation",
  ],
});

export default function MockTestsPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Mock Tests", path: "/mock-tests/" },
  ];

  const jsonLd = buildGenericPageGraph({
    name: "International Physiotherapy Mock Tests",
    description:
      "Timed 10-question original clinical reasoning mock test for Indian physiotherapists preparing for DHA, DOH, MOH, NPTE, CPTE, and APC exams.",
    path: "/mock-tests/",
    breadcrumbs,
  });

  const examPathways = ALL_PATHWAY_DETAILS.filter((p) => p.routeType === "Exam Coaching");

  return (
    <PageShell currentPath="/mock-tests/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Interactive Clinical Assessment Lab
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            Physiotherapy Licensure Practice Mock Tests
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Benchmark your clinical reasoning across Musculoskeletal, Neurology, Cardiopulmonary,
            Red Flag Triage, and Modality Safety using original exam-style clinical vignettes.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <FullMockTestTool />

        <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-white">
            Explore Exam-Specific Coaching Pathways
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {examPathways.map((p) => (
              <Link
                key={p.id}
                href={p.slug}
                className="group rounded-2xl border border-white/12 bg-[#040E1E] p-4 transition-colors hover:border-[#E2B765]/60"
              >
                <p className="font-serif text-lg font-bold text-white group-hover:text-[#FFE5A0]">
                  {p.code} — {p.country}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {p.comparisonRow.examRequirement}
                </p>
                <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-sky-300">
                  <span>View Syllabus &amp; Strategy</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
            <p className="text-sm text-slate-300">
              Looking for 2,000+ structured practice MCQs in print? Explore Dr. Khyati M. Shah&apos;s
              published licensure question banks.
            </p>
            <Link
              href="/books/"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#E2B765]/50 bg-[#E2B765]/15 px-4 py-2 text-xs font-semibold text-[#FFE5A0] hover:bg-[#E2B765]/25"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>View Published Books</span>
            </Link>
          </div>
        </div>

        <div id="mock-test-enquiry" className="scroll-mt-24">
          <LeadCaptureForm
            formType="mock_test_enquiry"
            formName="Mock Tests Enquiry Form"
            formId="mock_tests_enquiry_form"
            originatingPage="/mock-tests/"
            leadSubsource="mock_tests"
            defaultPathwayId="dha"
            interestedServiceName="Paid Mock Examination Series"
            badgeText="Exam Simulation & Question Bank Guidance"
            heading="Enquire About Full-Length Paid Mock Examination Packages"
            subheading="Want recommendations on DHA Prometric, DOH, MOH, NPTE, CPTE, or APC mock test bundles matched to your exam date? Submit an enquiry below."
            submitLabel="Enquire About Mock Tests"
          />
        </div>
        <CompactRegistrationBanner
          originatingPage="/mock-tests/"
          careerInterest="intl_mocks"
          heading="Unlock Paid Mock Test Libraries With One Free Student Registration."
          subheading="Create your free PhysioSphere Student Account to preview compatible NPTE, CPTE, DHA, DOH, MOHAP and APC mock examination series and performance analytics."
        />
      </section>
    </PageShell>
  );
}
