import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { RegistrationUniverseSection } from "@/components/universe/RegistrationUniverseSection";
import { REGISTRATION_UNIVERSE_FAQS } from "@/data/registrationUniverse";
import { buildPageMetadata } from "@/lib/seo";
import { buildGenericPageGraph } from "@/lib/structuredData";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Physiotherapy Student Registration",
  description:
    "Create your 100% free PhysioSphere student account. Explore international physiotherapy career guidance, country selection, personalised consultations, mock tests, subject assessments and online learning.",
  path: "/free-student-registration/",
  keywords: [
    "free physiotherapy student registration",
    "PhysioSphere free registration",
    "international physiotherapy career platform",
    "physiotherapy career guidance India",
    "physiotherapy mock tests online",
  ],
});

export default function FreeStudentRegistrationPage() {
  const structuredData = buildGenericPageGraph({
    name: "Free Physiotherapy Student Registration | PhysioSphere",
    description:
      "100% free student registration gateway to PhysioSphere international physiotherapy career guidance, country selection, consultations, mock tests and learning resources.",
    path: "/free-student-registration/",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Free Student Registration", path: "/free-student-registration/" },
    ],
    faqs: [...REGISTRATION_UNIVERSE_FAQS],
  });

  return (
    <PageShell
      currentPath="/free-student-registration/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Free Student Registration", path: "/free-student-registration/" },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="bg-[#061321] px-4 pt-8 text-center sm:px-6 lg:px-8">
        <h1 className="font-serif text-3xl font-bold text-[#F5F7FA] sm:text-4xl lg:text-5xl">
          Free Physiotherapy Student Registration
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[#B8C8D9] sm:text-base">
          Your gateway to international physiotherapy licensing roadmaps, diagnostic tools, paid mock examinations, consultations and learning resources.
        </p>
      </div>
      <RegistrationUniverseSection originatingPage="/free-student-registration/" />
    </PageShell>
  );
}
