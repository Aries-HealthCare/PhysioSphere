"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Globe2,
  GraduationCap,
  Loader2,
  Mail,
  MessageCircle,
  PencilLine,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import { CALLING_CODES } from "@/lib/callingCodes";
import {
  FALLBACK_PATHWAY_OPTIONS,
  LEAD_SOURCE_OPTIONS,
  STANDARD_QUALIFICATIONS,
  saveLeadRegistrationPrefill,
  validateLeadInput,
  type LeadSource,
  type PathwayOption,
} from "@/lib/leads";
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatConsultationMessage,
} from "@/lib/contact";
import { captureAttribution, deriveLeadSource, trackEvent } from "@/lib/analytics";

export interface LeadCaptureFormProps {
  formType?: string;
  formName?: string;
  formId?: string;
  originatingPage?: string;
  leadSubsource?: string;
  badgeText?: string;
  heading?: string;
  subheading?: string;
  submitLabel?: string;
  defaultPathwayId?: string;
  defaultCountry?: string;
  defaultExamination?: string;
  defaultQualification?: string;
  interestedServiceId?: string;
  interestedServiceName?: string;
  interestedPackageId?: string;
  interestedPackageName?: string;
  requireQualification?: boolean;
  requireTargetCountry?: boolean;
  showCityState?: boolean;
  requireCityState?: boolean;
  showExperienceBand?: boolean;
  showConsultationSlot?: boolean;
  showHowDidYouHear?: boolean;
  enableWhatsAppContinuation?: boolean;
  enableEmailContinuation?: boolean;
  enableCopyBrief?: boolean;
  compact?: boolean;
  id?: string;
}

interface FormOptionsApiResponse {
  success?: boolean;
  data?: {
    qualifications?: string[];
    pathways?: PathwayOption[];
    privacyPolicyVersion?: string;
  };
}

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

function makeIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `enq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const PATHWAY_ALIAS_MAP: Record<string, string> = {
  cpte: "capr",
  pce: "capr",
  ca: "capr",
  npte: "fsbpt",
  "npte-pt": "fsbpt",
  us: "fsbpt",
  usa: "fsbpt",
  moh: "mohap",
  haad: "doh",
  anerkennung: "germany",
  de: "germany",
  uk: "hcpc",
  au: "apc",
  ie: "coru",
};

const GERMANY_FALLBACK_OPTION: PathwayOption = {
  id: "germany",
  code: "GERMANY",
  label: "Germany — Anerkennung (Recognition)",
  countryCode: "DE",
  countryName: "Germany",
  authorityCode: "GERMANY",
  examName: "Anerkennung",
};

function mergeLivePathways(live: PathwayOption[]): PathwayOption[] {
  const existingCountries = new Set(live.map((p) => (p.countryCode || "").toUpperCase()));
  const candidates = FALLBACK_PATHWAY_OPTIONS.some(
    (fb) => (fb.countryCode || "").toUpperCase() === "DE" || fb.id.toLowerCase() === "germany"
  )
    ? FALLBACK_PATHWAY_OPTIONS
    : [...FALLBACK_PATHWAY_OPTIONS, GERMANY_FALLBACK_OPTION];
  const extraFallback = candidates.filter(
    (fb) =>
      fb.id !== "undecided" &&
      fb.id !== "other" &&
      !existingCountries.has((fb.countryCode || "").toUpperCase()) &&
      !live.some((l) => l.id.toLowerCase() === fb.id.toLowerCase())
  );
  if (extraFallback.length === 0) return live;
  const tailIdx = live.findIndex(
    (p) => p.id.toLowerCase() === "undecided" || p.id.toLowerCase() === "other"
  );
  if (tailIdx === -1) return [...live, ...extraFallback];
  return [...live.slice(0, tailIdx), ...extraFallback, ...live.slice(tailIdx)];
}

function resolvePathwayId(
  options: PathwayOption[],
  candidateId?: string,
  countryHint?: string,
  examHint?: string
): string {
  if (!options.length) return candidateId || "dha";
  const raw = (candidateId || "").trim().toLowerCase();
  const alias = PATHWAY_ALIAS_MAP[raw];
  const byKey = (needle?: string) => {
    if (!needle) return undefined;
    const n = needle.trim().toLowerCase();
    return options.find(
      (p) =>
        p.id.toLowerCase() === n ||
        p.code.toLowerCase() === n ||
        (p.authorityCode || "").toLowerCase() === n
    );
  };

  const direct = byKey(raw) || byKey(alias) || byKey(examHint);
  if (direct) return direct.id;

  if (raw || examHint) {
    const token = (examHint || raw).trim().toLowerCase();
    const byExam = options.find(
      (p) =>
        (p.examName || "").toLowerCase().includes(token) ||
        p.label.toLowerCase().includes(token)
    );
    if (byExam) return byExam.id;
  }

  if (countryHint) {
    const ch = countryHint.trim().toLowerCase();
    const matches = options.filter(
      (p) =>
        (p.countryName || "").toLowerCase() === ch ||
        (p.countryCode || "").toLowerCase() === ch
    );
    if (matches.length === 1) return matches[0].id;
  }

  return raw ? candidateId! : options[0].id;
}

function mapPathwayToStudentRegistration(pw: PathwayOption): {
  destinationDecision: "decided" | "not_decided";
  targetCountryCode: string | null;
  targetAuthorityCode: string | null;
} {
  if (
    pw.id === "undecided" ||
    pw.id === "other" ||
    pw.countryCode === "GLOBAL" ||
    pw.countryCode === "OTHER" ||
    pw.countryCode === "DE"
  ) {
    return {
      destinationDecision: "not_decided",
      targetCountryCode: null,
      targetAuthorityCode: null,
    };
  }
  if (pw.countryCode === "AE") {
    return {
      destinationDecision: "decided",
      targetCountryCode: "AE",
      targetAuthorityCode: pw.authorityCode || "DHA",
    };
  }
  return {
    destinationDecision: "decided",
    targetCountryCode: pw.countryCode,
    targetAuthorityCode: pw.authorityCode || null,
  };
}

export function LeadCaptureForm({
  formType = "general_enquiry",
  formName = "PhysioSphere Career Enquiry Form",
  formId = "lead_capture_form",
  originatingPage = "/",
  leadSubsource = "",
  badgeText = "Official PhysioSphere Global Career Desk",
  heading = "Get Personalised International Career Guidance",
  subheading = "Share your qualification and preferred licensing country. Your enquiry is saved directly with our counselling team for structured follow-up.",
  submitLabel = "Submit My Enquiry",
  defaultPathwayId = "dha",
  defaultCountry,
  defaultExamination,
  defaultQualification = STANDARD_QUALIFICATIONS[2],
  interestedServiceId,
  interestedServiceName,
  interestedPackageId,
  interestedPackageName,
  requireQualification = true,
  requireTargetCountry = true,
  showCityState = false,
  requireCityState = false,
  showExperienceBand = false,
  showConsultationSlot = false,
  showHowDidYouHear = true,
  enableWhatsAppContinuation = true,
  enableEmailContinuation = true,
  enableCopyBrief = true,
  compact = false,
  id,
}: LeadCaptureFormProps) {
  const uid = React.useId();

  const [qualifications, setQualifications] = useState<string[]>([...STANDARD_QUALIFICATIONS]);
  const [pathways, setPathways] = useState<PathwayOption[]>([...FALLBACK_PATHWAY_OPTIONS]);
  const [privacyPolicyVersion, setPrivacyPolicyVersion] = useState("2026-04-v1");

  const [fullName, setFullName] = useState("");
  const [callingCode, setCallingCode] = useState("+91");
  const [codePickerOpen, setCodePickerOpen] = useState(false);
  const [codeSearch, setCodeSearch] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [qualification, setQualification] = useState<string>(defaultQualification);
  const [qualificationOther, setQualificationOther] = useState("");
  const [pathwayId, setPathwayId] = useState<string>(defaultPathwayId);
  const [message, setMessage] = useState("");

  const [showOptionalDetails, setShowOptionalDetails] = useState(
    Boolean(showCityState || requireCityState || showExperienceBand || showConsultationSlot)
  );
  const [cityState, setCityState] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [experienceYears, setExperienceYears] = useState<string>(EXPERIENCE_BANDS[1]);
  const [consultationTime, setConsultationTime] = useState<string>(CONSULTATION_SLOTS[2]);
  const [howDidYouHear, setHowDidYouHear] = useState("");
  const [leadSourceOverride, setLeadSourceOverride] = useState<LeadSource | "">("");

  const [contactConsent, setContactConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [companyWebsite, setCompanyWebsite] = useState(""); // honeypot

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [confirmedState, setConfirmedState] = useState<{
    leadId: string;
    enquiryRef: string;
    isRepeatEnquiry: boolean;
    acknowledgementEmailStatus?: string;
    savedName: string;
    savedEmail: string;
    savedPhone: string;
    savedPathway: PathwayOption;
    savedQualification: string;
    savedMessage: string;
  } | null>(null);

  const mountedAtRef = useRef<number>(Date.now());
  const startedTrackedRef = useRef<boolean>(false);
  const idempotencyKeyRef = useRef<string>(makeIdempotencyKey());
  const codeDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPathwayId(resolvePathwayId(pathways, defaultPathwayId, defaultCountry, defaultExamination));
  }, [defaultPathwayId, defaultCountry, defaultExamination, pathways]);

  useEffect(() => {
    let active = true;
    const baseUrl = (
      process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "http://localhost:4000/api/v1"
    ).replace(/\/$/, "");
    fetch(`${baseUrl}/public/form-options`, { method: "GET" })
      .then(async (res) => {
        if (!res.ok) return;
        const json = (await res.json()) as FormOptionsApiResponse;
        if (!active || !json?.success || !json.data) return;
        if (Array.isArray(json.data.qualifications) && json.data.qualifications.length > 0) {
          setQualifications(json.data.qualifications);
        }
        if (Array.isArray(json.data.pathways) && json.data.pathways.length > 0) {
          const merged = mergeLivePathways(json.data.pathways);
          setPathways(merged);
          setPathwayId((prev) =>
            resolvePathwayId(
              merged,
              prev || defaultPathwayId,
              defaultCountry,
              defaultExamination
            )
          );
        }
        if (json.data.privacyPolicyVersion) {
          setPrivacyPolicyVersion(json.data.privacyPolicyVersion);
        }
      })
      .catch(() => {
        // Fallback arrays already populated
      });
    return () => {
      active = false;
    };
  }, [defaultPathwayId, defaultCountry, defaultExamination]);

  useEffect(() => {
    const handler = (ev: Event) => {
      const custom = ev as CustomEvent<{ pathwayId?: string }>;
      const requested = custom.detail?.pathwayId;
      if (requested) {
        const resolved = resolvePathwayId(pathways, requested);
        if (pathways.some((p) => p.id.toLowerCase() === resolved.toLowerCase())) {
          setPathwayId(resolved);
        }
      }
    };
    window.addEventListener("physiosphere:select-pathway", handler);
    return () => window.removeEventListener("physiosphere:select-pathway", handler);
  }, [pathways]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (codeDropdownRef.current && !codeDropdownRef.current.contains(e.target as Node)) {
        setCodePickerOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const selectedPathway = useMemo(
    () =>
      pathways.find(
        (p) =>
          p.id.toLowerCase() === pathwayId.toLowerCase() ||
          p.code.toLowerCase() === pathwayId.toLowerCase()
      ) ?? pathways[0] ?? FALLBACK_PATHWAY_OPTIONS[0],
    [pathways, pathwayId]
  );

  const selectedCallingSpec = useMemo(
    () => CALLING_CODES.find((c) => c.code === callingCode) ?? CALLING_CODES[0],
    [callingCode]
  );

  const filteredCallingCodes = useMemo(() => {
    const q = codeSearch.trim().toLowerCase();
    if (!q) return CALLING_CODES;
    return CALLING_CODES.filter(
      (c) =>
        c.country.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.iso.toLowerCase().includes(q)
    );
  }, [codeSearch]);

  const markFormStarted = () => {
    if (!startedTrackedRef.current) {
      startedTrackedRef.current = true;
      trackEvent("evaluation_start", {
        pathway: selectedPathway.code,
        label: originatingPage,
      });
    }
  };

  const focusFirstError = (errs: Record<string, string>) => {
    const order: Array<[string, string]> = [
      ["fullName", `${uid}-fullName`],
      ["phone", `${uid}-phone`],
      ["email", `${uid}-email`],
      ["qualification", `${uid}-qualification`],
      ["qualificationOther", `${uid}-qual-other`],
      ["preferredPathway", `${uid}-pathway`],
      ["cityState", `${uid}-cityState`],
      ["consent", `${uid}-consent`],
    ];
    for (const [key, domId] of order) {
      if (errs[key]) {
        const el = document.getElementById(domId);
        if (el) {
          if (typeof el.scrollIntoView === "function") {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          el.focus();
        }
        break;
      }
    }
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setServerError(null);

    const payload = {
      fullName: fullName.trim(),
      countryCallingCode: callingCode,
      mobileNumber: mobileNumber.trim(),
      phone: `${callingCode}${mobileNumber.trim()}`,
      email: email.trim().toLowerCase(),
      cityState: cityState.trim(),
      qualification,
      qualificationOther: qualificationOther.trim(),
      graduationYear: graduationYear.trim(),
      preferredPathway: selectedPathway.label,
      targetCareerCountry: defaultCountry || selectedPathway.countryName,
      licensingPathway: selectedPathway.label,
      interestedExamination: defaultExamination || selectedPathway.examName || "",
      consultationTime: showConsultationSlot ? consultationTime : "",
      experienceYears: showOptionalDetails ? experienceYears : "",
      howDidYouHear: howDidYouHear.trim(),
      message: message.trim(),
      consent: contactConsent,
      marketingConsent,
      privacyPolicyVersion,
      requireQualification,
      requireTargetCountry,
      requireCityState,
      companyWebsite,
      elapsedMs: Date.now() - mountedAtRef.current,
    };

    const check = validateLeadInput(payload);
    if (!check.valid) {
      setErrors(check.errors);
      focusFirstError(check.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const attr = captureAttribution();
      const resolvedLeadSource = deriveLeadSource(attr, leadSourceOverride || undefined);
      const res = await fetch("/api/leads/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-idempotency-key": idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          ...payload,
          idempotencyKey: idempotencyKeyRef.current,
          leadSource: resolvedLeadSource,
          leadSubsource,
          formType,
          formName,
          formId,
          originatingPage,
          sourcePage: originatingPage,
          landingPage: attr.landingPage,
          referrer: attr.referrer,
          interestedServiceId,
          interestedServiceName,
          interestedPackageId,
          interestedPackageName,
          utmSource: attr.utmSource,
          utmMedium: attr.utmMedium,
          utmCampaign: attr.utmCampaign,
          utmTerm: attr.utmTerm,
          utmContent: attr.utmContent,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        persisted?: boolean;
        leadId?: string;
        enquiryRef?: string;
        isRepeatEnquiry?: boolean;
        acknowledgementEmailStatus?: string;
        message?: string;
        errors?: Record<string, string>;
      } | null;

      if (!res.ok || !data?.ok || !data?.persisted || !data.leadId) {
        if (data?.errors) {
          setErrors(data.errors);
          focusFirstError(data.errors);
        }
        setServerError(
          data?.message ||
            "We could not record your enquiry right now. Your details were preserved—please retry in a moment."
        );
        return;
      }

      trackEvent("generate_lead", {
        pathway: selectedPathway.code,
        landing_page: originatingPage,
        label: formType,
      });

      const regMap = mapPathwayToStudentRegistration(selectedPathway);
      saveLeadRegistrationPrefill({
        leadId: data.leadId,
        enquiryRef: data.enquiryRef,
        fullName: payload.fullName,
        callingCode,
        localPhone: mobileNumber.trim(),
        email: payload.email,
        qualification:
          qualification === "Other" && qualificationOther ? qualificationOther : qualification,
        destinationDecision: regMap.destinationDecision,
        targetCountryCode: regMap.targetCountryCode,
        targetAuthorityCode: regMap.targetAuthorityCode,
      });

      setConfirmedState({
        leadId: data.leadId,
        enquiryRef: data.enquiryRef || data.leadId,
        isRepeatEnquiry: Boolean(data.isRepeatEnquiry),
        acknowledgementEmailStatus: data.acknowledgementEmailStatus,
        savedName: payload.fullName,
        savedEmail: payload.email,
        savedPhone: check.normalizedPhone,
        savedPathway: selectedPathway,
        savedQualification:
          qualification === "Other" && qualificationOther ? qualificationOther : qualification,
        savedMessage: payload.message,
      });

      // Reset idempotency key only after confirmed persistence so a subsequent intentional enquiry works
      idempotencyKeyRef.current = makeIdempotencyKey();
    } catch {
      setServerError(
        "Network interruption while saving your enquiry. Your details have NOT been lost—please check your connection and tap Submit again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedState) {
    const waBrief = [
      formatConsultationMessage({
        name: confirmedState.savedName,
        qualification: confirmedState.savedQualification,
        pathwayName: confirmedState.savedPathway.label,
        cityState: cityState || undefined,
        consultationTime: showConsultationSlot ? consultationTime : undefined,
        message: confirmedState.savedMessage || undefined,
      }),
      `Enquiry Reference: ${confirmedState.enquiryRef} (Lead ID: ${confirmedState.leadId})`,
    ].join("\n");

    const waHref = buildWhatsAppUrl(waBrief);
    const mailHref = buildMailtoUrl(
      `PhysioSphere Enquiry Reference ${confirmedState.enquiryRef} — ${confirmedState.savedPathway.code}`,
      `${waBrief}\nEmail: ${confirmedState.savedEmail}`
    );

    const handleCopyConfirmedBrief = async () => {
      try {
        await navigator.clipboard.writeText(waBrief);
        setCopyStatus("copied");
      } catch {
        setCopyStatus("failed");
      }
      setTimeout(() => setCopyStatus("idle"), 2800);
    };

    const handleResetAnother = () => {
      setConfirmedState(null);
      setMessage("");
      setServerError(null);
      idempotencyKeyRef.current = makeIdempotencyKey();
    };

    return (
      <div
        id={id}
        role="status"
        aria-live="polite"
        className="rounded-3xl border border-emerald-400/45 bg-[#061428]/95 p-6 shadow-[0_24px_65px_-20px_rgba(0,0,0,0.85),0_0_32px_-12px_rgba(52,211,153,0.22)] backdrop-blur-xl sm:p-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/50 bg-emerald-500/15 text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.25)]">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>

          <h3 className="mt-4 font-serif text-2xl font-bold text-[#FAFAFC] sm:text-3xl">
            Thank You! Your Global Career Journey Starts Here.
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-slate-200">
            We have successfully received your enquiry. The PhysioSphere team can help you explore
            your international physiotherapy career options, country-specific pathways and
            examination preparation requirements.
          </p>

          <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-[#E2B765]/45 bg-[#040E1E] px-5 py-3 text-xs">
            <span className="text-slate-400">Enquiry Reference:</span>
            <strong className="font-mono text-sm font-bold text-[#FFE5A0]">
              {confirmedState.enquiryRef}
            </strong>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">CRM Profile:</span>
            <strong className="font-mono text-xs text-sky-300">{confirmedState.leadId}</strong>
          </div>

          {confirmedState.isRepeatEnquiry && (
            <p className="mt-2.5 text-xs font-medium text-sky-300">
              We linked this follow-up enquiry to your existing PhysioSphere profile so your history stays together.
            </p>
          )}
        </div>

        {/* Free Registration Promotion Card */}
        <div className="mt-6 rounded-2xl border border-[#E2B765]/45 bg-linear-to-br from-[#0A1E3D] to-[#061226] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#FFE5A0] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>One Free Registration. A World of Opportunities.</span>
            </p>
            <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
              100% Free Student Account
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Create your free PhysioSphere Student Portal account to explore country-specific
            pathways, diagnostic study tools, mock test catalogues, and prefilled onboarding.
            Student registration is completely free with no compulsory package purchase required;
            selected 1-on-1 consultations, mock examinations, and coaching programmes carry separate charges.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/register/"
              className="btn-gold inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
            >
              <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Create Your Free Student Account</span>
            </Link>

            {enableWhatsAppContinuation && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("whatsapp_click", {
                    pathway: confirmedState.savedPathway.code,
                    label: "post_submit_continuation",
                  })
                }
                className="btn-emerald inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Continue on WhatsApp</span>
              </a>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/pathways/"
              className="inline-flex items-center gap-1.5 font-semibold text-sky-300 hover:text-sky-200 hover:underline"
            >
              <span>Explore International Career Pathways</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            {enableEmailContinuation && (
              <a
                href={mailHref}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-medium text-slate-200 hover:bg-white/10"
              >
                <Mail className="h-3.5 w-3.5 text-[#E2B765]" aria-hidden="true" />
                <span>Send via Email</span>
              </a>
            )}

            {enableCopyBrief && (
              <button
                type="button"
                onClick={handleCopyConfirmedBrief}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-medium text-slate-200 hover:bg-white/10"
              >
                {copyStatus === "copied" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Brief Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#E2B765]" />
                    <span>Copy Brief</span>
                  </>
                )}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleResetAnother}
            className="cursor-pointer font-medium text-slate-400 underline-offset-4 hover:text-white hover:underline"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      id={id}
      className={`rounded-3xl border border-[#E2B765]/50 bg-[#061327]/95 shadow-[0_24px_65px_-22px_rgba(0,0,0,0.85),0_0_32px_-12px_rgba(226,183,101,0.22)] backdrop-blur-xl ${
        compact ? "p-5 sm:p-6" : "p-6 sm:p-8"
      }`}
    >
      <div className="mb-5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2B765]/45 bg-[#0A1E3A]/85 px-3.5 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#FFE5A0] uppercase">
          <ShieldCheck className="h-3.5 w-3.5 text-[#E2B765]" aria-hidden="true" />
          <span>{badgeText}</span>
        </span>
        <h2 className="mt-3 font-serif text-2xl font-bold text-[#FAFAFC] sm:text-3xl">
          {heading}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
          {subheading}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Honeypot anti-bot field */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor={`${uid}-companyWebsite`}>Leave this field blank</label>
          <input
            id={`${uid}-companyWebsite`}
            name="companyWebsite"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={companyWebsite}
            onChange={(e) => setCompanyWebsite(e.target.value)}
          />
        </div>

        {/* Row 1: Full Name | Mobile / WhatsApp Number */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${uid}-fullName`}
              className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
            >
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Full Name <span className="text-rose-400">*</span>
              </span>
            </label>
            <input
              id={`${uid}-fullName`}
              name="fullName"
              type="text"
              required
              autoComplete="name"
              placeholder="Enter your full name"
              value={fullName}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? `${uid}-fullName-err` : undefined}
              onFocus={markFormStarted}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: "" }));
              }}
              className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#040E1E]/95 px-3.5 py-2.5 text-sm text-[#FAFAFC] placeholder:text-slate-500 transition-colors focus:border-[#38BDF8] focus:outline-none"
            />
            {errors.fullName ? (
              <p id={`${uid}-fullName-err`} role="alert" className="mt-1 text-xs font-medium text-rose-300">
                {errors.fullName}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor={`${uid}-phone`}
              className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Mobile / WhatsApp Number <span className="text-rose-400">*</span>
              </span>
            </label>
            <div className="mt-1.5 flex items-stretch gap-1.5" ref={codeDropdownRef}>
              <div className="relative">
                <button
                  type="button"
                  aria-label="Select country calling code"
                  aria-expanded={codePickerOpen}
                  onClick={() => setCodePickerOpen((v) => !v)}
                  className="inline-flex h-full min-w-21 cursor-pointer items-center justify-between gap-1 rounded-xl border border-white/18 bg-[#040E1E]/95 px-2.5 py-2.5 text-xs font-semibold text-[#FAFAFC] hover:border-[#38BDF8]"
                >
                  <span>{callingCode}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                </button>
                {codePickerOpen && (
                  <div className="absolute left-0 z-30 mt-1.5 w-64 rounded-2xl border border-[#E2B765]/45 bg-[#050E1E] p-2 shadow-2xl">
                    <div className="relative mb-1.5">
                      <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        aria-label="Search country calling code"
                        value={codeSearch}
                        onChange={(e) => setCodeSearch(e.target.value)}
                        placeholder="Search country or +code..."
                        className="w-full rounded-lg border border-white/15 bg-[#091830] py-1.5 pl-8 pr-2.5 text-xs text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                      />
                    </div>
                    <ul className="max-h-52 overflow-y-auto space-y-0.5 text-xs">
                      {filteredCallingCodes.map((opt) => (
                        <li key={`${opt.iso}-${opt.code}`}>
                          <button
                            type="button"
                            onClick={() => {
                              setCallingCode(opt.code);
                              setCodePickerOpen(false);
                              setCodeSearch("");
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                              opt.code === callingCode
                                ? "bg-[#E2B765]/20 font-semibold text-[#FFE5A0]"
                                : "text-slate-200 hover:bg-white/10"
                            }`}
                          >
                            <span className="truncate">{opt.country}</span>
                            <span className="ml-2 font-mono text-sky-300">{opt.code}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <input
                id={`${uid}-phone`}
                name="mobileNumber"
                type="tel"
                inputMode="tel"
                required
                autoComplete="tel-national"
                placeholder={selectedCallingSpec.placeholder}
                value={mobileNumber}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
                onFocus={markFormStarted}
                onChange={(e) => {
                  setMobileNumber(e.target.value);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                }}
                className="min-w-0 flex-1 rounded-xl border border-white/18 bg-[#040E1E]/95 px-3.5 py-2.5 text-sm text-[#FAFAFC] placeholder:text-slate-500 transition-colors focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
            {errors.phone ? (
              <p id={`${uid}-phone-err`} role="alert" className="mt-1 text-xs font-medium text-rose-300">
                {errors.phone}
              </p>
            ) : null}
          </div>
        </div>

        {/* Row 2: Email Address | Current Qualification */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${uid}-email`}
              className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Email Address <span className="text-rose-400">*</span>
              </span>
            </label>
            <input
              id={`${uid}-email`}
              name="email"
              type="email"
              inputMode="email"
              required
              autoComplete="email"
              placeholder="Enter your email address"
              value={email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${uid}-email-err` : undefined}
              onFocus={markFormStarted}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
              }}
              className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#040E1E]/95 px-3.5 py-2.5 text-sm text-[#FAFAFC] placeholder:text-slate-500 transition-colors focus:border-[#38BDF8] focus:outline-none"
            />
            {errors.email ? (
              <p id={`${uid}-email-err`} role="alert" className="mt-1 text-xs font-medium text-rose-300">
                {errors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor={`${uid}-qualification`}
              className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
            >
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Current Qualification {requireQualification && <span className="text-rose-400">*</span>}
              </span>
            </label>
            <select
              id={`${uid}-qualification`}
              name="qualification"
              value={qualification}
              onFocus={markFormStarted}
              onChange={(e) => {
                setQualification(e.target.value);
                if (errors.qualification) setErrors((prev) => ({ ...prev, qualification: "" }));
              }}
              className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#040E1E]/95 px-3.5 py-2.5 text-sm text-[#FAFAFC] transition-colors focus:border-[#38BDF8] focus:outline-none"
            >
              {qualifications.map((q) => (
                <option key={q} value={q} className="bg-[#040E1E]">
                  {q}
                </option>
              ))}
            </select>
            {errors.qualification ? (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-300">
                {errors.qualification}
              </p>
            ) : null}
          </div>
        </div>

        {qualification === "Other" && (
          <div>
            <label
              htmlFor={`${uid}-qual-other`}
              className="block text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
            >
              Specify Your Qualification <span className="text-rose-400">*</span>
            </label>
            <input
              id={`${uid}-qual-other`}
              name="qualificationOther"
              type="text"
              placeholder="e.g., BOT, MPT Sports, or International Physiotherapy Diploma"
              value={qualificationOther}
              onChange={(e) => {
                setQualificationOther(e.target.value);
                if (errors.qualificationOther)
                  setErrors((prev) => ({ ...prev, qualificationOther: "" }));
              }}
              className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#040E1E]/95 px-3.5 py-2.5 text-sm text-[#FAFAFC] placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
            />
            {errors.qualificationOther ? (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-300">
                {errors.qualificationOther}
              </p>
            ) : null}
          </div>
        )}

        {/* Row 3: Target Country / Licensing Pathway (Full Width) */}
        <div>
          <label
            htmlFor={`${uid}-pathway`}
            className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
          >
            <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Target Country / Licensing Pathway{" "}
              {requireTargetCountry && <span className="text-rose-400">*</span>}
            </span>
          </label>
          <select
            id={`${uid}-pathway`}
            name="preferredPathway"
            value={selectedPathway.id}
            onFocus={markFormStarted}
            onChange={(e) => {
              setPathwayId(e.target.value);
              if (errors.preferredPathway) setErrors((prev) => ({ ...prev, preferredPathway: "" }));
            }}
            className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#040E1E]/95 px-3.5 py-2.5 text-sm text-[#FAFAFC] transition-colors focus:border-[#38BDF8] focus:outline-none"
          >
            {pathways.map((p) => (
              <option key={p.id} value={p.id} className="bg-[#040E1E]">
                {p.label}
              </option>
            ))}
          </select>
          {errors.preferredPathway ? (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-300">
              {errors.preferredPathway}
            </p>
          ) : null}
        </div>

        {/* Row 4: Your Question or Exam Timeline (Optional) */}
        <div>
          <label
            htmlFor={`${uid}-message`}
            className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wider text-[#FFE5A0] uppercase"
          >
            <span className="inline-flex items-center gap-1.5">
              <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Your Question or Exam Timeline (Optional)</span>
            </span>
            <span className="font-mono text-[10px] text-slate-400">{message.length}/1000</span>
          </label>
          <textarea
            id={`${uid}-message`}
            name="message"
            rows={compact ? 2 : 3}
            maxLength={1000}
            value={message}
            onFocus={markFormStarted}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us about your career goals, examination timeline, clinical experience or any questions you have."
            className="mt-1.5 w-full rounded-xl border border-white/18 bg-[#040E1E]/95 px-3.5 py-2.5 text-sm text-[#FAFAFC] placeholder:text-slate-500 transition-colors focus:border-[#38BDF8] focus:outline-none"
          />
        </div>

        {/* Row 5: Conditional Optional Details */}
        <div>
          <button
            type="button"
            onClick={() => setShowOptionalDetails((v) => !v)}
            className="cursor-pointer text-xs font-medium text-sky-300 underline-offset-4 hover:underline"
          >
            {showOptionalDetails
              ? "− Hide additional profile details"
              : "+ Add city, graduation year or referral source (optional)"}
          </button>

          {showOptionalDetails && (
            <div className="mt-3 grid grid-cols-1 gap-3.5 rounded-2xl border border-white/12 bg-[#040D1C]/85 p-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`${uid}-cityState`}
                  className="block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                >
                  Current City &amp; State {requireCityState ? "*" : "(Optional)"}
                </label>
                <input
                  id={`${uid}-cityState`}
                  name="cityState"
                  type="text"
                  placeholder="e.g., Pune, Maharashtra"
                  value={cityState}
                  onChange={(e) => setCityState(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
                {errors.cityState ? (
                  <p role="alert" className="mt-1 text-xs text-rose-300">
                    {errors.cityState}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor={`${uid}-gradYear`}
                  className="block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                >
                  Graduation Year (Optional)
                </label>
                <input
                  id={`${uid}-gradYear`}
                  name="graduationYear"
                  type="text"
                  placeholder="e.g., 2024"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                />
              </div>

              {showExperienceBand && (
                <div>
                  <label
                    htmlFor={`${uid}-exp`}
                    className="block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                  >
                    Clinical Experience
                  </label>
                  <select
                    id={`${uid}-exp`}
                    name="experienceYears"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2 text-xs text-white focus:border-[#38BDF8] focus:outline-none"
                  >
                    {EXPERIENCE_BANDS.map((band) => (
                      <option key={band} value={band}>
                        {band}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {showConsultationSlot && (
                <div>
                  <label
                    htmlFor={`${uid}-slot`}
                    className="block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                  >
                    Preferred Callback Window
                  </label>
                  <select
                    id={`${uid}-slot`}
                    name="consultationTime"
                    value={consultationTime}
                    onChange={(e) => setConsultationTime(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2 text-xs text-white focus:border-[#38BDF8] focus:outline-none"
                  >
                    {CONSULTATION_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {showHowDidYouHear && (
                <div className="sm:col-span-2">
                  <label
                    htmlFor={`${uid}-hear`}
                    className="block text-xs font-semibold tracking-wider text-slate-300 uppercase"
                  >
                    How Did You Hear About PhysioSphere? (Optional)
                  </label>
                  <select
                    id={`${uid}-hear`}
                    name="leadSource"
                    value={leadSourceOverride}
                    onChange={(e) => {
                      const val = e.target.value as LeadSource | "";
                      setLeadSourceOverride(val);
                      setHowDidYouHear(val);
                    }}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#040E1E] px-3 py-2 text-xs text-white focus:border-[#38BDF8] focus:outline-none"
                  >
                    <option value="">Auto-detect from referral source</option>
                    {LEAD_SOURCE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Row 6: Privacy & Consent Controls */}
        <div className="space-y-2 pt-1">
          <div className="flex items-start gap-2.5">
            <input
              id={`${uid}-consent`}
              name="consent"
              type="checkbox"
              checked={contactConsent}
              onChange={(e) => {
                setContactConsent(e.target.checked);
                if (errors.consent) setErrors((prev) => ({ ...prev, consent: "" }));
              }}
              className="mt-0.5 h-4 w-4 rounded border-white/30 bg-[#040E1E] text-[#E2B765] focus:ring-[#E2B765]"
            />
            <label htmlFor={`${uid}-consent`} className="text-xs leading-relaxed text-slate-300">
              I agree to PhysioSphere contacting me via WhatsApp, phone, or email regarding my
              enquiry and accept the{" "}
              <Link href="/privacy-policy/" className="text-[#FFE5A0] underline">
                Privacy Policy
              </Link>
              . <span className="text-rose-400">*</span>
            </label>
          </div>
          {errors.consent ? (
            <p role="alert" className="text-xs font-medium text-rose-300">
              {errors.consent}
            </p>
          ) : null}

          <div className="flex items-start gap-2.5">
            <input
              id={`${uid}-marketing`}
              name="marketingConsent"
              type="checkbox"
              checked={marketingConsent}
              onChange={(e) => setMarketingConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-white/30 bg-[#040E1E] text-[#38BDF8] focus:ring-[#38BDF8]"
            />
            <label htmlFor={`${uid}-marketing`} className="text-[11px] leading-relaxed text-slate-400">
              Optional: Send me exam updates, syllabus changes, and new mock test announcements.
            </label>
          </div>
        </div>

        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-rose-400/50 bg-rose-950/60 p-3.5 text-xs text-rose-100"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
            <p className="leading-relaxed">{serverError}</p>
          </div>
        ) : null}

        {/* Row 7: Primary Submit Enquiry Button */}
        <div className="pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="btn-gold inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold shadow-[0_12px_32px_-12px_rgba(226,183,101,0.5)] transition-transform active:scale-[0.99] disabled:opacity-65 sm:w-auto"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Saving Your Enquiry…</span>
              </>
            ) : (
              <>
                <span>{submitLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
