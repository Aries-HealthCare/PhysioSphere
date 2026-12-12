import React from "react";
import { PageShell } from "@/components/PageShell";
import { CONTACT } from "@/lib/contact";
import { buildPageMetadata, LAST_REGULATORY_REVIEW_DATE } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "Refund & Cancellation Policy",
  description:
    "Transparent refund, rescheduling, and cancellation policy for PhysioSphere coaching programs, mentorship sessions, and third-party regulatory fees.",
  path: "/refund-policy/",
});

export default function RefundPolicyPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Refund & Cancellation Policy", path: "/refund-policy/" },
  ];

  const jsonLd = buildGenericPageGraph({
    name: "PhysioSphere Refund & Cancellation Policy",
    description: "Cancellation, rescheduling, and refund terms for PhysioSphere mentorship services.",
    path: "/refund-policy/",
    breadcrumbs,
  });

  return (
    <PageShell currentPath="/refund-policy/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <article className="mx-auto max-w-4xl space-y-6 px-4 py-14 text-sm leading-relaxed text-slate-200 sm:px-6 sm:text-base lg:px-8">
        <header className="border-b border-white/10 pb-6">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Effective {LAST_REGULATORY_REVIEW_DATE}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
            Refund &amp; Cancellation Policy
          </h1>
        </header>

        <h2 className="font-serif text-xl font-bold text-white">1. Career Evaluations &amp; Consultations</h2>
        <p>
          All 1-to-1 career profile evaluations, country selection consultations, coaching
          programmes, mock examinations, and documentation services are paid services subject to the
          published fee displayed prior to checkout. Fees paid for completed evaluation consultations
          are non-refundable once the session or written evaluation has been delivered.
        </p>

        <h2 className="font-serif text-xl font-bold text-white">2. Paid Coaching &amp; Mentorship Programs</h2>
        <p>
          Prior to enrolling in any paid 1-to-1 coaching or registration mentorship package, written
          program scope, session schedule, fee terms, and applicable cancellation/rescheduling
          windows are shared directly with the candidate for explicit confirmation. Requests for
          rescheduling live 1-to-1 sessions should be communicated at least 24 hours in advance.
        </p>

        <h2 className="font-serif text-xl font-bold text-white">3. Official Third-Party Regulator Fees</h2>
        <p>
          Fees paid directly by candidates to third-party licensing or verification bodies (such as
          DHA, DOH, MOHAP, DataFlow, Prometric, Pearson VUE, FSBPT, FCCPT, CAPR, APC, Ahpra, HCPC,
          CORU, or German authorities) are governed strictly by each respective authority&apos;s own
          refund policy and are independent of PhysioSphere.
        </p>

        <h2 className="font-serif text-xl font-bold text-white">4. Published Books</h2>
        <p>
          Books purchased via Amazon India or external publishers are covered by the retailer&apos;s
          return and replacement policy. For assistance with any PhysioSphere service query, contact{" "}
          <a href={CONTACT.emailHref} className="text-[#FFE5A0] underline">
            {CONTACT.email}
          </a>{" "}
          or {CONTACT.phoneDisplay}.
        </p>
      </article>
    </PageShell>
  );
}
