import { CONTACT } from "@/lib/contact";
import { SITE_URL, canonicalUrl, DEFAULT_OG_IMAGE } from "@/lib/seo";
import { BOOKS } from "@/data/books";
import { FAQS } from "@/data/faqs";
import { REGISTRATION_UNIVERSE_FAQS } from "@/data/registrationUniverse";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface SchemaFaqItem {
  question: string;
  answer: string;
}

export function buildOrganizationEntities() {
  return [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: CONTACT.brandName,
      url: `${SITE_URL}/`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/physiosphere-logo.webp`,
        width: 922,
        height: 180,
      },
      foundingDate: "2012",
      areaServed: {
        "@type": "Country",
        name: "India",
      },
      description:
        "Independent international physiotherapy licensing exam coaching, mock test practice, and professional registration guidance across DHA, DOH (HAAD), MOH, NPTE, CPTE, APC, HCPC, CORU, and Germany for Indian physiotherapists.",
      email: CONTACT.email,
      sameAs: [CONTACT.instagramUrl],
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: "+91-9769940263",
          contactType: "customer support",
          areaServed: "IN",
          availableLanguage: ["English", "Hindi", "Gujarati"],
        },
      ],
      founder: {
        "@id": `${SITE_URL}/#founder`,
      },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#founder`,
      name: CONTACT.founderName,
      url: canonicalUrl("/founder/"),
      image: `${SITE_URL}/images/dr-khyati-shah.jpg`,
      jobTitle: "Founder, Physiotherapist, Educator & Global Licensure Mentor",
      description:
        "Physiotherapist, educator, author of 4 physiotherapy licensure books, and founder of PhysioSphere (Est. 2012). MSc in Neurorehabilitation from Oxford Brookes University, UK.",
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Oxford Brookes University, UK",
      },
      worksFor: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: CONTACT.brandName,
      inLanguage: "en-IN",
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
  ];
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  };
}

export function buildFaqSchema(faqs: SchemaFaqItem[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildBookSchemas() {
  return BOOKS.map((book) => ({
    "@type": "Book",
    name: book.title,
    description: `${book.subtitle}. ${book.highlights}`,
    image: `${SITE_URL}${book.coverImage}`,
    author: {
      "@id": `${SITE_URL}/#founder`,
    },
    publisher: {
      "@type": "Organization",
      name: book.publisher,
    },
    ...(book.isbn ? { isbn: book.isbn } : {}),
    ...(book.amazonUrl ? { sameAs: book.amazonUrl } : {}),
  }));
}

export function buildStructuredDataGraph(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...buildOrganizationEntities(),
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: "International Physiotherapy Career Guidance & Mock Tests | PhysioSphere",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en-IN",
      },
      {
        "@type": "Service",
        "@id": `${SITE_URL}/#registration-universe-service`,
        name: "PhysioSphere Free Student Account & International Career Ecosystem",
        serviceType: "Physiotherapy Career Guidance, Mock Examinations & Documentation Support",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: [
          { "@type": "Country", name: "India" },
          { "@type": "Country", name: "United Arab Emirates" },
          { "@type": "Country", name: "United Kingdom" },
          { "@type": "Country", name: "Canada" },
          { "@type": "Country", name: "United States" },
          { "@type": "Country", name: "Australia" },
          { "@type": "Country", name: "Ireland" },
        ],
        url: canonicalUrl("/free-student-registration/"),
      },
      ...buildBookSchemas(),
      buildFaqSchema([...FAQS, ...REGISTRATION_UNIVERSE_FAQS]),
    ],
  };
}

export function buildPathwayPageGraph(input: {
  name: string;
  description: string;
  path: string;
  serviceName: string;
  routeType: "Exam Coaching" | "Registration Assistance" | "End-to-End Guidance";
  breadcrumbs: BreadcrumbItem[];
  faqs: SchemaFaqItem[];
  dateModified: string;
}): Record<string, unknown> {
  const pageUrl = canonicalUrl(input.path);
  const graph: Record<string, unknown>[] = [
    ...buildOrganizationEntities(),
    {
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: input.name,
      description: input.description,
      dateModified: input.dateModified,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      inLanguage: "en-IN",
    },
    buildBreadcrumbSchema(input.breadcrumbs),
    {
      "@type": "Service",
      "@id": `${pageUrl}#service`,
      name: input.serviceName,
      serviceType: input.routeType,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: { "@type": "Country", name: "India" },
      description: input.description,
      url: pageUrl,
    },
  ];

  if (input.routeType === "Exam Coaching") {
    graph.push({
      "@type": "Course",
      name: input.serviceName,
      description: input.description,
      provider: { "@id": `${SITE_URL}/#organization` },
      educationalCredentialAwarded: "Exam Preparation & Mentorship",
      hasCourseInstance: {
        "@type": "CourseInstance",
        courseMode: "online",
        courseWorkload: "Personalized 1-to-1 & structured online coaching",
      },
    });
  }

  if (input.faqs.length > 0) {
    graph.push(buildFaqSchema(input.faqs));
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildArticlePageGraph(input: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  breadcrumbs: BreadcrumbItem[];
  faqs?: SchemaFaqItem[];
}): Record<string, unknown> {
  const pageUrl = canonicalUrl(input.path);
  const graph: Record<string, unknown>[] = [
    ...buildOrganizationEntities(),
    {
      "@type": "BlogPosting",
      "@id": `${pageUrl}#article`,
      mainEntityOfPage: pageUrl,
      headline: input.title,
      description: input.description,
      image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
      datePublished: input.datePublished,
      dateModified: input.dateModified,
      inLanguage: "en-IN",
      author: { "@id": `${SITE_URL}/#founder` },
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    buildBreadcrumbSchema(input.breadcrumbs),
  ];

  if (input.faqs && input.faqs.length > 0) {
    graph.push(buildFaqSchema(input.faqs));
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

type GenericPageBaseInput = {
  name: string;
  description: string;
  path: string;
  breadcrumbs: BreadcrumbItem[];
  faqs?: SchemaFaqItem[];
  includeBooks?: boolean;
  dateModified?: string;
};

type GenericPageGraphInput =
  | (GenericPageBaseInput & {
      pageType?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
      mainEntity?: Record<string, unknown>;
    })
  | (GenericPageBaseInput & {
      pageType: "ProfilePage";
      mainEntity: Record<string, unknown>;
    });

export function buildGenericPageGraph(
  input: GenericPageGraphInput
): Record<string, unknown> {
  const pageUrl = canonicalUrl(input.path);
  const graph: Record<string, unknown>[] = [
    ...buildOrganizationEntities(),
    {
      "@type": input.pageType ?? "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: input.name,
      description: input.description,
      ...(input.dateModified ? { dateModified: input.dateModified } : {}),
      ...(input.mainEntity ? { mainEntity: input.mainEntity } : {}),
      isPartOf: { "@id": `${SITE_URL}/#website` },
      inLanguage: "en-IN",
    },
    buildBreadcrumbSchema(input.breadcrumbs),
  ];

  if (input.includeBooks) {
    graph.push(...buildBookSchemas());
  }
  if (input.faqs && input.faqs.length > 0) {
    graph.push(buildFaqSchema(input.faqs));
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
