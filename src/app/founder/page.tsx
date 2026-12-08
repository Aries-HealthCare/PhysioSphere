import React from "react";
import Link from "next/link";
import { Award, BookOpen, Calendar, GraduationCap, MessageCircle, ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { BOOKS } from "@/data/books";
import { buildWhatsAppUrl } from "@/lib/contact";
import {
  buildPageMetadata,
  LAST_REGULATORY_REVIEW_DATETIME_ISO,
  SITE_URL,
} from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "Dr. Khyati M. Shah — Founder, Educator & Global Licensure Mentor",
  description:
    "Meet Dr. Khyati M. Shah, founder of PhysioSphere (Est. 2012), MSc Neurorehabilitation (Oxford Brookes University, UK), author of 4 published physiotherapy licensure books, and mentor to 1,500+ physiotherapists.",
  path: "/founder/",
});

export default function FounderPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Founder — Dr. Khyati M. Shah", path: "/founder/" },
  ];

  const jsonLd = buildGenericPageGraph({
    pageType: "ProfilePage",
    name: "Dr. Khyati M. Shah — PhysioSphere Founder",
    description:
      "Verified educator biography, Oxford Brookes MSc credentials, and published licensure books by Dr. Khyati M. Shah.",
    path: "/founder/",
    breadcrumbs,
    includeBooks: true,
    dateModified: LAST_REGULATORY_REVIEW_DATETIME_ISO,
    mainEntity: { "@id": `${SITE_URL}/#founder` },
  });

  return (
    <PageShell currentPath="/founder/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="mx-auto max-w-xs overflow-hidden rounded-3xl border-2 border-[#E2B765]/60 bg-[#07152B] shadow-2xl">
                <img
                  src="/images/dr-khyati-shah.jpg"
                  alt="Dr. Khyati M. Shah — Founder of PhysioSphere"
                  width={480}
                  height={580}
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-8">
              <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
                Founder &amp; Lead Global Licensure Mentor
              </p>
              <h1 className="mt-2 font-serif text-3xl font-bold text-white sm:text-5xl">
                Dr. Khyati M. Shah
              </h1>
              <p className="mt-2 text-base font-medium text-sky-300">
                Physiotherapist • Educator • Author • Founder of PhysioSphere (Est. 2012)
              </p>
              <p className="mt-5 text-base leading-relaxed text-slate-200">
                Dr. Khyati M. Shah holds an <strong>MSc in Neurorehabilitation from Oxford Brookes
                University, United Kingdom</strong>, and founded PhysioSphere in 2012 to mentor
                Indian physiotherapists navigating international registration and licensing exams.
                Starting with HCPC UK registration and placement readiness, her mentorship now spans
                all nine global routes: DHA, DOH (HAAD), MOH, NPTE, CPTE, APC, HCPC, CORU, and
                Germany.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  {
                    icon: GraduationCap,
                    title: "MSc Neurorehabilitation",
                    sub: "Oxford Brookes University, UK",
                  },
                  {
                    icon: BookOpen,
                    title: "4 Published Books",
                    sub: "2,000+ & 2,200+ MCQ Banks & Essentials",
                  },
                  {
                    icon: Award,
                    title: "1,500+ Mentored",
                    sub: "Since 2012 across 9 pathways",
                  },
                ].map((c) => {
                  const Icon = c.icon;
                  return (
                    <div
                      key={c.title}
                      className="rounded-2xl border border-[#E2B765]/35 bg-[#07152B] p-4"
                    >
                      <Icon className="h-5 w-5 text-[#FFE5A0]" aria-hidden="true" />
                      <p className="mt-2 text-sm font-bold text-white">{c.title}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{c.sub}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/free-physiotherapy-career-evaluation/"
                  className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  <span>Book 1-on-1 Evaluation</span>
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    "Hello Dr. Khyati M. Shah & PhysioSphere Team, I would like guidance on choosing my international physiotherapy licensing pathway."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-200 hover:bg-emerald-500/25"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Connect on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/12 bg-[#07152B]/85 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Authored Licensure Publications</span>
          </div>
          <h2 className="mt-2 font-serif text-2xl font-bold text-white">
            Books Authored by Dr. Khyati M. Shah
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {BOOKS.map((book) => (
              <div
                key={book.id}
                className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#040E1E] p-4"
              >
                <img
                  src={book.coverImage}
                  alt={book.coverAlt}
                  width={60}
                  height={85}
                  loading="lazy"
                  className="h-20 w-14 shrink-0 rounded object-cover"
                />
                <div>
                  <h3 className="text-sm font-bold text-white">{book.title}</h3>
                  <p className="mt-1 text-xs text-sky-300">{book.badge} • {book.publisher}</p>
                  <p className="mt-1 text-xs text-slate-400">{book.highlights}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5">
            <Link href="/books/" className="text-sm font-semibold text-[#FFE5A0] hover:underline">
              View Complete Books Showcase →
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
