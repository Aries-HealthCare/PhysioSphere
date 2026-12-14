import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe2, MapPin, MessageCircle } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { SmartEnquiryForm } from "@/components/SmartEnquiryForm";
import { CompactRegistrationBanner } from "@/components/universe/CompactRegistrationBanner";
import { ALL_PATHWAY_DETAILS } from "@/data/pathwayDetails";
import { buildWhatsAppUrl } from "@/lib/contact";
import { buildPageMetadata } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "Online Physiotherapy Licensing Exam Coaching Across India",
  description:
    "Live 1-to-1 online DHA, DOH, MOH, NPTE, CPTE, APC exam coaching and HCPC, CORU & Germany registration guidance for Indian physiotherapists across Mumbai, Delhi NCR, Bengaluru, Hyderabad, Chennai, Pune, Ahmedabad, Kochi, and all Indian states.",
  path: "/online-physiotherapy-exam-coaching-india/",
  keywords: [
    "Online physiotherapy licensing exam coaching",
    "International physiotherapy license exam coaching India",
    "DHA exam coaching in India",
    "NPTE exam coaching in India",
    "CPTE exam preparation India",
    "HCPC registration assistance India",
  ],
});

const TIER1_HUBS = [
  "Mumbai",
  "Delhi NCR",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Ahmedabad",
  "Kolkata",
  "Surat",
];

const TIER2_HUBS = [
  "Vadodara",
  "Rajkot",
  "Nashik",
  "Nagpur",
  "Jaipur",
  "Lucknow",
  "Chandigarh",
  "Indore",
  "Bhopal",
  "Kochi",
  "Coimbatore",
  "Mysuru",
  "Visakhapatnam",
  "Vijayawada",
  "Patna",
  "Ranchi",
  "Bhubaneswar",
  "Guwahati",
  "Dehradun",
  "Mangaluru",
];

export default function PanIndiaOnlineCoachingPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Pan-India Online Coaching", path: "/online-physiotherapy-exam-coaching-india/" },
  ];

  const jsonLd = buildGenericPageGraph({
    name: "Online Physiotherapy Licensing Exam Coaching Across India",
    description:
      "Nationwide 1-to-1 online physiotherapy exam coaching and international registration guidance for BPT and MPT physiotherapists across India.",
    path: "/online-physiotherapy-exam-coaching-india/",
    breadcrumbs,
  });

  return (
    <PageShell
      currentPath="/online-physiotherapy-exam-coaching-india/"
      breadcrumbs={breadcrumbs}
      jsonLd={jsonLd}
    >
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Pan-India Live Online Mentorship • Est. 2012
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            Online International Physiotherapy Licensing Coaching Across India
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-200 sm:text-lg">
            Whether you are completing your BPT internship in a university town or working full-time
            in a metro hospital, PhysioSphere delivers personalized 1-to-1 online exam coaching and
            international registration mentorship across every Indian state and union territory.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#pan-india-form"
              className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
            >
              <span>Book Online Evaluation</span>
            </a>
            <a
              href={buildWhatsAppUrl(
                "Hello PhysioSphere, I am looking for online international physiotherapy licensing coaching from India. Please share batch and 1-to-1 mentorship details."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-5 py-3.5 text-sm font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp Counseling</span>
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-bold text-white">
              Why Indian Physiotherapists Choose 1-to-1 Online Coaching
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200">
              {[
                "Flexible IST schedules built around hospital OPD shifts, clinic hours, and final-year BPT/MPT postings.",
                "Direct mentorship with Dr. Khyati M. Shah (MSc Neurorehabilitation, Oxford Brookes University, UK)—no relocating to another city for classes.",
                "Tailored study plans covering both exam-based routes (DHA, DOH, MOH, NPTE, CPTE, APC) and qualification scrutiny routes (HCPC, CORU, Germany).",
                "Prometric and international test centers are accessible across major Indian cities—online preparation lets you prepare from home and test locally.",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B765]" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-sky-300 uppercase">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Serving Physiotherapists Across India Online</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-bold text-white">
              Accessible in Every Major Metro &amp; Regional Physiotherapy Hub
            </h2>
            <p className="mt-2 text-xs text-slate-400">
              All sessions are delivered online nationwide (PhysioSphere operates as an online
              mentorship platform rather than branch classrooms in each city).
            </p>
            <div className="mt-4">
              <h3 className="text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
                Metro Healthcare Hubs
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {TIER1_HUBS.map((city) => (
                  <span
                    key={city}
                    className="rounded-full border border-[#E2B765]/35 bg-[#040E1E] px-3 py-1 text-xs text-slate-200"
                  >
                    {city}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                Tier-2 University &amp; Clinical Hubs
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {TIER2_HUBS.map((city) => (
                  <span
                    key={city}
                    className="rounded-full border border-white/12 bg-[#040E1E] px-2.5 py-1 text-xs text-slate-300"
                  >
                    {city}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* All 9 Pathways Quick Grid */}
        <div className="rounded-3xl border border-white/12 bg-[#061226] p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
            <Globe2 className="h-4 w-4" aria-hidden="true" />
            <span>9 International Destinations Supported Online</span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_PATHWAY_DETAILS.map((p) => (
              <Link
                key={p.id}
                href={p.slug}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#07152B] px-4 py-3.5 text-sm transition-colors hover:border-[#E2B765]/55"
              >
                <div>
                  <p className="font-semibold text-white">{p.code} — {p.country}</p>
                  <p className="text-xs text-slate-400">{p.routeType}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#FFE5A0]" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>

        <div id="pan-india-form" className="scroll-mt-24">
          <SmartEnquiryForm
            sourcePage="/online-physiotherapy-exam-coaching-india/"
            formId="online_coaching_enquiry_form"
            formType="coaching_enquiry"
            formName="Online Coaching Enquiry Form"
            leadSubsource="online_coaching"
            interestedServiceName="Examination Coaching Programme"
            submitLabel="Get Personalised Guidance"
            heading="Enquire About Online Licensure Preparation From Anywhere in India"
            subheading="Tell us your qualification, target country, and exam timeline so our faculty can recommend a structured study roadmap."
          />
        </div>
        <CompactRegistrationBanner
          originatingPage="/online-physiotherapy-exam-coaching-india/"
          careerInterest="online_lectures"
          heading="Join Online Coaching & Study Resources Starting With Free Registration."
          subheading="Open your free PhysioSphere Student Account to view active exam coaching programmes, mentor schedules, and structured practice tools across India."
        />
      </section>
    </PageShell>
  );
}
