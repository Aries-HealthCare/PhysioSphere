import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { CompactRegistrationBanner } from "@/components/universe/CompactRegistrationBanner";
import { FAQS } from "@/data/faqs";
import { buildPageMetadata, LAST_REGULATORY_REVIEW_DATE } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "International Physiotherapy Licensing FAQs — Direct Answers",
  description:
    "Clear, verified answers to top questions from Indian physiotherapists on DHA vs DOH vs MOH, CPTE Canada, HCPC UK, CORU Ireland, NPTE USA, APC Australia, costs, documents & eligibility.",
  path: "/faq/",
  keywords: [
    "Which country is best for Indian physiotherapists",
    "What is the CPTE examination",
    "What is the difference between DHA DOH and MOH",
    "Can Indian physiotherapists apply for HCPC registration",
    "Is MPT necessary to work abroad",
  ],
});

const AEO_DIRECT_FAQS = [
  {
    question: "Which country is best for Indian physiotherapists?",
    answer:
      "There is no single 'best' country for every clinician—the right choice depends on your clinical experience, budget, and language readiness. Experienced physiotherapists (2+ years) seeking faster licensing often compare Dubai (DHA), Abu Dhabi (DOH), or MOH (UAE). Fresh BPT graduates without 2 years of experience often evaluate UK (HCPC) documentary registration, while long-term career planners compare Canada (CPTE), Australia (APC), USA (NPTE), Ireland (CORU), and Germany (Anerkennung with B2 German).",
  },
  {
    question: "How can I become a physiotherapist in Dubai after BPT?",
    answer:
      "After completing your 4-year Indian BPT and mandatory clinical internship, accumulate at least 2 years of documented full-time post-qualification clinical experience under UAE PQR rules, complete DataFlow Primary Source Verification via the DHA Sheryan portal, and pass the DHA Physiotherapy Prometric CBT exam to receive your Eligibility Letter.",
  },
  {
    question: "Can Indian physiotherapists apply for HCPC registration?",
    answer:
      "Yes. Indian BPT and MPT graduates can apply through the HCPC international route. HCPC conducts documentary qualification scrutiny of your degree, university Course Information Form (syllabus and supervised clinical hours), professional references, Good Standing, and English proficiency against UK Standards of Proficiency rather than requiring a universal upfront exam.",
  },
  {
    question: "Is MPT necessary to work abroad as a physiotherapist?",
    answer:
      "No. An MPT is not mandatory for DHA, DOH, MOH, HCPC, CORU, CPTE (Canada), APC (Australia), or Germany (Anerkennung)—an accredited BPT with completed clinical internship is the core entry qualification. An MPT can be helpful for U.S. NPTE/FCCPT coursework credit equivalence or specialist hospital roles.",
  },
  {
    question: "What is the CPTE examination?",
    answer:
      "The Canadian Physiotherapy Examination (CPTE), administered by CAPR, replaced the older Physiotherapy Competency Examination (PCE). It is a remotely proctored exam featuring both a Written Section (vignette and standalone MCQs) and an Oral Section (structured clinical scenarios), taken after completing CAPR Credentialling.",
  },
  {
    question: "What is the difference between DHA, DOH (HAAD), and MOH?",
    answer:
      "All three are UAE healthcare regulators following the UAE Unified PQR framework, but each governs a different emirate: DHA covers Dubai, DOH (formerly HAAD) covers Abu Dhabi and Al Ain, and MOH (MOHAP) covers the five Northern Emirates (Sharjah, Ajman, Ras Al Khaimah, Fujairah, and Umm Al Quwain).",
  },
  {
    question: "How much does international physiotherapy registration cost?",
    answer:
      "Costs vary widely by regulator, credential verification (e.g., DataFlow, FCCPT, CAPR), exam fees (such as CAPR's CAD $2,500 CPTE fee or CORU's ~€510 qualification recognition fee), English/German testing, and document translations. Because official bodies update fees periodically, always check live fee schedules on official regulator portals before applying.",
  },
  {
    question: "Can physiotherapists work abroad without clinical experience?",
    answer:
      "Yes, on select routes. While UAE pathways (DHA, DOH, MOH) generally require 2 years of post-qualification experience under UAE PQR, routes such as UK HCPC, Ireland CORU, Canada CAPR/CPTE, Australia APC, and Germany Anerkennung primarily evaluate your entry-level academic degree and supervised clinical placement hours.",
  },
  {
    question: "What documents are required for physiotherapy registration abroad?",
    answer:
      "Core documents across most regulators include a valid passport, BPT/MPT degree certificates, year-wise transcripts, a detailed university syllabus showing theory and clinical placement hours, clinical internship certificate, active registration / Certificate of Good Standing, experience letters (where applicable), police clearance, and accepted language test scores.",
  },
  ...FAQS,
];

export default function FaqPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Frequently Asked Questions", path: "/faq/" },
  ];

  const jsonLd = buildGenericPageGraph({
    name: "International Physiotherapy Licensing FAQs",
    description:
      "Direct, professionally reviewed answers to top questions on international physiotherapy licensing, exams, and registration from India.",
    path: "/faq/",
    breadcrumbs,
    faqs: AEO_DIRECT_FAQS,
  });

  return (
    <PageShell currentPath="/faq/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Direct Answers • Reviewed {LAST_REGULATORY_REVIEW_DATE}
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            International Physiotherapy Licensing &amp; Exam FAQs
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            Clear, accurate answers to the most important questions asked by Indian BPT and MPT
            physiotherapists comparing global licensing exams and registration pathways.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <div className="divide-y divide-white/10 rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-8">
          {AEO_DIRECT_FAQS.map((item) => (
            <article key={item.question} className="py-5 first:pt-0 last:pb-0">
              <h2 className="font-serif text-xl font-bold text-[#FFE5A0]">
                {item.question}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200 sm:text-base">
                {item.answer}
              </p>
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E2B765]/35 bg-[#061226] p-6">
          <div>
            <h2 className="font-serif text-xl font-bold text-white">
              Have a Specific Question About Your Syllabus or Eligibility?
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Use our eligibility checker or book a 1-on-1 profile evaluation.
            </p>
          </div>
          <Link
            href="/physiotherapy-career-evaluation/"
            className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
          >
            <span>Book Evaluation</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <CompactRegistrationBanner
          originatingPage="/faq/"
          careerInterest="career_guidance"
          heading="Explore All Answers & Career Tools With Free Registration."
          subheading="No Registration Fees. No Compulsory Package Purchase. Start exploring your destination options today."
        />
      </section>
    </PageShell>
  );
}
