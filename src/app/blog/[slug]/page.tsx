import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Calendar, CheckCircle2, Clock, ExternalLink, MessageCircle } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { CompactRegistrationBanner } from "@/components/universe/CompactRegistrationBanner";
import { BLOG_ARTICLES, getBlogArticleBySlug } from "@/data/blogArticles";
import { buildWhatsAppUrl } from "@/lib/contact";
import { buildPageMetadata, LAST_REGULATORY_REVIEW_DATE } from "@/lib/seo";
import { buildArticlePageGraph } from "@/lib/structuredData";

export function generateStaticParams() {
  return BLOG_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getBlogArticleBySlug(slug);
  if (!article) return {};

  return buildPageMetadata({
    title: article.seoTitle,
    description: article.description,
    path: `/blog/${article.slug}/`,
    ogType: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getBlogArticleBySlug(slug);
  if (!article) notFound();

  const path = `/blog/${article.slug}/`;
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Guides & Blog", path: "/blog/" },
    { name: article.title, path },
  ];

  const jsonLd = buildArticlePageGraph({
    title: article.title,
    description: article.description,
    path,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    breadcrumbs,
    faqs: article.faqs,
  });

  const moreArticles = BLOG_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <PageShell
      currentPath={path}
      breadcrumbs={breadcrumbs}
      pathwayLabel={article.relatedPathwayLabel}
      jsonLd={jsonLd}
    >
      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <header className="border-b border-white/10 pb-8">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="rounded-full border border-[#E2B765]/50 bg-[#E2B765]/15 px-3 py-1 font-semibold text-[#FFE5A0]">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{article.readingTime}</span>
            </span>
            <span className="text-slate-400">
              Reviewed: {LAST_REGULATORY_REVIEW_DATE}
            </span>
          </div>

          <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-[2.6rem]">
            {article.title}
          </h1>

          <p className="mt-4 text-sm text-slate-300">
            Reviewed by{" "}
            <Link href="/founder/" className="font-semibold text-[#FFE5A0] hover:underline">
              Dr. Khyati M. Shah
            </Link>{" "}
            (MSc Neurorehabilitation, Oxford Brookes University, UK • Founder, PhysioSphere)
          </p>
        </header>

        {/* AEO Direct Answer Box */}
        <div className="mt-8 rounded-3xl border border-sky-400/35 bg-[#081A36]/90 p-6">
          <p className="text-xs font-bold tracking-[0.18em] text-sky-300 uppercase">
            Quick Direct Answer
          </p>
          <p className="mt-2.5 text-base leading-relaxed text-white">
            {article.quickAnswer}
          </p>
        </div>

        {/* Article Body */}
        <div className="mt-10 space-y-8">
          {article.sections.map((section) => (
            <section key={section.heading} className="space-y-3.5">
              <h2 className="font-serif text-2xl font-bold text-white">
                {section.heading}
              </h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="text-sm leading-relaxed text-slate-200 sm:text-base">
                  {p}
                </p>
              ))}
              {section.bullets ? (
                <ul className="space-y-2.5 rounded-2xl border border-white/10 bg-[#07152B]/80 p-5 text-sm text-slate-200">
                  {section.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B765]"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{b}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        {/* Official Sources */}
        <div className="mt-10 rounded-3xl border border-white/12 bg-[#061226] p-6">
          <h2 className="font-serif text-xl font-bold text-white">
            Official Regulatory Sources Cited
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {article.officialSources.map((src) => (
              <li key={src.url}>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#FFE5A0] hover:underline"
                >
                  <span>{src.name}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* FAQs */}
        {article.faqs.length > 0 ? (
          <div className="mt-10 rounded-3xl border border-white/12 bg-[#07152B]/85 p-6">
            <h2 className="font-serif text-xl font-bold text-white">
              Quick Questions &amp; Answers
            </h2>
            <div className="mt-4 divide-y divide-white/10">
              {article.faqs.map((f) => (
                <div key={f.question} className="py-3.5 first:pt-0 last:pb-0">
                  <h3 className="text-base font-semibold text-[#FFE5A0]">{f.question}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Conversion CTA Box */}
        <div className="mt-10 rounded-3xl border border-[#E2B765]/45 bg-gradient-to-br from-[#0A1E3D] to-[#061226] p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-white">
            Need Personalized 1-on-1 Guidance for Your Profile?
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Explore our dedicated pathway page or book a profile evaluation with Dr. Khyati M.
            Shah&apos;s team.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/physiotherapy-career-evaluation/"
              className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Book Evaluation</span>
            </Link>
            <Link
              href={article.relatedPathwaySlug}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-400/45 bg-sky-500/15 px-5 py-3 text-sm font-semibold text-sky-100 hover:bg-sky-500/25"
            >
              <span>Open {article.relatedPathwayLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={buildWhatsAppUrl(
                `Hello PhysioSphere, I just read "${article.title}" on physiosphere.in and would like 1-on-1 career guidance.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp Mentor</span>
            </a>
          </div>
        </div>

        {/* Related Guides */}
        <CompactRegistrationBanner
          originatingPage={`/blog/${article.slug}/`}
          careerInterest={article.relatedPathwayId}
          heading="Begin Your International Physiotherapy Career Plan — Register for Free."
          subheading="Create your free PhysioSphere Student Account to turn these licensing insights into an actionable roadmap with mock tests, documentation checklists, and consultations."
        />
        <div className="mt-12 border-t border-white/10 pt-8">
          <h2 className="font-serif text-xl font-bold text-white">More Physiotherapy Guides</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {moreArticles.map((m) => (
              <Link
                key={m.slug}
                href={`/blog/${m.slug}/`}
                className="rounded-2xl border border-white/10 bg-[#07152B] p-4 hover:border-[#E2B765]/55"
              >
                <p className="text-[11px] font-semibold text-[#FFE5A0]">{m.category}</p>
                <p className="mt-1.5 font-serif text-base font-bold text-white">{m.title}</p>
              </Link>
            ))}
          </div>
        </div>
      </article>
    </PageShell>
  );
}
