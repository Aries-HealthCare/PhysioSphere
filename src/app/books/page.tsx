import React from "react";
import Link from "next/link";
import { ExternalLink, MessageCircle } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { CompactRegistrationBanner } from "@/components/universe/CompactRegistrationBanner";
import { BOOKS } from "@/data/books";
import { buildWhatsAppUrl } from "@/lib/contact";
import { buildPageMetadata } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "Published Physiotherapy Licensure Books by Dr. Khyati M. Shah",
  description:
    "Explore Dr. Khyati M. Shah's 4 published physiotherapy exam preparation books covering 2,000+ MCQs, high-yield revision essentials, and Final BPTH question banks for NPTE, CPTE, APC, DHA, DOH & MOH.",
  path: "/books/",
  keywords: [
    "Physiotherapy licensure books India",
    "Dr Khyati M Shah physiotherapy books",
    "NPTE study material",
    "DHA physiotherapy exam questions book",
  ],
});

export default function BooksPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Published Books", path: "/books/" },
  ];

  const jsonLd = buildGenericPageGraph({
    pageType: "CollectionPage",
    name: "Published Physiotherapy Licensure Books by Dr. Khyati M. Shah",
    description:
      "Official catalog of 4 physiotherapy licensure and entrance examination books authored by Dr. Khyati M. Shah.",
    path: "/books/",
    breadcrumbs,
    includeBooks: true,
  });

  return (
    <PageShell currentPath="/books/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Authored by Dr. Khyati M. Shah • Published Reference Texts
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            Published Physiotherapy Licensure &amp; Exam Preparation Books
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Used by BPT students, MPT aspirants, and international licensing candidates across
            India preparing for DHA, DOH (HAAD), MOH, NPTE, CPTE, and APC assessments.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {BOOKS.map((book) => (
            <article
              key={book.id}
              className="flex flex-col gap-5 rounded-3xl border border-[#E2B765]/30 bg-[#07152B]/90 p-6 sm:flex-row"
            >
              <img
                src={book.coverImage}
                alt={book.coverAlt}
                width={150}
                height={215}
                className="h-52 w-36 shrink-0 self-center rounded-xl border border-white/15 object-cover shadow-xl sm:self-start"
              />
              <div className="flex flex-1 flex-col">
                <span className="inline-flex w-fit rounded-full border border-[#E2B765]/50 bg-[#E2B765]/15 px-3 py-1 text-[11px] font-semibold text-[#FFE5A0]">
                  {book.badge}
                </span>
                <h2 className="mt-2.5 font-serif text-xl font-bold text-white">
                  {book.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-sky-300">
                  {book.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {book.highlights}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Publisher: {book.publisher}
                  {book.isbn ? ` • ISBN: ${book.isbn}` : ""}
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5 pt-2">
                  {book.amazonUrl ? (
                    <a
                      href={book.amazonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                    >
                      <span>View on Amazon India</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                  <a
                    href={buildWhatsAppUrl(
                      `Hello PhysioSphere, I would like to enquire about Dr. Khyati M. Shah's book: "${book.title}".`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 rounded-3xl border border-white/12 bg-[#061226] p-6 sm:flex sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-white">
              Unsure Which Book Matches Your Target Licensing Exam?
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Pair the right study resources with a 1-on-1 study roadmap tailored to your target
              country.
            </p>
          </div>
          <Link
            href="/physiotherapy-career-evaluation/"
            className="btn-gold mt-4 inline-flex shrink-0 items-center rounded-xl px-5 py-3 text-sm font-semibold sm:mt-0"
          >
            Run Career Eligibility Checker
          </Link>
        </div>

        <div id="books-enquiry" className="mt-10 scroll-mt-24">
          <LeadCaptureForm
            formType="book_study_material_enquiry"
            formName="Study Materials & Books Enquiry Form"
            formId="books_study_material_enquiry_form"
            originatingPage="/books/"
            leadSubsource="books_study_materials"
            defaultPathwayId="dha"
            interestedServiceName="Physiotherapy Study Materials & Published Books"
            badgeText="Published Licensure Study Resources"
            heading="Enquire About Licensure Books & Study Material Bundles"
            subheading="Tell us which exam you are preparing for and we will suggest the right print books, revision manuals, and structured MCQ practice resources."
            submitLabel="Get Personalised Guidance"
          />
        </div>
        <CompactRegistrationBanner
          originatingPage="/books/"
          careerInterest="learning"
          heading="Pair Preparatory Books With Your Free PhysioSphere Student Account."
          subheading="Register free to access pathway planners, question banks, and study material guidance matched to your target international licensing examination."
        />
      </section>
    </PageShell>
  );
}
