import React from "react";
import Link from "next/link";
import { Award, BookOpen, Calendar, CheckCircle2, Globe2, ShieldCheck, Users } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { buildPageMetadata } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "About PhysioSphere — International Physiotherapy Mentorship Since 2012",
  description:
    "Learn about PhysioSphere, founded in 2012 by Dr. Khyati M. Shah to provide transparent 1-to-1 international physiotherapy exam coaching and registration guidance across India.",
  path: "/about-us/",
});

export default function AboutUsPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about-us/" },
  ];

  const jsonLd = buildGenericPageGraph({
    pageType: "AboutPage",
    name: "About PhysioSphere",
    description:
      "PhysioSphere is an independent international physiotherapy licensure coaching and mentorship platform founded in 2012 by Dr. Khyati M. Shah.",
    path: "/about-us/",
    breadcrumbs,
  });

  return (
    <PageShell currentPath="/about-us/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Established 2012 • Independent Physiotherapy Education Platform
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            About PhysioSphere
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
            PhysioSphere was founded in 2012 by Dr. Khyati M. Shah with a clear mission: replace
            confusing overseas consultancy myths with honest, evidence-based clinical mentorship and
            structured licensing preparation for Indian physiotherapists.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { icon: Calendar, val: "Est. 2012", label: "Over a Decade of Mentorship" },
            { icon: Users, val: "1,500+", label: "Physiotherapists Guided" },
            { icon: Award, val: "95%", label: "Licensing & Exam Track Record" },
            { icon: Globe2, val: "9 Routes", label: "Global Regulatory Pathways" },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.val}
                className="rounded-2xl border border-[#E2B765]/30 bg-[#07152B] p-5 text-center"
              >
                <Icon className="mx-auto h-5 w-5 text-[#FFE5A0]" aria-hidden="true" />
                <p className="mt-2 font-serif text-2xl font-bold text-white">{stat.val}</p>
                <p className="mt-1 text-xs text-slate-400">{stat.label}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-8 space-y-4 text-sm leading-relaxed text-slate-200 sm:text-base">
          <h2 className="font-serif text-2xl font-bold text-white">Our Student-Centered Approach</h2>
          <p>
            Beginning with HCPC registration and UK placement guidance in 2012, PhysioSphere has grown
            into a pan-India online mentorship platform supporting physiotherapists targeting Dubai
            (DHA), Abu Dhabi (DOH/HAAD), Northern Emirates (MOH), the United States (NPTE), Canada
            (CPTE), Australia (APC/Ahpra), the United Kingdom (HCPC), Ireland (CORU), and Germany
            (Anerkennung).
          </p>
          <p>
            Unlike generic batch factories or visa agents, we distinguish clearly between{" "}
            <strong>examination-based coaching</strong> and{" "}
            <strong>qualification-recognition dossier guidance</strong>, anchoring every study plan
            in clinical reasoning, official regulatory blueprints, and Dr. Khyati M. Shah&apos;s four
            published physiotherapy licensure books.
          </p>
        </div>

        <div className="rounded-3xl border border-[#E2B765]/35 bg-[#061226] p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Independence &amp; Transparency Statement</span>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-200">
            {[
              "PhysioSphere is an independent coaching, exam-preparation, and career-mentorship platform.",
              "We are NOT affiliated with, endorsed by, or acting as an official representative of DHA, DOH, MOHAP, FSBPT, FCCPT, CAPR, APC, Ahpra, HCPC, CORU, or German federal/state authorities.",
              "We never guarantee examination pass outcomes, registration approvals, job offers, or immigration visas—every regulatory decision rests exclusively with the governing authority.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B765]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/founder/" className="btn-gold rounded-xl px-5 py-2.5 text-sm font-semibold">
              Meet Founder Dr. Khyati M. Shah
            </Link>
            <Link
              href="/editorial-policy/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:border-[#E2B765]"
            >
              <BookOpen className="h-4 w-4 text-[#FFE5A0]" aria-hidden="true" />
              <span>Read Our Editorial &amp; Review Policy</span>
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
