export type LeadStatus =
  | "New"
  | "Contacted"
  | "Qualified"
  | "Consultation Booked"
  | "Follow-up"
  | "Enrolled"
  | "Closed"
  | "Unqualified";

export const LEAD_STATUSES: readonly LeadStatus[] = [
  "New",
  "Contacted",
  "Qualified",
  "Consultation Booked",
  "Follow-up",
  "Enrolled",
  "Closed",
  "Unqualified",
] as const;

export type LeadSource =
  | "organic_search"
  | "paid_ads"
  | "social_media"
  | "referral"
  | "whatsapp"
  | "direct_website"
  | "partner_university"
  | "offline_event"
  | "other";

export const LEAD_SOURCE_OPTIONS: ReadonlyArray<{ value: LeadSource; label: string }> = [
  { value: "direct_website", label: "Direct Website Visit" },
  { value: "organic_search", label: "Google / Search Engine" },
  { value: "paid_ads", label: "Online Advertisement" },
  { value: "social_media", label: "Instagram / Facebook / YouTube / LinkedIn" },
  { value: "whatsapp", label: "WhatsApp / Broadcast" },
  { value: "referral", label: "Colleague / Alumni Referral" },
  { value: "partner_university", label: "College / University Placement Cell" },
  { value: "offline_event", label: "Seminar / Conference / Workshop" },
  { value: "other", label: "Other Source" },
] as const;

export interface LeadSubmissionPayload {
  fullName: string;
  phone: string;
  email: string;
  cityState: string;
  qualification: string;
  preferredPathway: string;
  consultationTime: string;
  experienceYears?: string;
  message?: string;
  consent: boolean;
  /** Honeypot field — must stay empty */
  companyWebsite?: string;
  /** Form dwell time in ms for basic bot protection */
  elapsedMs?: number;
  /** Explicit attribution & source tracking metadata */
  leadSource?: LeadSource;
  sourcePage?: string;
  landingPage?: string;
  referrer?: string;
  formId?: string;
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
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Validates Indian mobile numbers (10 digits starting with 6-9, optional +91/91/0 prefix)
 * as well as international E.164-like numbers (10-15 digits) for Indian physios abroad.
 */
export function normalizeAndValidatePhone(raw: string): {
  valid: boolean;
  normalized: string;
  isIndianMobile: boolean;
} {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return { valid: true, normalized: `+91${digits}`, isIndianMobile: true };
  }
  if (digits.length === 11 && /^0[6-9]\d{9}$/.test(digits)) {
    return {
      valid: true,
      normalized: `+91${digits.slice(1)}`,
      isIndianMobile: true,
    };
  }
  if (digits.length === 12 && /^91[6-9]\d{9}$/.test(digits)) {
    return { valid: true, normalized: `+${digits}`, isIndianMobile: true };
  }
  if (digits.length >= 10 && digits.length <= 15) {
    return { valid: true, normalized: `+${digits}`, isIndianMobile: false };
  }
  return { valid: false, normalized: "", isIndianMobile: false };
}

export function validateLeadInput(
  input: Partial<LeadSubmissionPayload>
): LeadValidationResult {
  const errors: Record<string, string> = {};

  const fullName = (input.fullName || "").trim();
  if (fullName.length < 2 || fullName.length > 100) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }

  const phoneCheck = normalizeAndValidatePhone(input.phone || "");
  if (!phoneCheck.valid) {
    errors.phone =
      "Please enter a valid 10-digit Indian mobile/WhatsApp number (or include country code).";
  }

  const email = (input.email || "").trim().toLowerCase();
  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    errors.email = "Please enter a valid email address.";
  }

  const cityState = (input.cityState || "").trim();
  if (cityState.length < 2 || cityState.length > 120) {
    errors.cityState = "Please enter your current city and state (e.g., Pune, Maharashtra).";
  }

  const qualification = (input.qualification || "").trim();
  if (!qualification) {
    errors.qualification = "Please select your qualification.";
  }

  const preferredPathway = (input.preferredPathway || "").trim();
  if (!preferredPathway) {
    errors.preferredPathway = "Please choose your target international pathway.";
  }

  const consultationTime = (input.consultationTime || "").trim();
  if (!consultationTime) {
    errors.consultationTime = "Please choose a preferred consultation time slot.";
  }

  if (input.consent !== true) {
    errors.consent =
      "Please confirm consent so PhysioSphere can contact you via WhatsApp, phone, or email.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalizedPhone: phoneCheck.normalized,
  };
}
