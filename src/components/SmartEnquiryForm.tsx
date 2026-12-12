"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { PATHWAYS } from "@/data/pathways";
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatConsultationMessage,
} from "@/lib/contact";
import { LEAD_SOURCE_OPTIONS, type LeadSource, validateLeadInput } from "@/lib/leads";
import { captureAttribution, deriveLeadSource, trackEvent } from "@/lib/analytics";

interface SmartEnquiryFormProps {
  defaultPathwayId?: string;
  sourcePage?: string;
  formId?: string;
  heading?: string;
  subheading?: string;
}

const QUALIFICATIONS = [
  "BPT Student (Final Year / Intern)",
  "BPT Graduate",
  "MPT Student",
  "MPT Graduate",
  "Working Physiotherapist (2+ yrs exp)",
] as const;

const CONSULTATION_SLOTS = [
  "Morning (10:00 AM – 1:00 PM IST)",
  "Afternoon (2:00 PM – 5:00 PM IST)",
  "Evening (5:30 PM – 8:30 PM IST)",
  "Weekend / Flexible IST Slot",
] as const;

const EXPERIENCE_BANDS = [
  "Student / Intern",
  "0 – 1 year",
  "1 – 2 years",
  "2 – 5 years",
  "5+ years",
] as const;

export function SmartEnquiryForm({
  defaultPathwayId = "dha",
  sourcePage = "/",
  formId = "smart_enquiry_form",
  heading = "Book Your International Profile Evaluation",
  subheading = "Share your qualification and preferred country pathway. Get honest guidance on eligibility, exam vs. registration timelines, and preparation strategy.",
}: SmartEnquiryFormProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [cityState, setCityState] = useState("");
  const [qualification, setQualification] = useState<string>(QUALIFICATIONS[1]);
  const [pathwayId, setPathwayId] = useState(defaultPathwayId);
  const [consultationTime, setConsultationTime] = useState<string>(
    CONSULTATION_SLOTS[2]
  );
  const [leadSource, setLeadSource] = useState<LeadSource | "">("");
  const [showOptional, setShowOptional] = useState(false);
  const [experienceYears, setExperienceYears] = useState<string>(
    EXPERIENCE_BANDS[2]
  );
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [companyWebsite, setCompanyWebsite] = useState(""); // honeypot

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverFeedback, setServerFeedback] = useState<{
    type: "persisted" | "handoff" | "error";
    leadId?: string;
    text: string;
  } | null>(null);

  const mountedAtRef = useRef<number>(Date.now());
  const startedTrackedRef = useRef<boolean>(false);

  useEffect(() => {
    setPathwayId(defaultPathwayId);
  }, [defaultPathwayId]);

  const selectedPathway =
    PATHWAYS.find((p) => p.id === pathwayId) ?? PATHWAYS[0];

  const markFormStarted = () => {
    if (!startedTrackedRef.current) {
      startedTrackedRef.current = true;
      trackEvent("evaluation_start", {
        pathway: selectedPathway.code,
        label: sourcePage,
      });
    }
  };

  const formattedMessage = formatConsultationMessage({
    name: fullName,
    qualification: `${qualification}${showOptional ? ` (${experienceYears})` : ""}`,
    pathwayName: `${selectedPathway.code} (${selectedPathway.country})`,
    cityState,
    consultationTime,
    message,
  });

  const waHref = buildWhatsAppUrl(formattedMessage);
  const emailHref = buildMailtoUrl(
    `Profile Evaluation Request — ${selectedPathway.code} (${fullName || "Physiotherapist"})`,
    `${formattedMessage}\n\nPhone: ${phone}\nEmail: ${email}`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerFeedback(null);

    const payload = {
      fullName,
      phone,
      email,
      cityState,
      qualification,
      preferredPathway: `${selectedPathway.code} (${selectedPathway.country})`,
      consultationTime,
      experienceYears: showOptional ? experienceYears : "",
      message,
      consent,
      companyWebsite,
      elapsedMs: Date.now() - mountedAtRef.current,
    };

    const check = validateLeadInput(payload);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const attr = captureAttribution();
      const resolvedLeadSource = deriveLeadSource(attr, leadSource || undefined);
      const res = await fetch("/api/leads/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          leadSource: resolvedLeadSource,
          sourcePage,
          formId,
          landingPage: attr.landingPage,
          referrer: attr.referrer,
          utmSource: attr.utmSource,
          utmMedium: attr.utmMedium,
          utmCampaign: attr.utmCampaign,
          utmTerm: attr.utmTerm,
          utmContent: attr.utmContent,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        persisted?: boolean;
        leadId?: string;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!res.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        setServerFeedback({
          type: "error",
          text:
            data.message ||
            "Could not submit your enquiry right now. Please tap WhatsApp below to connect immediately.",
        });
        return;
      }

      if (data.persisted) {
        trackEvent("generate_lead", {
          pathway: selectedPathway.code,
          label: "api_persisted",
        });
        trackEvent("consultation_booked", {
          pathway: selectedPathway.code,
          label: consultationTime,
        });
        setServerFeedback({
          type: "persisted",
          leadId: data.leadId,
          text:
            data.message ||
            "Thank you! Your evaluation request has been saved cleanly.",
        });
      } else {
        trackEvent("generate_lead", {
          pathway: selectedPathway.code,
          label: "validated_handoff",
        });
        setServerFeedback({
          type: "handoff",
          leadId: data.leadId,
          text:
            data.message ||
            "Your profile details are validated! Tap 'Confirm on WhatsApp' or 'Send via Email' below to deliver your request directly to PhysioSphere.",
        });
      }
    } catch {
      setServerFeedback({
        type: "error",
        text: "Network error while sending enquiry. Your details were NOT lost—please tap 'Send via WhatsApp' below for instant counseling.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[#E2B765]/40 bg-[#07152B]/92 p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-8">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B765]/45 bg-[#E2B765]/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#FFE5A0] uppercase">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>1-on-1 Pan-India Online Evaluation</span>
        </span>
        <h2 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">
          {heading}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {subheading}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Honeypot field hidden from human users */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="companyWebsite">Leave this field blank</label>
          <input
            id="companyWebsite"
            name="companyWebsite"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={companyWebsite}
            onChange={(e) => setCompanyWebsite(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="lead-fullName"
              className="block text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
            >
              Full Name *
            </label>
            <input
              id="lead-fullName"
              type="text"
              required
              autoComplete="name"
              placeholder="Dr. Ananya Sharma"
              value={fullName}
              onFocus={markFormStarted}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#E2B765] focus:outline-none"
            />
            {errors.fullName ? (
              <p className="mt-1 text-xs text-rose-300">{errors.fullName}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="lead-phone"
              className="block text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
            >
              Mobile / WhatsApp Number *
            </label>
            <input
              id="lead-phone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="+91 98XXXXXXXX"
              value={phone}
              onFocus={markFormStarted}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#E2B765] focus:outline-none"
            />
            {errors.phone ? (
              <p className="mt-1 text-xs text-rose-300">{errors.phone}</p>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="lead-email"
              className="block text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
            >
              Email Address *
            </label>
            <input
              id="lead-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onFocus={markFormStarted}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#E2B765] focus:outline-none"
            />
            {errors.email ? (
              <p className="mt-1 text-xs text-rose-300">{errors.email}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="lead-cityState"
              className="block text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
            >
              Current City &amp; State *
            </label>
            <input
              id="lead-cityState"
              type="text"
              required
              placeholder="e.g., Mumbai, Maharashtra"
              value={cityState}
              onFocus={markFormStarted}
              onChange={(e) => setCityState(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#E2B765] focus:outline-none"
            />
            {errors.cityState ? (
              <p className="mt-1 text-xs text-rose-300">{errors.cityState}</p>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="lead-qualification"
              className="block text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
            >
              Qualification *
            </label>
            <select
              id="lead-qualification"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2.5 text-sm text-white focus:border-[#E2B765] focus:outline-none"
            >
              {QUALIFICATIONS.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="lead-pathway"
              className="block text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
            >
              Preferred Pathway *
            </label>
            <select
              id="lead-pathway"
              value={pathwayId}
              onChange={(e) => setPathwayId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2.5 text-sm text-white focus:border-[#E2B765] focus:outline-none"
            >
              {PATHWAYS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.country}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="lead-slot"
              className="block text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
            >
              Consultation Slot *
            </label>
            <select
              id="lead-slot"
              value={consultationTime}
              onChange={(e) => setConsultationTime(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2.5 text-sm text-white focus:border-[#E2B765] focus:outline-none"
            >
              {CONSULTATION_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Progressive optional details */}
        <div>
          <button
            type="button"
            onClick={() => setShowOptional((prev) => !prev)}
            className="text-xs font-medium text-sky-300 underline-offset-4 hover:underline"
          >
            {showOptional
              ? "− Hide optional clinical experience & question"
              : "+ Add clinical experience or specific exam question (optional)"}
          </button>

          {showOptional ? (
            <div className="mt-3 grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-[#040D1C]/80 p-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="lead-exp"
                  className="block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                >
                  Clinical Experience
                </label>
                <select
                  id="lead-exp"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2 text-sm text-white focus:border-[#E2B765] focus:outline-none"
                >
                  {EXPERIENCE_BANDS.map((band) => (
                    <option key={band} value={band}>
                      {band}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="lead-message"
                  className="block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                >
                  Your Question or Target Timeline
                </label>
                <input
                  id="lead-message"
                  type="text"
                  placeholder="e.g., Comparing DHA vs HCPC for 2027..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#E2B765] focus:outline-none"
                />
              </div>
            </div>
          ) : null}
        </div>

        {/* Explicit Lead Source Selector */}
        <div>
          <label
            htmlFor="lead-source"
            className="block text-xs font-semibold tracking-wider text-slate-300 uppercase"
          >
            How did you hear about PhysioSphere? (Optional)
          </label>
          <select
            id="lead-source"
            value={leadSource}
            onChange={(e) => setLeadSource(e.target.value as LeadSource | "")}
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2 text-sm text-white focus:border-[#E2B765] focus:outline-none"
          >
            <option value="">Auto-detect from visit source</option>
            {LEAD_SOURCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Consent checkbox */}
        <div className="flex items-start gap-2.5 pt-1">
          <input
            id="lead-consent"
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-white/30 bg-[#040E1E] text-[#E2B765] focus:ring-[#E2B765]"
          />
          <label htmlFor="lead-consent" className="text-xs leading-relaxed text-slate-300">
            I consent to PhysioSphere contacting me via WhatsApp, phone, or email
            regarding international physiotherapy licensing guidance. View our{" "}
            <Link href="/privacy-policy/" className="text-[#FFE5A0] underline">
              Privacy Policy
            </Link>
            .
          </label>
        </div>
        {errors.consent ? (
          <p className="text-xs text-rose-300">{errors.consent}</p>
        ) : null}

        {/* Server Feedback */}
        {serverFeedback ? (
          <div
            role="status"
            className={`rounded-2xl border p-4 text-sm ${
              serverFeedback.type === "error"
                ? "border-rose-400/40 bg-rose-950/50 text-rose-100"
                : serverFeedback.type === "persisted"
                ? "border-emerald-400/45 bg-emerald-950/50 text-emerald-100"
                : "border-[#E2B765]/50 bg-[#0B1E3B] text-slate-100"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {serverFeedback.type === "error" ? (
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
              )}
              <div className="space-y-3">
                <p className="leading-relaxed">{serverFeedback.text}</p>
                {serverFeedback.type !== "persisted" ? (
                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("whatsapp_click", {
                          pathway: selectedPathway.code,
                          label: "lead_form_confirm",
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#2AD369] to-[#1DA952] px-4 py-2 text-xs font-semibold text-white"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Confirm on WhatsApp</span>
                    </a>
                    <a
                      href={emailHref}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2B765]/60 bg-[#E2B765]/15 px-4 py-2 text-xs font-semibold text-[#FFE5A0]"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Send via Email</span>
                    </a>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="btn-gold inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Submitting Evaluation Request…</span>
              </>
            ) : (
              <span>Request Profile Evaluation</span>
            )}
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("whatsapp_click", {
                pathway: selectedPathway.code,
                label: "smart_form_direct_wa",
              })
            }
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Chat Directly on WhatsApp</span>
          </a>
        </div>
      </form>
    </div>
  );
}
