import { CONTACT } from "@/lib/contact";
import { BOOKS } from "@/data/books";
import { FAQS } from "@/data/faqs";

export function buildStructuredDataGraph(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": `${CONTACT.websiteUrl}/#organization`,
        name: CONTACT.brandName,
        url: CONTACT.websiteUrl,
        foundingDate: "2012",
        description:
          "Global physiotherapy licensure coaching, exam preparation, and registration assistance across DHA, DOH (HAAD), MOH, NPTE, CPTE, APC, HCPC, CORU, and Germany.",
        telephone: "+91-9769940263",
        email: CONTACT.email,
        sameAs: [CONTACT.instagramUrl],
        founder: {
          "@id": `${CONTACT.websiteUrl}/#founder`,
        },
      },
      {
        "@type": "Person",
        "@id": `${CONTACT.websiteUrl}/#founder`,
        name: CONTACT.founderName,
        jobTitle: "Founder, Physiotherapist & Global Licensure Mentor",
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: "Oxford Brookes University, UK",
        },
        worksFor: {
          "@id": `${CONTACT.websiteUrl}/#organization`,
        },
      },
      ...BOOKS.map((book) => ({
        "@type": "Book",
        name: book.title,
        author: {
          "@id": `${CONTACT.websiteUrl}/#founder`,
        },
        publisher: {
          "@type": "Organization",
          name: book.publisher,
        },
        ...(book.isbn ? { isbn: book.isbn } : {}),
        ...(book.amazonUrl ? { url: book.amazonUrl } : {}),
      })),
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };
}
