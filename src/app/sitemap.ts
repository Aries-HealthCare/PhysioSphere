import type { MetadataRoute } from "next";
import { ALL_PATHWAY_DETAILS } from "@/data/pathwayDetails";
import { BLOG_ARTICLES } from "@/data/blogArticles";
import { canonicalUrl, LAST_REGULATORY_REVIEW_ISO } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticCoreRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "weekly", priority: 1.0 },
    { path: "/free-student-registration/", changeFrequency: "weekly", priority: 0.95 },
    { path: "/pathways/", changeFrequency: "weekly", priority: 0.95 },
    { path: "/physiotherapy-career-evaluation/", changeFrequency: "weekly", priority: 0.9 },
    { path: "/country-comparison/", changeFrequency: "weekly", priority: 0.9 },
    { path: "/mock-tests/", changeFrequency: "weekly", priority: 0.9 },
    { path: "/online-physiotherapy-exam-coaching-india/", changeFrequency: "weekly", priority: 0.9 },
    { path: "/international-physiotherapy-careers/", changeFrequency: "monthly", priority: 0.85 },
    { path: "/physiotherapy-licensing-abroad/", changeFrequency: "monthly", priority: 0.85 },
    { path: "/books/", changeFrequency: "monthly", priority: 0.85 },
    { path: "/founder/", changeFrequency: "monthly", priority: 0.8 },
    { path: "/about-us/", changeFrequency: "monthly", priority: 0.75 },
    { path: "/success-stories/", changeFrequency: "monthly", priority: 0.75 },
    { path: "/blog/", changeFrequency: "weekly", priority: 0.85 },
    { path: "/resources/", changeFrequency: "monthly", priority: 0.8 },
    { path: "/faq/", changeFrequency: "monthly", priority: 0.8 },
    { path: "/contact/", changeFrequency: "monthly", priority: 0.8 },
    { path: "/editorial-policy/", changeFrequency: "yearly", priority: 0.5 },
    { path: "/privacy-policy/", changeFrequency: "yearly", priority: 0.4 },
    { path: "/terms-and-conditions/", changeFrequency: "yearly", priority: 0.4 },
    { path: "/refund-policy/", changeFrequency: "yearly", priority: 0.4 },
  ];

  const coreEntries: MetadataRoute.Sitemap = staticCoreRoutes.map((r) => ({
    url: canonicalUrl(r.path),
    lastModified: LAST_REGULATORY_REVIEW_ISO,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  const pathwayEntries: MetadataRoute.Sitemap = ALL_PATHWAY_DETAILS.map((p) => ({
    url: canonicalUrl(p.slug),
    lastModified: LAST_REGULATORY_REVIEW_ISO,
    changeFrequency: "weekly",
    priority: 0.95,
  }));

  const blogEntries: MetadataRoute.Sitemap = BLOG_ARTICLES.map((article) => ({
    url: canonicalUrl(`/blog/${article.slug}/`),
    lastModified: article.updatedAt,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...coreEntries, ...pathwayEntries, ...blogEntries];
}
