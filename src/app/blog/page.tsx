import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { CompactRegistrationBanner } from "@/components/universe/CompactRegistrationBanner";
import { BLOG_ARTICLES } from "@/data/blogArticles";
import { buildPageMetadata } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata = buildPageMetadata({
  title: "Physiotherapy Licensing Guides & International Career Blog",
  description:
    "Research-backed, officially cited guides for Indian physiotherapists covering DHA vs DOH vs MOH, CPTE Canada & PCE transition, HCPC UK, NPTE USA, APC Australia, CORU Ireland & Germany.",
  path: "/blog/",
});

export default function BlogIndexPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Guides & Blog", path: "/blog/" },
  ];

  const jsonLd = buildGenericPageGraph({
    pageType: "CollectionPage",
    name: "PhysioSphere Physiotherapy Licensing Guides & Blog",
    description:
      "Original, professionally reviewed articles and regulatory guides for Indian BPT and MPT physiotherapists pursuing international licensure.",
    path: "/blog/",
    breadcrumbs,
  });

  return (
    <PageShell currentPath="/blog/" breadcrumbs={breadcrumbs} jsonLd={jsonLd}>
      <section className="border-b border-[#E2B765]/30 bg-gradient-to-b from-[#040C1B] to-[#050D1A] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#FFE5A0] uppercase">
            Resource &amp; Editorial Centre • Officially Cited
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white sm:text-5xl">
            International Physiotherapy Licensing Guides &amp; Articles
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            In-depth, accurate regulatory breakdowns, exam strategies, and country comparisons
            written for Indian BPT students, MPT graduates, and practicing physiotherapists.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {BLOG_ARTICLES.map((article) => (
            <article
              key={article.slug}
              className="group flex flex-col rounded-3xl border border-white/12 bg-[#07152B]/90 p-6 transition-all hover:border-[#E2B765]/60"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="rounded-full border border-[#E2B765]/45 bg-[#E2B765]/12 px-3 py-1 font-semibold text-[#FFE5A0]">
                  {article.category}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{article.readingTime}</span>
                </span>
              </div>

              <h2 className="mt-4 font-serif text-2xl font-bold text-white group-hover:text-[#FFE5A0]">
                <Link href={`/blog/${article.slug}/`}>{article.title}</Link>
              </h2>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">
                {article.description}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                <span className="text-slate-400">Reviewed by Dr. Khyati M. Shah</span>
                <Link
                  href={`/blog/${article.slug}/`}
                  className="inline-flex items-center gap-1 font-semibold text-sky-300 group-hover:text-[#FFE5A0]"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Read Full Guide</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
        <CompactRegistrationBanner
          originatingPage="/blog/"
          careerInterest="career_guidance"
          heading="Turn Career Research Into Action With 100% Free Student Registration."
          subheading="Register free on PhysioSphere to unlock country roadmaps, clinical mock tests, study planners, and personalised career guidance."
        />
      </section>
    </PageShell>
  );
}
