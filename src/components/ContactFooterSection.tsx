"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
  Sparkles,
} from "lucide-react";
import { PATHWAYS } from "@/data/pathways";
import {
  CONTACT,
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatConsultationMessage,
} from "@/lib/contact";
import { BrandMark } from "@/components/BrandMark";

const QUALIFICATIONS = [
  "BPT Graduate",
  "MPT Postgraduate",
  "Final Year BPT Student",
  "Practicing Physiotherapist",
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
  const [copied, setCopied] = useState(false);
  const [showFloatingWa, setShowFloatingWa] = useState(false);

  useEffect(() => {
    setPathwayId(defaultPathwayId);
  }, [defaultPathwayId]);

  useEffect(() => {
    const onScroll = () => {
      setShowFloatingWa(window.scrollY > 560);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <section
        id="contact"
        className="hero-atmosphere relative overflow-hidden border-t border-[#E5C16C]/20 py-18 text-white sm:py-22"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* Left Direct Multi-Channel Contact Column */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E5C16C]/35 bg-[#E5C16C]/10 px-3.5 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#F5DF9E] uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ready to Start Your Journey Abroad?</span>
              </div>

              <h2 className="mt-4 font-serif text-3xl font-bold text-white sm:text-4xl">
                Have a Question?{" "}
                <span className="text-gold-gradient italic">
                  Get in Touch With Us
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                Connect directly with Dr. Khyati M. Shah &amp; the PhysioSphere
                mentorship team via WhatsApp, phone, email, or Instagram to map
                out your fastest path to international licensure.
              </p>

              {/* 4 Verified Direct Contact Channel Cards */}
              <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
                <a
                  href={buildWhatsAppUrl(
                    "Hello Dr. Khyati, I would like 1-on-1 counseling for physiotherapy licensure abroad."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-obsidian group flex items-center gap-3.5 rounded-2xl p-4 transition-all hover:border-emerald-400/60"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#15803D]/25 text-emerald-300 ring-1 ring-emerald-400/35">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-400">
                      WhatsApp Counseling
                    </div>
                    <div className="truncate text-sm font-semibold text-white group-hover:text-emerald-300">
                      {CONTACT.phoneDisplay}
                    </div>
                  </div>
                </a>

                <a
                  href={CONTACT.phoneHref}
                  className="glass-obsidian group flex items-center gap-3.5 rounded-2xl p-4 transition-all hover:border-[#E5C16C]/60"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E5C16C]/15 text-[#F5DF9E] ring-1 ring-[#E5C16C]/35">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-400">
                      Mobile Phone
                    </div>
                    <div className="truncate text-sm font-semibold text-white group-hover:text-[#F5DF9E]">
                      {CONTACT.phoneDisplay}
                    </div>
                  </div>
                </a>

                <a
                  href={CONTACT.emailHref}
                  className="glass-obsidian group flex items-center gap-3.5 rounded-2xl p-4 transition-all hover:border-[#38BDF8]/60"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#38BDF8]/15 text-[#7DD3FC] ring-1 ring-[#38BDF8]/35">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-400">
                      Email Address
                    </div>
                    <div className="truncate text-sm font-semibold text-white group-hover:text-[#7DD3FC]">
                      {CONTACT.email}
                    </div>
                  </div>
                </a>

                <a
                  href={CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-obsidian group flex items-center gap-3.5 rounded-2xl p-4 transition-all hover:border-[#E5C16C]/60"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-500/15 text-pink-300 ring-1 ring-pink-400/35">
                    <Instagram className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-400">
                      Instagram
                    </div>
                    <div className="truncate text-sm font-semibold text-white group-hover:text-[#F5DF9E]">
                      {CONTACT.instagramHandle}
                    </div>
                  </div>
                </a>
              </div>
            </div>

            {/* Right Interactive Quick Counseling Brief Card */}
            <div className="glass-obsidian rounded-3xl p-6 sm:p-8 lg:col-span-7">
              <h3 className="font-serif text-2xl font-bold text-white">
                Book Your Free 1-on-1 Profile Evaluation
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Fill in your details below to send a structured brief directly
                to our WhatsApp or Email in one click.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="consult-name"
                    className="block text-xs font-semibold tracking-wider text-[#F5DF9E] uppercase"
                  >
                    Full Name
                  </label>
                  <input
                    id="consult-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Dr. / Your Full Name"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050D1A]/75 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="consult-qualification"
                    className="block text-xs font-semibold tracking-wider text-[#F5DF9E] uppercase"
                  >
                    Current Qualification
                  </label>
                  <select
                    id="consult-qualification"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050D1A]/90 px-4 py-3 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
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
                    className="block text-xs font-semibold tracking-wider text-[#F5DF9E] uppercase"
                  >
                    Target Country / Licensure Pathway
                  </label>
                  <select
                    id="consult-pathway"
                    value={pathwayId}
                    onChange={(e) => setPathwayId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050D1A]/90 px-4 py-3 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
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
                    className="block text-xs font-semibold tracking-wider text-[#F5DF9E] uppercase"
                  >
                    Your Question or Exam Timeline (Optional)
                  </label>
                  <textarea
                    id="consult-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="E.g., Looking for DHA Prometric coaching starting next month, or comparing HCPC vs. CORU..."
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050D1A]/75 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-emerald inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Send via WhatsApp</span>
                </a>

                <a
                  href={mailHref}
                  className="btn-gold inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Send via Email</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/18 bg-white/5 px-4 py-3.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" />
                      <span>Copied</span>
                    </>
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
        </div>
      </section>

      {/* Luxury Structured Footer */}
      <footer className="border-t border-[#E5C16C]/15 bg-[#030812] py-12 text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandMark size="md" />
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
                Global physiotherapy licensure coaching, mock tests, and
                registration mentorship founded in 2012 by Dr. Khyati M. Shah
                (MSc Neurorehabilitation, Oxford Brookes University, UK).
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold tracking-[0.14em] text-[#F5DF9E] uppercase">
                Quick Links
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a href="#pathways" className="hover:text-white">
                    Global Licensure Pathways
                  </a>
                </li>
                <li>
                  <a href="#mock-test" className="hover:text-white">
                    Sample Mock Test Lab
                  </a>
                </li>
                <li>
                  <a href="#founder" className="hover:text-white">
                    Dr. Khyati M. Shah
                  </a>
                </li>
                <li>
                  <a href="#books" className="hover:text-white">
                    Published Books
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white">
                    Exam FAQs
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-semibold tracking-[0.14em] text-[#F5DF9E] uppercase">
                Contact &amp; Social
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a href={CONTACT.phoneHref} className="hover:text-white">
                    Mobile / WhatsApp: {CONTACT.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={CONTACT.emailHref} className="hover:text-white">
                    Email: {CONTACT.email}
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white"
                  >
                    Instagram: {CONTACT.instagramHandle}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>© 2012–2026 PhysioSphere. All rights reserved.</p>
            <p>
              DHA • DOH (HAAD) • MOH • NPTE • PCE • APC • HCPC • CORU • Germany
            </p>
          </div>
        </div>
      </footer>

      {/* Non-Intrusive Floating WhatsApp Quick Action Pill */}
      {showFloatingWa && (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with PhysioSphere on WhatsApp"
          className="btn-emerald fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold shadow-2xl"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp Us</span>
        </a>
      )}
    </>
  );
}
