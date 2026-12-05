"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  ChevronRight,
  Copy,
  Globe2,
  GraduationCap,
  Instagram,
  Layers,
  Mail,
  MessageCircle,
  PencilLine,
  Phone,
  Plane,
  ShieldCheck,
  Target,
  User,
  Users,
} from "lucide-react";
import { PATHWAYS } from "@/data/pathways";
import {
  CONTACT,
  buildDesignerWhatsAppUrl,
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatConsultationMessage,
} from "@/lib/contact";
import { BrandMark } from "@/components/BrandMark";
import { MobileStickyCta } from "@/components/MobileStickyCta";
import { trackEvent } from "@/lib/analytics";

const QUALIFICATIONS = [
  "BPT Graduate",
  "MPT Graduate",
  "Final Year Student",
  "Practicing Physiotherapist",
  "Other",
] as const;

const MENTORSHIP_PILLARS = [
  { icon: ShieldCheck, label: "Personalized Guidance" },
  { icon: Layers, label: "Country & Pathway Selection" },
  { icon: Target, label: "Exam Strategy" },
  { icon: Users, label: "1-on-1 Mentorship" },
  { icon: BookOpen, label: "Book Recommendations" },
  { icon: Plane, label: "Global Career Support" },
] as const;

interface ContactFooterSectionProps {
  defaultPathwayId?: string;
}

export function ContactFooterSection({
  defaultPathwayId = "dha",
}: ContactFooterSectionProps) {
  const [name, setName] = useState("");
  const [pathwayId, setPathwayId] = useState(defaultPathwayId);
  const [qualification, setQualification] = useState<string>(QUALIFICATIONS[0]);
  const [message, setMessage] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [showFloatingWa, setShowFloatingWa] = useState(true);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setPathwayId(defaultPathwayId);
  }, [defaultPathwayId]);

  useEffect(() => {
    setShowFloatingWa(true);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const selectedPathway =
    PATHWAYS.find((p) => p.id === pathwayId) ?? PATHWAYS[0];
  const pathwayLabel = `${selectedPathway.code} (${selectedPathway.country})`;

  const formattedMessage = formatConsultationMessage({
    name,
    pathwayName: pathwayLabel,
    qualification,
    message,
  });

  const waHref = buildWhatsAppUrl(formattedMessage);
  const mailHref = buildMailtoUrl(
    `PhysioSphere 1-on-1 Counseling — ${selectedPathway.code}`,
    formattedMessage
  );
  const floatingWaHref = buildWhatsAppUrl(
    `Hello Dr. Khyati & PhysioSphere Team, I would like 1-on-1 counseling for ${pathwayLabel} physiotherapy licensure.`
  );

  const handleActionClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!name.trim()) {
      e.preventDefault();
      setNameError("Please enter your full name so we can personalize your brief.");
      document.getElementById("consult-name")?.focus();
      return;
    }
    setNameError(null);
  };

  const handleCopy = async () => {
    if (!name.trim()) {
      setNameError("Please enter your full name before copying your brief.");
      document.getElementById("consult-name")?.focus();
      return;
    }
    setNameError(null);
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyStatus("idle"), 2800);
  };

  return (
    <>
      <section
        id="contact"
        className="relative overflow-hidden border-t border-[#E2B765]/35 bg-[#030812] pb-16 pt-20 text-white sm:pb-20 sm:pt-24"
      >
        {/* Supplied 1672x941 Luxury Concierge Study Background (Sapphire Globe, Warm Lamp, Stacked Books & World Map) */}
        <img
          src="/images/backgrounds/09-contact-concierge.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-left-bottom"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(108deg,rgba(3,10,24,0.74)_0%,rgba(3,10,24,0.48)_42%,rgba(3,10,24,0.78)_100%)]"
        />
        <div
          aria-hidden="true"
          className="light-sweep-beam pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-[#FFE5A0]/[0.055] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFE5A0]/80 to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* Left Column: Heading, Decorative Globe+Books, and 4 Illuminated Contact Cards */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E2B765]/50 bg-[#0A1E3A]/85 px-4 py-1 text-[11px] font-semibold tracking-[0.15em] text-[#FFE5A0] uppercase">
                <Mail className="h-3.5 w-3.5 text-[#E2B765]" aria-hidden="true" />
                <span>Ready to Start Your Journey Abroad?</span>
              </div>

              <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-[2.65rem]">
                Have a Question?
                <br />
                <span className="text-gold-gradient italic">
                  Get in Touch With Us
                </span>
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-base">
                Connect directly with Dr. Khyati M. Shah &amp; the PhysioSphere
                mentorship team via WhatsApp, phone, email, or Instagram to map
                out your fastest path to international licensure.
              </p>

              {/* Open Left Showcase Column letting the Supplied Sapphire Globe & Books shine beside the 4 Contact Cards */}
              <div className="mt-7 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                <div className="hidden sm:col-span-5 sm:block" aria-hidden="true" />

                <div className="space-y-3 sm:col-span-7">
                  <a
                    href={buildWhatsAppUrl(
                      "Hello Dr. Khyati, I would like 1-on-1 counseling for physiotherapy licensure abroad."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-sapphire-card group flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 transition-all hover:border-emerald-400/70"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#15803D]/25 text-emerald-300 ring-1 ring-emerald-400/40">
                        <MessageCircle className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-medium text-slate-400">
                          WhatsApp Counseling
                        </span>
                        <span className="block truncate text-sm font-semibold text-white group-hover:text-emerald-300">
                          {CONTACT.phoneDisplay}
                        </span>
                      </span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#E2B765] transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href={CONTACT.phoneHref}
                    className="glass-sapphire-card group flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 transition-all hover:border-[#FFE5A0]/70"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E2B765]/18 text-[#FFE5A0] ring-1 ring-[#E2B765]/40">
                        <Phone className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-medium text-slate-400">
                          Mobile Phone
                        </span>
                        <span className="block truncate text-sm font-semibold text-white group-hover:text-[#FFE5A0]">
                          {CONTACT.phoneDisplay}
                        </span>
                      </span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#E2B765] transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href={CONTACT.emailHref}
                    className="glass-sapphire-card group flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 transition-all hover:border-[#38BDF8]/70"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#38BDF8]/18 text-[#7DD3FC] ring-1 ring-[#38BDF8]/40">
                        <Mail className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-medium text-slate-400">
                          Email Address
                        </span>
                        <span className="block truncate text-sm font-semibold text-white group-hover:text-[#7DD3FC]">
                          {CONTACT.email}
                        </span>
                      </span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#E2B765] transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href={CONTACT.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-sapphire-card group flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 transition-all hover:border-[#FFE5A0]/70"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-500/20 text-pink-300 ring-1 ring-pink-400/40">
                        <Instagram className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-medium text-slate-400">
                          Instagram
                        </span>
                        <span className="block truncate text-sm font-semibold text-white group-hover:text-[#FFE5A0]">
                          {CONTACT.instagramHandle}
                        </span>
                      </span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#E2B765] transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Illuminated Gold-Bordered Consultation Brief Form */}
            <div className="glass-obsidian rounded-3xl border-[#E2B765]/55 p-6 shadow-[0_24px_65px_-22px_rgba(0,0,0,0.85),0_0_32px_-12px_rgba(226,183,101,0.28)] sm:p-8 lg:col-span-6">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2B765]/50 bg-[#E2B765]/15 text-[#FFE5A0]">
                  <Calendar className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-serif text-2xl font-bold text-white">
                    Book Your{" "}
                    <span className="text-gold-gradient">Free 1-on-1</span>{" "}
                    Profile Evaluation
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    Fill in your details below to open a pre-filled brief in
                    WhatsApp or Email, or copy it directly.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="consult-name"
                    className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
                  >
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Full Name <span className="text-rose-400">*</span>
                    </span>
                  </label>
                  <input
                    id="consult-name"
                    type="text"
                    required
                    aria-invalid={Boolean(nameError)}
                    aria-describedby={nameError ? "consult-name-error" : undefined}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (nameError && e.target.value.trim()) setNameError(null);
                    }}
                    placeholder="Dr. / Your Full Name"
                    className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#050D1A]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                  />
                  {nameError && (
                    <p
                      id="consult-name-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-rose-300"
                    >
                      {nameError}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="consult-qualification"
                    className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
                  >
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Current Qualification{" "}
                      <span className="text-rose-400">*</span>
                    </span>
                  </label>
                  <select
                    id="consult-qualification"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#050D1A]/95 px-4 py-3 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                  >
                    {QUALIFICATIONS.map((q) => (
                      <option key={q} value={q} className="bg-[#050D1A]">
                        {q}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="consult-pathway"
                    className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
                  >
                    <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Target Country / Licensure Pathway{" "}
                      <span className="text-rose-400">*</span>
                    </span>
                  </label>
                  <select
                    id="consult-pathway"
                    value={pathwayId}
                    onChange={(e) => setPathwayId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#050D1A]/95 px-4 py-3 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                  >
                    {PATHWAYS.map((p) => (
                      <option key={p.id} value={p.id} className="bg-[#050D1A]">
                        {p.code} — {p.authority} ({p.country})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="consult-message"
                    className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
                  >
                    <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Your Question or Exam Timeline (Optional)</span>
                  </label>
                  <textarea
                    id="consult-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="E.g., Looking for DHA Prometric coaching starting next month, or comparing HCPC vs. CORU..."
                    className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#050D1A]/80 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleActionClick}
                  className="btn-emerald inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3.5 text-sm font-semibold"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Send via WhatsApp</span>
                </a>

                <a
                  href={mailHref}
                  onClick={handleActionClick}
                  className="btn-gold inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3.5 text-sm font-bold"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Send via Email</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#E2B765]/40 bg-white/5 px-4 py-3.5 text-xs font-semibold text-slate-200 transition-colors hover:border-[#FFE5A0] hover:bg-white/10"
                >
                  {copyStatus === "copied" ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" />
                      <span>Brief Copied</span>
                    </>
                  ) : copyStatus === "failed" ? (
                    <span>Copy Unavailable</span>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Brief</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 6-Pillar Frosted Glass Mentorship Summary Bar */}
          <div className="glass-obsidian mt-12 grid grid-cols-2 gap-4 rounded-2xl border-[#E2B765]/40 px-5 py-4 sm:grid-cols-3 lg:grid-cols-6">
            {MENTORSHIP_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.label} className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2B765]/35 bg-[#E2B765]/12 text-[#FFE5A0]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-medium leading-tight text-slate-200">
                    {pillar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Luxury Dark Sapphire Footer with Supplied 1672x941 Gold/Cyan Light Waves Backdrop */}
      <footer className="relative overflow-hidden border-t border-[#E2B765]/35 bg-[#030812] pb-24 pt-14 text-slate-300 md:pb-12">
        <img
          src="/images/backgrounds/10-footer-light-waves.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-bottom opacity-85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030812]/88 via-[#030A18]/65 to-[#030812]/58"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFE5A0]/80 to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-4">
              <BrandMark size="lg" />
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
                Global physiotherapy licensure coaching, mock tests, and
                registration mentorship founded in 2012 by Dr. Khyati M. Shah
                (MSc Neurorehabilitation, Oxford Brookes University, UK).
              </p>
              <p className="mt-2.5 text-xs text-slate-500">
                Independent coaching platform — not affiliated with any licensing regulator.
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-bold tracking-[0.16em] text-[#FFE5A0] uppercase">
                Country Pathway Guides
              </h3>
              <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs sm:text-sm md:grid-cols-1">
                {PATHWAYS.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={p.slug}
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                    >
                      <ChevronRight
                        className="h-3.5 w-3.5 text-[#E2B765]"
                        aria-hidden="true"
                      />
                      <span>{p.shortLabel} — {p.country.split(",")[0]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-xs font-bold tracking-[0.16em] text-[#FFE5A0] uppercase">
                Tools &amp; Resources
              </h3>
              <ul className="mt-3 space-y-1.5 text-xs sm:text-sm">
                {[
                  { href: "/pathways/", label: "All 9 Pathways" },
                  { href: "/free-physiotherapy-career-evaluation/", label: "Eligibility Checker" },
                  { href: "/country-comparison/", label: "Country Compare" },
                  { href: "/mock-tests/", label: "Free Mock Tests" },
                  { href: "/books/", label: "Published Books" },
                  { href: "/blog/", label: "Guides & Blog" },
                  { href: "/resources/", label: "Checklists" },
                  { href: "/online-physiotherapy-exam-coaching-india/", label: "Pan-India Coaching" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                    >
                      <ChevronRight
                        className="h-3.5 w-3.5 text-[#E2B765]"
                        aria-hidden="true"
                      />
                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-bold tracking-[0.16em] text-[#FFE5A0] uppercase">
                Contact &amp; Social
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm">
                <li>
                  <a
                    href={CONTACT.phoneHref}
                    onClick={() => trackEvent("phone_click", { label: "footer" })}
                    className="inline-flex items-center gap-2 transition-colors hover:text-white"
                  >
                    <Phone className="h-4 w-4 text-[#E2B765]" aria-hidden="true" />
                    <span>Mobile / WhatsApp: {CONTACT.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT.emailHref}
                    className="inline-flex items-center gap-2 transition-colors hover:text-white"
                  >
                    <Mail className="h-4 w-4 text-[#E2B765]" aria-hidden="true" />
                    <span>Email: {CONTACT.email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-white"
                  >
                    <Instagram
                      className="h-4 w-4 text-[#E2B765]"
                      aria-hidden="true"
                    />
                    <span>Instagram: {CONTACT.instagramHandle}</span>
                  </a>
                </li>
              </ul>

              <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 border-t border-white/10 pt-3 text-xs text-slate-400">
                <Link href="/about-us/" className="hover:text-white">About</Link>
                <Link href="/founder/" className="hover:text-white">Founder</Link>
                <Link href="/faq/" className="hover:text-white">FAQ</Link>
                <Link href="/contact/" className="hover:text-white">Contact</Link>
                <Link href="/editorial-policy/" className="hover:text-white">Editorial Policy</Link>
                <Link href="/privacy-policy/" className="hover:text-white">Privacy</Link>
                <Link href="/terms-and-conditions/" className="hover:text-white">Terms</Link>
                <Link href="/refund-policy/" className="hover:text-white">Refunds</Link>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
            <p>© 2012–2026 PhysioSphere. All rights reserved.</p>
            <p className="text-center text-slate-400 sm:text-right">
              DHA • DOH (HAAD) • MOH • NPTE • CPTE • APC • HCPC • CORU • Germany
            </p>
          </div>

          {/* Mandatory Centered Metallic-Gold Design Credit */}
          <div className="mt-7 flex items-center justify-center gap-4 pt-2">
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
                aria-label="Contact Aries HealthCare International Pvt Ltd on WhatsApp"
                className="text-gold-shine font-semibold italic underline-offset-4 transition-opacity hover:opacity-90 hover:underline"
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

      {/* Fixed Floating Emerald WhatsApp Pill (Desktop; Mobile uses MobileStickyCta cleanly without overlap) */}
      {showFloatingWa && (
        <a
          href={floatingWaHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with PhysioSphere on WhatsApp"
          onClick={() =>
            trackEvent("whatsapp_click", {
              pathway: selectedPathway.code,
              label: "floating_pill",
            })
          }
          className="whatsapp-float-btn whatsapp-float-pulse hidden md:inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold"
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>WhatsApp Us</span>
        </a>
      )}

      <MobileStickyCta pathwayLabel={`${selectedPathway.code} (${selectedPathway.country})`} />
    </>
  );
}
