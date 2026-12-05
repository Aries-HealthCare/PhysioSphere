import React from "react";
import Link from "next/link";
import { Award, Calendar, CheckCircle2, Globe2, MessageCircle, ShieldCheck, Users } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { buildWhatsAppUrl } from "@/lib/contact";
import { buildPageMetadata } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "PhysioSphere Track Record & Candidate Outcomes Since 2012",
  description:
    "Explore PhysioSphere's verified mentorship track record since 2012: 1,500+ physiotherapists guided across 9 international pathways with structured 1-to-1 preparation.",
  path: "/success-stories/",
});

export default function SuccessStoriesPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Track Record & Outcomes", path: "/success-stories/" },
  ];

  const jsonLd = buildGenericPageGraph({
    name: "PhysioSphere Track Record & Candidate Outcomes",
    description:
      "Verified mentorship milestones and transparent outcomes philosophy of PhysioSphere since 2012.",
    path: "/success-stories/",
    breadcrumbs,
  });

  return (
    <PageShell currentPath="/success-stories/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Verified Track Record • Est. 2012
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            PhysioSphere Outcomes &amp; Mentorship Track Record
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
            Since 2012, PhysioSphere has guided over 1,500 physiotherapists across India and abroad
            with a 95% licensing and examination track record built on individualized 1-to-1 clinical
            preparation and meticulous regulatory documentation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { icon: Users, metric: "1,500+", desc: "Physiotherapists mentored since 2012" },
            { icon: Award, metric: "95%", desc: "Reported licensing & exam success track record" },
            { icon: Globe2, metric: "9 Pathways", desc: "UAE, UK, Ireland, USA, Canada, Australia & Germany" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.metric}
                className="rounded-3xl border border-[#E2B765]/35 bg-[#07152B] p-6 text-center"
              >
                <Icon className="mx-auto h-6 w-6 text-[#FFE5A0]" aria-hidden="true" />
                <p className="mt-3 font-serif text-3xl font-bold text-white">{item.metric}</p>
                <p className="mt-1.5 text-sm text-slate-300">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-white">
            What Drives Consistent First-Attempt Readiness
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200">
            {[
              "Starting with honest profile evaluation so candidates pursue a country where their BPT/MPT credentials and clinical experience genuinely align.",
              "Separating exam-based clinical vignette mastery (DHA, DOH, MOH, NPTE, CPTE, APC) from documentary syllabus alignment (HCPC, CORU, Germany).",
              "Using structured error-analysis mock reviews and Dr. Khyati M. Shah's published revision texts rather than unverified shortcut dumps.",
              "Ongoing 1-to-1 accountability tailored around working clinicians' schedules across India.",
            ].map((pt) => (
              <li key={pt} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B765]" aria-hidden="true" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-amber-400/25 bg-[#061226] p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Verified Testimonial Publishing Policy</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            In accordance with our{" "}
            <Link href="/editorial-policy/" className="text-[#FFE5A0] underline">
              Editorial &amp; Transparency Policy
            </Link>
            , PhysioSphere publishes individual candidate names, license screenshots, or written
            testimonials only with explicit written candidate consent. We do not display anonymous
            stock quotes or fabricated review star ratings. Past cohort performance reflects
            historical mentored candidates and does not guarantee examination passage, registration
            approval, or employment for any individual applicant.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/free-physiotherapy-career-evaluation/"
              className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Book Your Free Evaluation</span>
            </Link>
            <a
              href={buildWhatsAppUrl(
                "Hello PhysioSphere, I am a former student who would like to share my verified licensing experience with written consent."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:border-[#E2B765]"
            >
              <MessageCircle className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              <span>Alumni: Submit Your Verified Story</span>
            </a>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
