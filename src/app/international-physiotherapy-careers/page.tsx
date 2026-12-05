import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe2, GraduationCap } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ALL_PATHWAY_DETAILS } from "@/data/pathwayDetails";
import { buildPageMetadata, LAST_REGULATORY_REVIEW_DATE } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "International Physiotherapy Careers After BPT & MPT from India",
  description:
    "Complete guide to building an international physiotherapy career after BPT or MPT in India. Compare Gulf, UK, Ireland, Canada, Australia, USA & Germany opportunities honestly.",
  path: "/international-physiotherapy-careers/",
  keywords: [
    "How to become a physiotherapist abroad from India",
    "Abroad opportunities after BPT",
    "Abroad opportunities after MPT",
    "Physiotherapy abroad without MPT",
    "Physiotherapy overseas career guidance",
  ],
});

const CAREER_FAQS = [
  {
    question: "Can Indian physiotherapists work abroad after BPT without doing an MPT?",
    answer:
      "Yes. A recognized 4.5-year Indian BPT (with mandatory internship) is an eligible base qualification for DHA, DOH, MOH (with 2 years clinical experience), HCPC (UK), CORU (Ireland), CAPR/CPTE (Canada), APC (Australia), and Germany (Anerkennung). An MPT is primarily helpful for U.S. Coursework Tool credit gaps or specialist clinical roles.",
  },
  {
    question: "Which country is best for fresh BPT graduates from India without 2 years of experience?",
    answer:
      "Fresh BPT graduates who have not yet accumulated 2 years of post-qualification experience often evaluate HCPC (United Kingdom) documentary registration or begin long-horizon preparation for CAPR/CPTE (Canada), APC (Australia), or German B2 language milestones, while building clinical experience in India.",
  },
  {
    question: "Do I need an agency or can I apply directly to international regulators?",
    answer:
      "Every official regulatory authority allows direct candidate applications through its official portal. Independent mentorship platforms like PhysioSphere help you avoid costly documentation errors, understand clinical exam blueprints, and prepare systematically—without replacing official regulatory portals.",
  },
];

export default function InternationalPhysiotherapyCareersPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "International Physiotherapy Careers", path: "/international-physiotherapy-careers/" },
  ];

  const jsonLd = buildGenericPageGraph({
    name: "International Physiotherapy Careers After BPT & MPT from India",
    description:
      "Authoritative guide for Indian BPT and MPT physiotherapists planning global careers across UAE, UK, Ireland, Canada, Australia, USA, and Germany.",
    path: "/international-physiotherapy-careers/",
    breadcrumbs,
    faqs: CAREER_FAQS,
  });

  return (
    <PageShell
      currentPath="/international-physiotherapy-careers/"
      breadcrumbs={breadcrumbs}
      jsonLd={jsonLd}
    >
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Pillar Career Guide • Reviewed {LAST_REGULATORY_REVIEW_DATE}
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            International Physiotherapy Careers for Indian BPT &amp; MPT Graduates
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-200 sm:text-lg">
            Understand how Indian physiotherapy degrees map to global healthcare systems, when BPT
            is sufficient without an MPT, and how to choose between exam-based and registration-based
            destinations with realistic timelines.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/free-physiotherapy-career-evaluation/"
              className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
            >
              <span>Check My Indicative Eligibility</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/country-comparison/"
              className="inline-flex items-center gap-2 rounded-xl border border-sky-400/45 bg-sky-500/15 px-5 py-3.5 text-sm font-semibold text-sky-100 hover:bg-sky-500/25"
            >
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              <span>Compare All 9 Countries</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        {/* AEO Answer Box */}
        <div className="rounded-3xl border border-sky-400/35 bg-[#081A36]/90 p-6 sm:p-8">
          <p className="text-xs font-bold tracking-[0.18em] text-sky-300 uppercase">
            Direct Answer: Working Abroad After BPT or MPT
          </p>
          <p className="mt-3 text-base leading-relaxed text-white">
            Indian physiotherapists can legally practice overseas by obtaining professional
            registration or licensure from the destination country&apos;s healthcare regulator.
            Broadly, pathways divide into <strong>examination-based routes</strong> (UAE DHA/DOH/MOH,
            U.S. NPTE, Canada CPTE, Australia APC) and{" "}
            <strong>qualification-recognition / scrutiny routes</strong> (UK HCPC, Ireland CORU,
            Germany Anerkennung). An MPT is <em>not</em> universally required—your choice depends on
            clinical experience, syllabus documentation, language readiness, and budget.
          </p>
        </div>

        {/* BPT vs MPT Matrix */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-bold text-white">
              Abroad Opportunities After BPT (Without MPT)
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B765]" aria-hidden="true" />
                <span><strong>UK (HCPC) &amp; Ireland (CORU):</strong> Assess your BPT curriculum and supervised clinical placement hours directly against UK/Irish proficiency standards.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B765]" aria-hidden="true" />
                <span><strong>UAE (DHA, DOH, MOH):</strong> Accept 4-year BPT + internship once you complete 2 years of post-qualification clinical experience.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B765]" aria-hidden="true" />
                <span><strong>Canada (CPTE) &amp; Australia (APC):</strong> Entry-level BPT degrees undergo CAPR Credentialling or APC Eligibility Assessment before examination stages.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B765]" aria-hidden="true" />
                <span><strong>Germany (Anerkennung):</strong> Evaluates BPT theory and practical hours alongside mandatory German B2 proficiency.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-bold text-white">
              When an MPT Adds Strategic Advantage
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200">
              <li className="flex items-start gap-2.5">
                <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
                <span><strong>United States (NPTE / FCCPT):</strong> Additional graduate physiotherapy coursework can help narrow credit deficiencies under the FSBPT Coursework Tool (CWT).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
                <span><strong>Evidence-Based Specialty Roles:</strong> Strengthens applications for tertiary neuro, musculoskeletal, sports, or ICU physiotherapy postings in UAE, UK, and Australia.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
                <span><strong>Clinical Confidence:</strong> Deeper differential diagnosis and outcome-measure familiarity directly supports clinical vignette exams like CPTE, APC, and NPTE.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* All 9 Destinations Grid */}
        <div className="rounded-3xl border border-white/12 bg-[#061226] p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-white">
            Explore Dedicated Country Guides
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_PATHWAY_DETAILS.map((p) => (
              <Link
                key={p.id}
                href={p.slug}
                className="rounded-2xl border border-white/10 bg-[#07152B] p-4 transition-colors hover:border-[#E2B765]/60"
              >
                <p className="font-serif text-lg font-bold text-white">
                  {p.code} — {p.country}
                </p>
                <p className="mt-1 text-xs text-sky-300">{p.routeBadge}</p>
                <p className="mt-2 text-xs text-slate-300">{p.comparisonRow.estimatedTimeline}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-white">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 divide-y divide-white/10">
            {CAREER_FAQS.map((f) => (
              <div key={f.question} className="py-4 first:pt-0 last:pb-0">
                <h3 className="text-base font-semibold text-[#FFE5A0]">{f.question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">{f.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
