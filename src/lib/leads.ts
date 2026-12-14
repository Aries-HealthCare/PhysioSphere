import { normalizePhoneWithCallingCode } from "@/lib/callingCodes";

export type LeadStatus =
  | "New"
  | "Contacted"
  | "Qualified"
  | "FollowUp"
  | "FutureProspect"
  | "Converted"
  | "Lost"
  | "Archived"
  | "Consultation Booked"
  | "Follow-up"
  | "Enrolled"
  | "Closed"
  | "Unqualified";

export const LEAD_STATUSES: readonly LeadStatus[] = [
  "New",
  "Contacted",
  "Qualified",
  "FollowUp",
  "FutureProspect",
  "Converted",
  "Lost",
  "Archived",
] as const;

export const LEAD_PIPELINE_STATUSES = [
  "New Lead",
  "Contact Pending",
  "Contacted",
  "Follow-up Required",
  "Counselling Required",
  "Country Selection Pending",
  "Consultation Interested",
  "Consultation Scheduled",
  "Consultation Completed",
  "Student Registration Pending",
  "Student Registered",
  "Package Interested",
  "Payment Pending",
  "Converted",
  "Not Interested",
  "Closed",
] as const;

export type LeadPipelineStatus = (typeof LEAD_PIPELINE_STATUSES)[number];

export type LeadSource =
  | "google_organic"
  | "bing_organic"
  | "organic_search"
  | "instagram"
  | "facebook"
  | "linkedin"
  | "youtube"
  | "paid_ads"
  | "social_media"
  | "referral"
  | "student_referral"
  | "college_campaign"
  | "email_campaign"
  | "whatsapp"
  | "direct_website"
  | "partner_university"
  | "offline_event"
  | "unknown"
  | "other";

export const LEAD_SOURCE_OPTIONS: ReadonlyArray<{ value: LeadSource; label: string }> = [
  { value: "direct_website", label: "Direct Website Visit" },
  { value: "google_organic", label: "Google Search" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "youtube", label: "YouTube" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "student_referral", label: "Colleague / Student Referral" },
  { value: "college_campaign", label: "College / University Placement Cell" },
  { value: "paid_ads", label: "Online Advertisement" },
  { value: "offline_event", label: "Seminar / Conference / Workshop" },
  { value: "other", label: "Other Source" },
] as const;

export const STANDARD_QUALIFICATIONS = [
  "BPT — Currently Studying",
  "BPT — Internship",
  "BPT — Completed",
  "MPT — Currently Studying",
  "MPT — Completed",
  "Doctor of Physical Therapy",
  "Diploma in Physiotherapy",
  "Practicing Physiotherapist",
  "Other",
] as const;

export interface PathwayOption {
  id: string;
  code: string;
  label: string;
  countryCode: string;
  countryName: string;
  authorityCode: string;
  examName: string | null;
}

export const FALLBACK_PATHWAY_OPTIONS: readonly PathwayOption[] = [
  {
    id: "npte",
    code: "NPTE",
    label: "USA — NPTE (FSBPT)",
    countryCode: "US",
    countryName: "United States",
    authorityCode: "FSBPT",
    examName: "NPTE",
  },
  {
    id: "hcpc",
    code: "HCPC",
    label: "United Kingdom — HCPC",
    countryCode: "UK",
    countryName: "United Kingdom",
    authorityCode: "HCPC",
    examName: null,
  },
  {
    id: "cpte",
    code: "CPTE",
    label: "Canada — CPTE (CAPR)",
    countryCode: "CA",
    countryName: "Canada",
    authorityCode: "CAPR",
    examName: "CPTE Written",
  },
  {
    id: "apc",
    code: "APC",
    label: "Australia — APC",
    countryCode: "AU",
    countryName: "Australia",
    authorityCode: "APC",
    examName: "APC Written",
  },
  {
    id: "dha",
    code: "DHA",
    label: "Dubai — DHA (Dubai Health Authority)",
    countryCode: "AE",
    countryName: "United Arab Emirates",
    authorityCode: "DHA",
    examName: "DHA Prometric",
  },
  {
    id: "doh",
    code: "DOH",
    label: "Abu Dhabi — DOH (HAAD)",
    countryCode: "AE",
    countryName: "United Arab Emirates",
    authorityCode: "DOH",
    examName: "DOH Abu Dhabi",
  },
  {
    id: "moh",
    code: "MOHAP",
    label: "Other UAE Emirates — MOHAP",
    countryCode: "AE",
    countryName: "United Arab Emirates",
    authorityCode: "MOHAP",
    examName: "MOHAP UAE",
  },
  {
    id: "coru",
    code: "CORU",
    label: "Ireland — CORU",
    countryCode: "IE",
    countryName: "Ireland",
    authorityCode: "CORU",
    examName: null,
  },
  {
    id: "germany",
    code: "GERMANY",
    label: "Germany — Recognition (Anerkennung)",
    countryCode: "DE",
    countryName: "Germany",
    authorityCode: "GERMANY",
    examName: null,
  },
  {
    id: "undecided",
    code: "UNDECIDED",
    label: "Not Decided Yet — Need Country Selection Guidance",
    countryCode: "GLOBAL",
    countryName: "Not Decided Yet",
    authorityCode: "",
    examName: null,
  },
  {
    id: "other",
    code: "OTHER",
    label: "Other International Destination",
    countryCode: "OTHER",
    countryName: "Other",
    authorityCode: "",
    examName: null,
  },
] as const;

export interface LeadSubmissionPayload {
  fullName: string;
  countryCallingCode?: string;
  mobileNumber?: string;
  phone: string;
  email: string;
  cityState?: string;
  countryOfResidence?: string;
  qualification?: string;
  qualificationOther?: string;
  graduationYear?: string;
  preferredPathway?: string;
  targetCareerCountry?: string;
  licensingPathway?: string;
  interestedExamination?: string;
  examTimeline?: string;
  consultationTime?: string;
  experienceYears?: string;
  preferredContactMethod?: string;
  howDidYouHear?: string;
  message?: string;
  consent: boolean;
  marketingConsent?: boolean;
  privacyPolicyVersion?: string;
  requireQualification?: boolean;
  requireTargetCountry?: boolean;
  requireCityState?: boolean;
  /** Honeypot field — must stay empty */
  companyWebsite?: string;
  /** Form dwell time in ms for basic bot protection */
  elapsedMs?: number;
  /** Explicit attribution & source tracking metadata */
  leadSource?: LeadSource;
  leadSubsource?: string;
  formType?: string;
  formName?: string;
  originatingPage?: string;
  sourcePage?: string;
  landingPage?: string;
  referrer?: string;
  formId?: string;
  interestedServiceId?: string;
  interestedServiceName?: string;
  interestedPackageId?: string;
  interestedPackageName?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
}

export interface LeadRecord {
  leadId: string;
  status: LeadStatus;
  leadSource: LeadSource;
  fullName: string;
  normalizedPhone: string;
  email: string;
  cityState: string;
  qualification: string;
  preferredPathway: string;
  consultationTime: string;
  experienceYears: string;
  message: string;
  sourcePage: string;
  landingPage: string;
  referrer: string;
  formId: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
  submittedAt: string;
}

export interface LeadValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  normalizedPhone: string;
  callingCode: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeAndValidatePhone(
  raw: string,
  callingCode = "+91"
): {
  valid: boolean;
  normalized: string;
  isIndianMobile: boolean;
  callingCode: string;
  error?: string;
} {
  const res = normalizePhoneWithCallingCode(callingCode, raw);
  return {
    valid: res.valid,
    normalized: res.normalizedE164,
    isIndianMobile: res.callingCode === "+91",
    callingCode: res.callingCode,
    error: res.error,
  };
}

export function validateLeadInput(
  input: Partial<LeadSubmissionPayload>
): LeadValidationResult {
  const errors: Record<string, string> = {};

  const fullName = (input.fullName || "").trim();
  if (fullName.length < 2 || fullName.length > 100 || !/[a-zA-Z]/.test(fullName)) {
    errors.fullName = "Please enter your full name (at least 2 letters).";
  }

  const callingCode = (input.countryCallingCode || "+91").trim();
  const rawMobile = input.mobileNumber ?? input.phone ?? "";
  const phoneCheck = normalizeAndValidatePhone(rawMobile, callingCode);
  if (!phoneCheck.valid) {
    errors.phone =
      phoneCheck.error ||
      "Please enter a valid Mobile / WhatsApp number for the selected country code.";
  }

  const email = (input.email || "").trim().toLowerCase();
  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    errors.email = "Please enter a valid email address.";
  }

  if (input.requireCityState) {
    const cityState = (input.cityState || "").trim();
    if (cityState.length < 2 || cityState.length > 120) {
      errors.cityState = "Please enter your current city and state (e.g., Pune, Maharashtra).";
    }
  }

  const qualification = (input.qualification || "").trim();
  if (input.requireQualification !== false && !qualification) {
    errors.qualification = "Please select your current qualification.";
  }
  if (qualification === "Other") {
    const other = (input.qualificationOther || "").trim();
    if (other.length < 2) {
      errors.qualificationOther = "Please specify your qualification.";
    }
  }

  const preferredPathway = (input.preferredPathway || input.licensingPathway || "").trim();
  if (input.requireTargetCountry !== false && !preferredPathway) {
    errors.preferredPathway = "Please choose your target country or licensing pathway.";
  }

  if ((input.message || "").trim().length > 1000) {
    errors.message = "Please keep your message within 1,000 characters.";
  }

  if (input.consent !== true) {
    errors.consent =
      "Please confirm contact permission so PhysioSphere can follow up via WhatsApp, phone, or email.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalizedPhone: phoneCheck.normalized,
    callingCode: phoneCheck.callingCode,
  };
}

// Safe client-only registration prefill via sessionStorage (NEVER URL query params)
const LEAD_PREFILL_KEY = "physiosphere_lead_reg_prefill_v1";
const PREFILL_TTL_MS = 30 * 60 * 1000;

export interface LeadRegistrationPrefill {
  leadId: string;
  enquiryRef?: string;
  fullName: string;
  callingCode: string;
  localPhone: string;
  email: string;
  qualification: string;
  targetCountryCode: string | null;
  targetAuthorityCode: string | null;
  destinationDecision: "decided" | "not_decided";
  savedAt: number;
}

export function saveLeadRegistrationPrefill(data: Omit<LeadRegistrationPrefill, "savedAt">): void {
  if (typeof window === "undefined") return;
  try {
    const record: LeadRegistrationPrefill = { ...data, savedAt: Date.now() };
    window.sessionStorage.setItem(LEAD_PREFILL_KEY, JSON.stringify(record));
  } catch {
    // Non-fatal
  }
}

export function peekLeadRegistrationPrefill(): LeadRegistrationPrefill | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(LEAD_PREFILL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LeadRegistrationPrefill;
    if (!parsed || typeof parsed.savedAt !== "number" || Date.now() - parsed.savedAt > PREFILL_TTL_MS) {
      window.sessionStorage.removeItem(LEAD_PREFILL_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearLeadRegistrationPrefill(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(LEAD_PREFILL_KEY);
  } catch {
    // Non-fatal
  }
}
