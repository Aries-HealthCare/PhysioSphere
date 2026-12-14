import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { StudentRegistrationForm } from "@/components/auth/StudentRegistrationForm";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Physiotherapy Student Registration | PhysioSphere",
  description:
    "Create your free PhysioSphere student account and explore international career guidance, consultations, mock tests, credential assistance and physiotherapy education.",
  path: "/register/",
  noIndex: true,
});

export default function RegisterPage() {
  return (
    <PageShell
      currentPath="/register/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Registration", path: "/register/" },
      ]}
    >
      <section className="stage-sapphire-dark px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold tracking-[0.22em] text-[#D4AF37] uppercase">
            International Student Enrollment
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#FAFAFC] sm:text-4xl">
            Create Your <span className="text-gold-gradient">PhysioSphere</span> Student Account
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300">
            Complete your personal details and international destination preference to receive your unique PhysioSphere Student ID.
          </p>
        </div>

        <div className="mt-10">
          <StudentRegistrationForm />
        </div>
      </section>
    </PageShell>
  );
}
