import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2, ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ALL_PATHWAY_DETAILS } from "@/data/pathwayDetails";
import { buildPageMetadata, LAST_REGULATORY_REVIEW_DATE } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "Physiotherapy Licensing Abroad — Exam vs. Registration Guide",
  description:
    "Understand the exact difference between physiotherapy licensing exams (DHA, DOH, MOH, NPTE, CPTE, APC) and qualification registration routes (HCPC UK, CORU Ireland, Germany Anerkennung).",
  path: "/physiotherapy-licensing-abroad/",
  keywords: [
    "Physiotherapy licensing exams abroad",
    "Physiotherapy registration in foreign countries",
    "International physiotherapy exam preparation",
    "Documents required for physiotherapy registration abroad",
  ],
});

export default function PhysiotherapyLicensingAbroadPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Physiotherapy Licensing Abroad", path: "/physiotherapy-licensing-abroad/" },
  ];

  const jsonLd = buildGenericPageGraph({
    name: "Physiotherapy Licensing Abroad — Exam vs. Registration Guide",
    description:
      "Master overview of global physiotherapy licensing exams, Primary Source Verification, and international qualification recognition for Indian clinicians.",
    path: "/physiotherapy-licensing-abroad/",
    breadcrumbs,
  });

  const examRoutes = ALL_PATHWAY_DETAILS.filter((p) => p.examOrAssessment.isStandaloneExam);
  const recognitionRoutes = ALL_PATHWAY_DETAILS.filter((p) => !p.examOrAssessment.isStandaloneExam);

  return (
    <PageShell
      currentPath="/physiotherapy-licensing-abroad/"
      breadcrumbs={breadcrumbs}
      jsonLd={jsonLd}
    >
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Regulatory Architecture • Reviewed {LAST_REGULATORY_REVIEW_DATE}
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            Physiotherapy Licensing Abroad: Exam Routes vs. Qualification Recognition
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-200 sm:text-lg">
            One of the most common points of confusion for Indian physiotherapists is assuming every
            country requires the same style of licensing exam. Here is the accurate breakdown of how
            all 9 major international regulators evaluate foreign-educated physiotherapists.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-sky-400/35 bg-[#07152B]/90 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-sky-300 uppercase">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Category A — Structured Examination Pathways</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-bold text-white">
              6 Exam-Based Licensing Destinations
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Requires credential verification (DataFlow, FCCPT, CAPR, or APC Eligibility) plus
              clearing a mandatory standardized physiotherapy assessment.
            </p>
            <div className="mt-5 space-y-3">
              {examRoutes.map((p) => (
                <Link
                  key={p.id}
                  href={p.slug}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#040E1E] p-4 hover:border-sky-400/50"
                >
                  <div>
                    <p className="font-semibold text-white">{p.code} — {p.country}</p>
                    <p className="text-xs text-slate-400">{p.comparisonRow.examRequirement}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-sky-300" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E2B765]/40 bg-[#07152B]/90 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
              <span>Category B — Qualification Scrutiny &amp; Recognition</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-bold text-white">
              3 Documentary Recognition Destinations
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              No universal upfront MCQ exam for all candidates. Regulators audit your university
              syllabus, clinical hours, and language proficiency; bridging tests apply only if gaps
              are found.
            </p>
            <div className="mt-5 space-y-3">
              {recognitionRoutes.map((p) => (
                <Link
                  key={p.id}
                  href={p.slug}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#040E1E] p-4 hover:border-[#E2B765]/55"
                >
                  <div>
                    <p className="font-semibold text-white">{p.code} — {p.country}</p>
                    <p className="text-xs text-slate-400">{p.comparisonRow.qualificationRecognition}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#FFE5A0]" aria-hidden="true" />
                </Link>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-[#040E1E]/80 p-4">
              <h3 className="text-sm font-semibold text-white">Universal 5-Step Flow Across All 9 Routes</h3>
              <ol className="mt-2.5 space-y-1.5 text-xs text-slate-300">
                {[
                  "Profile & syllabus evaluation to pick the best-fit country",
                  "Document attestation, transcripts & Primary Source Verification",
                  "Language testing (IELTS, OET, TOEFL, PTE, or German B2 where required)",
                  "Structured clinical exam coaching OR competency dossier submission",
                  "Final registration activation & international job readiness",
                ].map((s) => (
                  <li key={s} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E2B765]" aria-hidden="true" />
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/resources/"
            className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
          >
            <span>Open Country Documentation Checklists</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/free-physiotherapy-career-evaluation/"
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white hover:border-[#E2B765]"
          >
            <span>Book Free Profile Evaluation</span>
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
