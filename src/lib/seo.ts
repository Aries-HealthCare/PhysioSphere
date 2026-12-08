import type { Metadata } from "next";

export const SITE_URL = "https://www.physiosphere.in";
export const SITE_NAME = "PhysioSphere";
export const DEFAULT_OG_IMAGE = "/images/og-physiosphere.png";
export const LAST_REGULATORY_REVIEW_DATE = "December 2026";
export const LAST_REGULATORY_REVIEW_ISO = "2026-12-05";
export const LAST_REGULATORY_REVIEW_DATETIME_ISO = `${LAST_REGULATORY_REVIEW_ISO}T00:00:00+05:30`;

/**
 * Normalizes any internal route path to canonical lowercase with leading & trailing slashes.
 */
export function canonicalPath(path: string): string {
  const cleaned = path.trim().replace(/^https?:\/\/[^/]+/i, "");
  if (!cleaned || cleaned === "/") return "/";
  const withLead = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  const withTrail = withLead.endsWith("/") ? withLead : `${withLead}/`;
  return withTrail.toLowerCase();
}

export function canonicalUrl(path: string): string {
  const normalized = canonicalPath(path);
  return normalized === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

export interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  ogType = "website",
  publishedTime,
  modifiedTime,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const url = canonicalUrl(path);

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: url,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {
          robots: {
            index: true,
            follow: true,
            googleBot: {
              index: true,
              follow: true,
              "max-image-preview": "large",
              "max-snippet": -1,
              "max-video-preview": -1,
            },
          },
        }),
    openGraph: {
      type: ogType,
      siteName: SITE_NAME,
      locale: "en_IN",
      url,
      title,
      description,
      ...(ogType === "article" && publishedTime
        ? { publishedTime, modifiedTime: modifiedTime ?? publishedTime }
        : {}),
      images: [
        {
          url: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
          width: 1200,
          height: 630,
          alt: `${title} — ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}${DEFAULT_OG_IMAGE}`],
    },
  };
}
