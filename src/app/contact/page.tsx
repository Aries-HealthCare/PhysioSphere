import React from "react";
import { Instagram, Mail, MessageCircle, Phone, Globe2 } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { SmartEnquiryForm } from "@/components/SmartEnquiryForm";
import { CompactRegistrationBanner } from "@/components/universe/CompactRegistrationBanner";
import { CONTACT, buildWhatsAppUrl } from "@/lib/contact";
import { buildPageMetadata } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "Contact PhysioSphere — Book Physiotherapy Licensure Evaluation",
  description:
    "Contact PhysioSphere via WhatsApp (+91 97699 40263), phone, email (Physiosphereinc@gmail.com), or our online consultation form for DHA, DOH, MOH, NPTE, CPTE, APC, HCPC, CORU & Germany guidance.",
  path: "/contact/",
});

export default function ContactPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Contact Us", path: "/contact/" },
  ];

  const jsonLd = buildGenericPageGraph({
    pageType: "ContactPage",
    name: "Contact PhysioSphere",
    description:
      "Official contact details and online evaluation booking form for PhysioSphere international physiotherapy mentorship across India.",
    path: "/contact/",
    breadcrumbs,
  });

  return (
    <PageShell currentPath="/contact/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Pan-India Online Counseling • Direct Mentor Support
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            Contact PhysioSphere
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Reach our team directly via WhatsApp, phone, email, or the smart evaluation form below.
            All counseling and exam coaching sessions are delivered online nationwide across India.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <a
              href={buildWhatsAppUrl(
                "Hello PhysioSphere, I would like to book an international physiotherapy profile evaluation."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-2xl border border-emerald-400/40 bg-emerald-950/25 p-5 transition-colors hover:bg-emerald-950/40"
            >
              <MessageCircle className="h-6 w-6 shrink-0 text-emerald-300" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold tracking-wider text-emerald-300 uppercase">
                  WhatsApp Counseling
                </p>
                <p className="mt-0.5 text-base font-bold text-white">{CONTACT.phoneDisplay}</p>
              </div>
            </a>

            <a
              href={CONTACT.phoneHref}
              className="flex items-center gap-4 rounded-2xl border border-[#E2B765]/35 bg-[#07152B] p-5 transition-colors hover:border-[#E2B765]"
            >
              <Phone className="h-6 w-6 shrink-0 text-[#FFE5A0]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase">
                  Phone Number
                </p>
                <p className="mt-0.5 text-base font-bold text-white">{CONTACT.phoneDisplay}</p>
              </div>
            </a>

            <a
              href={CONTACT.emailHref}
              className="flex items-center gap-4 rounded-2xl border border-sky-400/35 bg-[#07152B] p-5 transition-colors hover:border-sky-400"
            >
              <Mail className="h-6 w-6 shrink-0 text-sky-300" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                  Email Address
                </p>
                <p className="mt-0.5 text-base font-bold text-white">{CONTACT.email}</p>
              </div>
            </a>

            <a
              href={CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-2xl border border-white/15 bg-[#07152B] p-5 transition-colors hover:border-[#E2B765]"
            >
              <Instagram className="h-6 w-6 shrink-0 text-pink-300" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Instagram
                </p>
                <p className="mt-0.5 text-base font-bold text-white">{CONTACT.instagramHandle}</p>
              </div>
            </a>

            <div className="rounded-2xl border border-white/10 bg-[#061226] p-5 text-xs leading-relaxed text-slate-300">
              <div className="flex items-center gap-2 font-semibold text-white">
                <Globe2 className="h-4 w-4 text-[#E2B765]" aria-hidden="true" />
                <span>Nationwide Online Service</span>
              </div>
              <p className="mt-2">
                PhysioSphere provides 1-to-1 online counseling and coaching to physiotherapists across
                India (IST slots) as well as Indian physiotherapists currently residing abroad.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <SmartEnquiryForm
              sourcePage="/contact/"
              formId="contact_us_enquiry_form"
              formType="contact_us"
              formName="Contact Us Enquiry Form"
              leadSubsource="contact_us"
              submitLabel="Submit My Enquiry"
              heading="Send Your Career Enquiry to PhysioSphere"
              subheading="Enter your contact details and career questions below. Your enquiry is securely saved in our CRM so our counselling team can guide you."
            />
          </div>
        </div>
        <CompactRegistrationBanner
          originatingPage="/contact/"
          careerInterest="consultation"
          heading="Prefer to Explore Self-Service First? Register Free Today."
          subheading="Create your 100% free PhysioSphere Student Account in under two minutes to access career pathways, mock tests, and consultation options."
        />
      </section>
    </PageShell>
  );
}
