import React from "react";
import Link from "next/link";
import { ChevronRight, Instagram, Mail, MessageCircle, Phone } from "lucide-react";
import { Header } from "@/components/Header";
import { BrandMark } from "@/components/BrandMark";
import { MobileStickyCta } from "@/components/MobileStickyCta";
import {
  CONTACT,
  buildDesignerWhatsAppUrl,
  buildPathwayWhatsAppUrl,
  buildWhatsAppUrl,
} from "@/lib/contact";
import { PATHWAYS } from "@/data/pathways";
import type { BreadcrumbItem } from "@/lib/structuredData";

interface PageShellProps {
  currentPath: string;
  breadcrumbs?: BreadcrumbItem[];
  pathwayLabel?: string;
  jsonLd?: Record<string, unknown>;
  children: React.ReactNode;
}

export function PageShell({
  currentPath,
  breadcrumbs,
  pathwayLabel,
  jsonLd,
  children,
}: PageShellProps) {
  const floatingWaHref = pathwayLabel
    ? buildPathwayWhatsAppUrl(pathwayLabel)
    : buildWhatsAppUrl(
        "Hello PhysioSphere, I am a physiotherapist from India interested in international licensing and exam coaching. Please guide me."
      );

  return (
    <div className="min-h-screen overflow-x-clip bg-[#050D1A] text-white">
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}

      <Header mode="subpage" currentPath={currentPath} />

      <main className="pt-20 sm:pt-24">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <div className="border-b border-white/10 bg-[#040B17]/90">
            <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
              <nav aria-label="Breadcrumb">
                <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                  {breadcrumbs.map((crumb, idx) => {
                    const isLast = idx === breadcrumbs.length - 1;
                    return (
                      <li key={crumb.path} className="inline-flex items-center gap-1.5">
                        {idx > 0 ? (
                          <ChevronRight className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                        ) : null}
                        {isLast ? (
                          <span aria-current="page" className="font-medium text-[#FFE5A0]">
                            {crumb.name}
                          </span>
                        ) : (
                          <Link
                            href={crumb.path}
                            className="transition-colors hover:text-white"
                          >
                            {crumb.name}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>
          </div>
        ) : null}

        {children}
      </main>

      {/* Luxury Sapphire Footer matching Homepage */}
      <footer className="relative overflow-hidden border-t border-[#E2B765]/35 bg-[#030914] pb-24 text-white md:pb-12">
        <img
          src="/images/backgrounds/10-footer-light-waves.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030914]/82 via-[#040C1B]/72 to-[#020711]/92"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            {/* Brand Column */}
            <div className="md:col-span-4">
              <Link href="/" aria-label="PhysioSphere Home">
                <BrandMark size="md" />
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
                Independent international physiotherapy licensure coaching, mock tests, and
                registration mentorship across India. Founded in 2012 by{" "}
                <Link href="/founder/" className="text-[#FFE5A0] hover:underline">
                  Dr. Khyati M. Shah
                </Link>{" "}
                (MSc Neurorehabilitation, Oxford Brookes University, UK).
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                PhysioSphere is an independent coaching and career guidance platform and is not
                affiliated with DHA, DOH, MOHAP, FSBPT, CAPR, APC, Ahpra, HCPC, CORU, or German
                recognition authorities.
              </p>
            </div>

            {/* Pathways Column */}
            <div className="md:col-span-3">
              <h2 className="text-xs font-bold tracking-[0.18em] text-[#FFE5A0] uppercase">
                Licensing Pathways
              </h2>
              <ul className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-slate-300 md:grid-cols-1">
                {PATHWAYS.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={p.slug}
                      className="transition-colors hover:text-[#FFE5A0]"
                    >
                      {p.shortLabel} — {p.country.split(",")[0]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tools & Resources Column */}
            <div className="md:col-span-2">
              <h2 className="text-xs font-bold tracking-[0.18em] text-[#FFE5A0] uppercase">
                Tools &amp; Guides
              </h2>
              <ul className="mt-3.5 space-y-2 text-sm text-slate-300">
                <li>
                  <Link href="/free-physiotherapy-career-evaluation/" className="hover:text-[#FFE5A0]">
                    Eligibility Checker
                  </Link>
                </li>
                <li>
                  <Link href="/country-comparison/" className="hover:text-[#FFE5A0]">
                    Country Comparison
                  </Link>
                </li>
                <li>
                  <Link href="/mock-tests/" className="hover:text-[#FFE5A0]">
                    Free Mock Tests
                  </Link>
                </li>
                <li>
                  <Link href="/books/" className="hover:text-[#FFE5A0]">
                    Published Books
                  </Link>
                </li>
                <li>
                  <Link href="/online-physiotherapy-exam-coaching-india/" className="hover:text-[#FFE5A0]">
                    Pan-India Coaching
                  </Link>
                </li>
                <li>
                  <Link href="/blog/" className="hover:text-[#FFE5A0]">
                    Guides &amp; Blog
                  </Link>
                </li>
                <li>
                  <Link href="/resources/" className="hover:text-[#FFE5A0]">
                    Checklists &amp; Resources
                  </Link>
                </li>
                <li>
                  <Link href="/faq/" className="hover:text-[#FFE5A0]">
                    Exam FAQs
                  </Link>
                </li>
              </ul>
            </div>

            {/* Trust & Contact Column */}
            <div className="md:col-span-3">
              <h2 className="text-xs font-bold tracking-[0.18em] text-[#FFE5A0] uppercase">
                Contact &amp; Trust
              </h2>
              <ul className="mt-3.5 space-y-2.5 text-sm text-slate-300">
                <li>
                  <a
                    href={CONTACT.phoneHref}
                    className="inline-flex items-center gap-2 hover:text-[#FFE5A0]"
                  >
                    <Phone className="h-4 w-4 text-[#E2B765]" aria-hidden="true" />
                    <span>{CONTACT.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT.emailHref}
                    className="inline-flex items-center gap-2 hover:text-[#FFE5A0]"
                  >
                    <Mail className="h-4 w-4 text-[#E2B765]" aria-hidden="true" />
                    <span>{CONTACT.email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[#FFE5A0]"
                  >
                    <Instagram className="h-4 w-4 text-[#E2B765]" aria-hidden="true" />
                    <span>{CONTACT.instagramHandle}</span>
                  </a>
                </li>
              </ul>

              <div className="mt-5 flex flex-wrap gap-x-3 gap-y-1.5 border-t border-white/10 pt-4 text-xs text-slate-400">
                <Link href="/about-us/" className="hover:text-white">About</Link>
                <Link href="/founder/" className="hover:text-white">Founder</Link>
                <Link href="/success-stories/" className="hover:text-white">Track Record</Link>
                <Link href="/editorial-policy/" className="hover:text-white">Editorial Policy</Link>
                <Link href="/privacy-policy/" className="hover:text-white">Privacy</Link>
                <Link href="/terms-and-conditions/" className="hover:text-white">Terms</Link>
                <Link href="/refund-policy/" className="hover:text-white">Refund Policy</Link>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
            <p>© 2012–2026 PhysioSphere. All rights reserved.</p>
            <p className="text-center sm:text-right">
              DHA • DOH (HAAD) • MOH • NPTE • CPTE • APC • HCPC • CORU • Germany
            </p>
          </div>

          <div className="mt-6 flex items-center justify-center gap-4 pt-1">
            <span
              aria-hidden="true"
              className="h-px w-14 bg-gradient-to-r from-transparent to-[#E2B765]/70 sm:w-28"
            />
            <p className="text-center font-serif text-xs tracking-wide text-slate-300 sm:text-sm">
              Design By{" "}
              <a
                href={buildDesignerWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gold-gradient font-semibold italic underline-offset-4 transition-opacity hover:opacity-85 hover:underline"
              >
                {CONTACT.designerName}
              </a>
            </p>
            <span
              aria-hidden="true"
              className="h-px w-14 bg-gradient-to-l from-transparent to-[#E2B765]/70 sm:w-28"
            />
          </div>
        </div>
      </footer>

      {/* Desktop Floating WhatsApp Pill (hidden on < md where MobileStickyCta sits cleanly) */}
      <a
        href={floatingWaHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with PhysioSphere"
        className="whatsapp-float-btn hidden md:inline-flex items-center gap-2 rounded-full border border-emerald-200/45 bg-gradient-to-b from-[#2AD369] to-[#1DA952] px-4 py-3 text-sm font-semibold text-white shadow-[0_14px_34px_-6px_rgba(37,211,102,0.75)] transition-all hover:scale-105 hover:brightness-105"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span>WhatsApp Us</span>
      </a>

      <MobileStickyCta pathwayLabel={pathwayLabel} />
    </div>
  );
}
