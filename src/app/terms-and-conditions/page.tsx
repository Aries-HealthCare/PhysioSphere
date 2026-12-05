import React from "react";
import { PageShell } from "@/components/PageShell";
import { CONTACT } from "@/lib/contact";
import { buildPageMetadata, LAST_REGULATORY_REVIEW_DATE } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "Terms & Conditions",
  description:
    "Terms of use, educational disclaimers, and service scope governing PhysioSphere coaching, mentorship, mock tests, and international licensing resources.",
  path: "/terms-and-conditions/",
});

export default function TermsPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms-and-conditions/" },
  ];

  const jsonLd = buildGenericPageGraph({
    name: "PhysioSphere Terms & Conditions",
    description: "Terms of service and regulatory disclaimers for PhysioSphere.",
    path: "/terms-and-conditions/",
    breadcrumbs,
  });

  return (
    <PageShell currentPath="/terms-and-conditions/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <article className="mx-auto max-w-4xl space-y-6 px-4 py-14 text-sm leading-relaxed text-slate-200 sm:px-6 sm:text-base lg:px-8">
        <header className="border-b border-white/10 pb-6">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Effective {LAST_REGULATORY_REVIEW_DATE}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
            Terms &amp; Conditions
          </h1>
        </header>

        <h2 className="font-serif text-xl font-bold text-white">1. Independent Educational Scope</h2>
        <p>
          PhysioSphere provides independent exam preparation coaching, original practice mock tests,
          and international registration mentorship for physiotherapists. PhysioSphere is not a
          government body, licensing regulator, immigration lawyer, or recruitment guarantor.
        </p>

        <h2 className="font-serif text-xl font-bold text-white">2. No Guarantee of Regulatory or Visa Outcomes</h2>
        <p>
          All eligibility checks, career roadmaps, and educational guides on this website provide
          preliminary guidance only. Examination scores, credential equivalencies, registration
          approvals, job placements, and visa grants depend exclusively on the applicant&apos;s
          verified qualifications, performance, and official decisions of governing authorities.
        </p>

        <h2 className="font-serif text-xl font-bold text-white">3. Intellectual Property</h2>
        <p>
          All original articles, practice vignettes, study checklists, and authored books published
          by Dr. Khyati M. Shah and PhysioSphere are protected by copyright and may not be
          reproduced or redistributed commercially without prior written permission.
        </p>

        <h2 className="font-serif text-xl font-bold text-white">4. Contact</h2>
        <p>
          Questions regarding these terms may be directed to{" "}
          <a href={CONTACT.emailHref} className="text-[#FFE5A0] underline">
            {CONTACT.email}
          </a>
          .
        </p>
      </article>
    </PageShell>
  );
}
