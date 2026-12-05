import React from "react";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { buildPageMetadata, LAST_REGULATORY_REVIEW_DATE } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "Editorial & Regulatory Content Review Policy",
  description:
    "How PhysioSphere researches, verifies, cites, and updates international physiotherapy licensing information across DHA, DOH, MOH, NPTE, CPTE, APC, HCPC, CORU & Germany.",
  path: "/editorial-policy/",
});

export default function EditorialPolicyPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Editorial Policy", path: "/editorial-policy/" },
  ];

  const jsonLd = buildGenericPageGraph({
    name: "PhysioSphere Editorial & Regulatory Content Review Policy",
    description:
      "Transparency standards governing regulatory accuracy, citations, authorship, and disclaimers across physiosphere.in.",
    path: "/editorial-policy/",
    breadcrumbs,
  });

  return (
    <PageShell currentPath="/editorial-policy/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <article className="mx-auto max-w-4xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
        <header className="border-b border-white/10 pb-6">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            E-E-A-T &amp; Accuracy Standards • Last Updated {LAST_REGULATORY_REVIEW_DATE}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
            Editorial &amp; Regulatory Review Policy
          </h1>
        </header>

        <section className="space-y-4 text-sm leading-relaxed text-slate-200 sm:text-base">
          <h2 className="font-serif text-2xl font-bold text-white">1. Primary Source Verification</h2>
          <p>
            Every country pathway page, comparison table, and educational article published on{" "}
            <strong>www.physiosphere.in</strong> is checked against official primary regulatory
            sources—including DHA, DOH, MOHAP, DataFlow Group, FSBPT, FCCPT, CAPR, APC, Ahpra,
            HCPC, CORU, and Germany&apos;s official Anerkennung portal (anerkennung-in-deutschland.de).
          </p>

          <h2 className="font-serif text-2xl font-bold text-white">2. Expert Oversight &amp; Review Dates</h2>
          <p>
            Educational guides and exam preparation resources are overseen by PhysioSphere founder{" "}
            <Link href="/founder/" className="text-[#FFE5A0] underline">
              Dr. Khyati M. Shah
            </Link>{" "}
            (MSc Neurorehabilitation, Oxford Brookes University, UK). Every regulatory guide
            displays the date on which official requirements were last reviewed. Because healthcare
            authorities periodically revise fees, blueprints, and language cutoffs, we link directly
            to official governing portals so candidates can confirm live updates before paying fees.
          </p>

          <h2 className="font-serif text-2xl font-bold text-white">3. Strict Anti-Fabrication Policy</h2>
          <p>
            PhysioSphere does not publish fabricated exam fees, unverified salary promises, leaked or
            copyrighted examination questions, anonymous stock testimonials, or artificial star
            ratings. All mock test questions on this website are original educational items created
            for clinical reasoning self-assessment.
          </p>

          <h2 className="font-serif text-2xl font-bold text-white">4. Independent Platform Disclosure</h2>
          <p>
            PhysioSphere is an independent coaching, exam-preparation, and career-guidance platform.
            Unless explicitly documented, PhysioSphere has no official affiliation with or endorsement
            from any national or regional licensing body, examination vendor, or immigration agency.
            We do not guarantee examination passage, registration approval, employment, or visa
            outcomes.
          </p>
        </section>
      </article>
    </PageShell>
  );
}
