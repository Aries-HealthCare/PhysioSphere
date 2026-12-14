import React from "react";
import Link from "next/link";
import { Calendar, GraduationCap } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { CountryComparisonTool } from "@/components/tools/CountryComparisonTool";
import { CompactRegistrationBanner } from "@/components/universe/CompactRegistrationBanner";
import { buildPageMetadata, LAST_REGULATORY_REVIEW_DATE } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "International Physiotherapy Country Comparison Tool (9 Pathways)",
  description:
    "Compare DHA, DOH, MOH, NPTE, CPTE Canada, APC Australia, HCPC UK, CORU Ireland & Germany side-by-side by exam requirements, language rules, experience, official fees, and timelines.",
  path: "/country-comparison/",
  keywords: [
    "Best country for Indian physiotherapists",
    "DHA vs DOH vs MOH physiotherapy",
    "HCPC vs CORU physiotherapy",
    "International physiotherapy country comparison",
  ],
});

const COMPARE_FAQS = [
  {
    question: "Which country is fastest for an Indian physiotherapist to get licensed?",
    answer:
      "For experienced clinicians with 2+ years of post-qualification practice, UAE pathways (DHA, DOH, MOH) typically move fastest (2–4.5 months across DataFlow PSV and CBT exam). For fresh BPT graduates without 2 years of experience, UK HCPC documentary scrutiny (4–8 months) is often a practical starting comparison.",
  },
  {
    question: "Which countries do NOT require a mandatory upfront licensing exam for all applicants?",
    answer:
      "HCPC (United Kingdom), CORU (Ireland), and Germany (Anerkennung) operate primarily through qualification scrutiny and equivalence recognition rather than a universal standalone MCQ exam—competence tests or adaptation periods are assigned only if assessors find structural gaps.",
  },
  {
    question: "Which countries require passing a structured physiotherapy licensing exam?",
    answer:
      "DHA (Dubai), DOH/HAAD (Abu Dhabi), MOH (Northern Emirates), NPTE (USA), CPTE (Canada — replaced PCE), and APC (Australia — APEP stages) require clearing structured competency examinations.",
  },
];

export default function CountryComparisonPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Country Comparison", path: "/country-comparison/" },
  ];

  const jsonLd = buildGenericPageGraph({
    name: "International Physiotherapy Country Comparison Tool",
    description:
      "Side-by-side comparison of 9 international physiotherapy licensing and registration pathways for Indian physiotherapists.",
    path: "/country-comparison/",
    breadcrumbs,
    faqs: COMPARE_FAQS,
  });

  return (
    <PageShell
      currentPath="/country-comparison/"
      breadcrumbs={breadcrumbs}
      jsonLd={jsonLd}
    >
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Verified Comparison Matrix • Reviewed {LAST_REGULATORY_REVIEW_DATE}
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            Compare International Physiotherapy Licensing Pathways Side-by-Side
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Filter and compare DHA, DOH (HAAD), MOH, NPTE, CPTE (Canada), APC (Australia), HCPC
            (UK), CORU (Ireland), and Germany by credential recognition, exam vs. scrutiny model,
            language requirements, clinical experience, and realistic timelines.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/physiotherapy-career-evaluation/"
              className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Run Personalized Eligibility Checker</span>
            </Link>
            <Link
              href="/mock-tests/"
              className="inline-flex items-center gap-2 rounded-xl border border-sky-400/45 bg-sky-500/15 px-5 py-3 text-sm font-semibold text-sky-100 hover:bg-sky-500/25"
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>Explore Mock Tests</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <CountryComparisonTool />

        <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-white">
            Country Comparison FAQs
          </h2>
          <div className="mt-5 divide-y divide-white/10">
            {COMPARE_FAQS.map((f) => (
              <div key={f.question} className="py-4 first:pt-0 last:pb-0">
                <h3 className="text-base font-semibold text-[#FFE5A0]">{f.question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">{f.answer}</p>
              </div>
            ))}
          </div>
        </div>

        <div id="country-selection-enquiry" className="scroll-mt-24">
          <LeadCaptureForm
            formType="country_selection_counselling"
            formName="Country Selection Counselling Enquiry Form"
            formId="country_comparison_enquiry_form"
            originatingPage="/country-comparison/"
            leadSubsource="country_comparison"
            defaultPathwayId="undecided"
            interestedServiceName="Country Selection Counselling"
            badgeText="Side-by-Side Country Selection Counselling"
            heading="Still Comparing Countries? Get Personalised Selection Guidance"
            subheading="Share your degree, clinical experience, and timeline to receive an honest comparison of UAE, UK, USA, Canada, Australia, Ireland, and Germany options."
            submitLabel="Get Country Selection Guidance"
          />
        </div>
        <CompactRegistrationBanner
          originatingPage="/country-comparison/"
          careerInterest="country_guidance"
          heading="Haven't Decided a Destination Yet? Start With 100% Free Registration."
          subheading="Select 'Not Decided Yet' on your free student registration to explore all supported licensing destinations, documentation rules and counselling options inside your Student Portal."
        />
      </section>
    </PageShell>
  );
}
