import React from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Globe2, GraduationCap } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { CountryFlag } from "@/components/Flags";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { ALL_PATHWAY_DETAILS } from "@/data/pathwayDetails";
import { buildPageMetadata, LAST_REGULATORY_REVIEW_DATE } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "International Physiotherapy Licensing Pathways — All 9 Countries",
  description:
    "Explore all 9 international physiotherapy licensure and registration pathways for Indian physiotherapists: DHA, DOH (HAAD), MOH, NPTE, CPTE Canada, APC Australia, HCPC UK, CORU Ireland & Germany.",
  path: "/pathways/",
  keywords: [
    "International physiotherapy license exam coaching",
    "Physiotherapy licensing exams abroad",
    "Physiotherapy registration in foreign countries",
    "Best country for Indian physiotherapists",
  ],
});

export default function PathwaysHubPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Global Pathways", path: "/pathways/" },
  ];

  const jsonLd = buildGenericPageGraph({
    pageType: "CollectionPage",
    name: "International Physiotherapy Licensing Pathways — All 9 Countries",
    description:
      "Directory of all 9 international physiotherapy exam coaching and registration pathways supported by PhysioSphere across UAE, USA, Canada, Australia, UK, Ireland, and Germany.",
    path: "/pathways/",
    breadcrumbs,
  });

  return (
    <PageShell currentPath="/pathways/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <section className="relative overflow-hidden border-b border-[#E2B765]/35 bg-[#040B18] py-14 sm:py-20">
        <img
          src="/images/backgrounds/02-pathways.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#040B18]/85 via-[#051226]/80 to-[#050D1A]"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
              9 International Pathways • Reviewed {LAST_REGULATORY_REVIEW_DATE}
            </p>
            <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
              International Physiotherapy Licensing &amp; Registration Pathways
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
              Choose between examination-based routes (DHA, DOH/HAAD, MOH, NPTE, CPTE, APC) and
              qualification-recognition registration routes (HCPC UK, CORU Ireland, Germany
              Anerkennung). Every guide below is verified against official governing portals.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/physiotherapy-career-evaluation/"
                className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Check My Eligibility</span>
              </Link>
              <Link
                href="/country-comparison/"
                className="inline-flex items-center gap-2 rounded-xl border border-sky-400/45 bg-sky-500/15 px-5 py-3 text-sm font-semibold text-sky-100 hover:bg-sky-500/25"
              >
                <Globe2 className="h-4 w-4" aria-hidden="true" />
                <span>Compare Countries Side-by-Side</span>
              </Link>
              <Link
                href="/mock-tests/"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:border-[#E2B765]"
              >
                <GraduationCap className="h-4 w-4 text-[#FFE5A0]" aria-hidden="true" />
                <span>Explore Mock Tests</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {ALL_PATHWAY_DETAILS.map((p) => (
            <article
              key={p.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-white/12 bg-[#07152B]/90 transition-all hover:border-[#E2B765]/60"
            >
              <div className="relative h-44 overflow-hidden">
                <img
                  src={p.landmarkImage}
                  alt={`${p.country} — ${p.code} physiotherapy pathway`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07152B] via-[#07152B]/35 to-transparent" />
                <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#050E1F]/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                  <CountryFlag code={p.flag} size={16} />
                  <span>{p.country}</span>
                </div>
                <span className="absolute bottom-3 left-4 rounded-full border border-[#E2B765]/45 bg-[#050E1F]/90 px-3 py-1 text-[11px] font-semibold text-[#FFE5A0]">
                  {p.routeType}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-serif text-2xl font-bold text-white group-hover:text-[#FFE5A0]">
                  <Link href={p.slug}>{p.code} — {p.country}</Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {p.directAnswer}
                </p>

                <dl className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-xs text-slate-300">
                  <div>
                    <dt className="inline text-slate-400">Assessment: </dt>
                    <dd className="inline font-medium text-sky-200">
                      {p.comparisonRow.examRequirement}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline text-slate-400">Timeline: </dt>
                    <dd className="inline text-slate-200">
                      {p.comparisonRow.estimatedTimeline}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 pt-2">
                  <Link
                    href={p.slug}
                    className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
                  >
                    <span>Explore {p.code} Guide</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div id="global-career-enquiry" className="mt-14 scroll-mt-24">
          <LeadCaptureForm
            formType="international_career_guidance"
            formName="International Career Guidance Enquiry Form"
            formId="pathways_directory_enquiry_form"
            originatingPage="/pathways/"
            leadSubsource="pathways_directory"
            defaultPathwayId="undecided"
            interestedServiceName="International Career Counselling"
            badgeText="Global Physiotherapy Career Desk"
            heading="Help Me Plan My Global Physiotherapy Career"
            subheading="Unsure whether to prioritise UAE Prometric, HCPC UK, CORU Ireland, NPTE USA, CPTE Canada, or APC Australia? Submit your details for structured pathway advice."
            submitLabel="Help Me Plan My Global Career"
          />
        </div>
      </section>
    </PageShell>
  );
}
