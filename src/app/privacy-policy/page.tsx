import React from "react";
import { PageShell } from "@/components/PageShell";
import { CONTACT } from "@/lib/contact";
import { buildPageMetadata, LAST_REGULATORY_REVIEW_DATE } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How PhysioSphere collects, uses, and protects enquiry information submitted via our website forms, WhatsApp counseling, and email.",
  path: "/privacy-policy/",
});

export default function PrivacyPolicyPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy-policy/" },
  ];

  const jsonLd = buildGenericPageGraph({
    name: "PhysioSphere Privacy Policy",
    description: "Privacy practices and data protection policy for PhysioSphere visitors and applicants.",
    path: "/privacy-policy/",
    breadcrumbs,
  });

  return (
    <PageShell currentPath="/privacy-policy/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <article className="mx-auto max-w-4xl space-y-6 px-4 py-14 text-sm leading-relaxed text-slate-200 sm:px-6 sm:text-base lg:px-8">
        <header className="border-b border-white/10 pb-6">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Effective {LAST_REGULATORY_REVIEW_DATE}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
            Privacy Policy
          </h1>
        </header>

        <h2 className="font-serif text-xl font-bold text-white">1. Information You Provide</h2>
        <p>
          When you request a free profile evaluation or contact PhysioSphere, you voluntarily share
          details such as your name, mobile/WhatsApp number, email address, city/state, academic
          qualification (BPT/MPT), preferred international licensing pathway, and preferred
          consultation slot.
        </p>

        <h2 className="font-serif text-xl font-bold text-white">2. How We Use Your Information</h2>
        <p>
          We use your enquiry details strictly to respond to your counseling request, evaluate your
          indicative international physiotherapy pathway options, share relevant coaching or mock
          test details, and schedule 1-on-1 consultations. We never sell or rent candidate contact
          information to third-party telemarketers.
        </p>

        <h2 className="font-serif text-xl font-bold text-white">3. Analytics &amp; Non-Personal Tracking</h2>
        <p>
          We may measure non-personal website usage (such as page visits, pathway interest, and
          button clicks) to improve educational guides and page performance. Personal identifiers
          such as names, phone numbers, and email addresses are explicitly blocked from analytics
          event payloads.
        </p>

        <h2 className="font-serif text-xl font-bold text-white">4. Data Access &amp; Deletion Requests</h2>
        <p>
          You may request access to, correction of, or deletion of your enquiry details at any time
          by emailing{" "}
          <a href={CONTACT.emailHref} className="text-[#FFE5A0] underline">
            {CONTACT.email}
          </a>{" "}
          or messaging {CONTACT.phoneDisplay}.
        </p>
      </article>
    </PageShell>
  );
}
