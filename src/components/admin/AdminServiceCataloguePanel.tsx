"use client";

import React, { useEffect, useMemo, useState } from "react";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import { ServiceContentMappingSection } from "@/components/admin/ServiceContentMappingSection";
import {
  PROMOTION_COMPATIBILITIES,
  SUPPORTED_CURRENCIES,
  type ContentCatalogPayload,
  type MasterServiceRecord,
  type PortalFeatureKey,
  type PromotionCompatibility,
  type ServiceConsultationConfig,
  type ServiceContentMapping,
  type ServiceCountryPriceOverride,
  type ServiceMockTestConfig,
  type ServicePricingPreviewPersona,
  type ServicePromotionConfig,
  type StudentGoal,
  type SupportedCurrency,
} from "@/types/personalisation";
import {
  Briefcase,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Edit3,
  Globe,
  History,
  Layers,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Video,
  X,
} from "lucide-react";

interface Props {
  services: MasterServiceRecord[];
  pricingMatrixMode?: boolean;
  onRefresh: () => Promise<void>;
}

interface CategoryDefinition {
  id: string;
  label: string;
  codeSuffix: string;
  subtitle: string;
  defaultWorkflow: string;
  defaultValidityDays: number;
  defaultUsageLimit: number;
  defaultPortalFeatures: PortalFeatureKey[];
  isConsultation: boolean;
  isExam: boolean;
  isDocOrLicensing: boolean;
}

const SERVICE_CATEGORIES: CategoryDefinition[] = [
  {
    id: "One-on-One Consultation",
    label: "One-on-One Consultation",
    codeSuffix: "1ON1-CONSULT",
    subtitle: "Live 1:1 Google Meet advisory sessions with calendar booking",
    defaultWorkflow: "consultation_booking",
    defaultValidityDays: 30,
    defaultUsageLimit: 1,
    defaultPortalFeatures: ["country_consultation", "country_discovery", "appointments"],
    isConsultation: true,
    isExam: false,
    isDocOrLicensing: false,
  },
  {
    id: "Country Selection Counselling",
    label: "Country Selection Counselling",
    codeSuffix: "COUNTRY-COUNSEL",
    subtitle: "Destination shortlisting & pathway planning session",
    defaultWorkflow: "consultation_booking",
    defaultValidityDays: 30,
    defaultUsageLimit: 1,
    defaultPortalFeatures: ["country_consultation", "country_discovery", "appointments"],
    isConsultation: true,
    isExam: false,
    isDocOrLicensing: false,
  },
  {
    id: "International Licensing Assistance",
    label: "International Licensing Assistance",
    codeSuffix: "LICENSING",
    subtitle: "End-to-end regulator registration & compliance execution",
    defaultWorkflow: "licensing_application",
    defaultValidityDays: 180,
    defaultUsageLimit: 1,
    defaultPortalFeatures: ["journey_pathway", "document_vault", "appointments"],
    isConsultation: false,
    isExam: false,
    isDocOrLicensing: true,
  },
  {
    id: "Documentation Assistance",
    label: "Documentation Assistance",
    codeSuffix: "DOCS",
    subtitle: "SOP mapping, CIF, experience letters & document review",
    defaultWorkflow: "document_review",
    defaultValidityDays: 90,
    defaultUsageLimit: 1,
    defaultPortalFeatures: ["journey_pathway", "document_vault"],
    isConsultation: false,
    isExam: false,
    isDocOrLicensing: true,
  },
  {
    id: "Credential Evaluation Assistance",
    label: "Credential Evaluation Assistance",
    codeSuffix: "CREDENTIAL",
    subtitle: "FCCPT, CAPR, APC & regulatory academic credential evaluation",
    defaultWorkflow: "document_review",
    defaultValidityDays: 120,
    defaultUsageLimit: 1,
    defaultPortalFeatures: ["journey_pathway", "document_vault"],
    isConsultation: false,
    isExam: false,
    isDocOrLicensing: true,
  },
  {
    id: "Mock Tests",
    label: "Mock Tests",
    codeSuffix: "MOCK-TEST",
    subtitle: "Paid timed mock exam attempts matching regulator format",
    defaultWorkflow: "exam_access",
    defaultValidityDays: 90,
    defaultUsageLimit: 3,
    defaultPortalFeatures: ["exam_centre", "performance_analytics"],
    isConsultation: false,
    isExam: true,
    isDocOrLicensing: false,
  },
  {
    id: "Question Banks",
    label: "Question Banks",
    codeSuffix: "QBANK",
    subtitle: "Topic-wise practice bank & clinical rationale study access",
    defaultWorkflow: "study_access",
    defaultValidityDays: 90,
    defaultUsageLimit: 100,
    defaultPortalFeatures: ["topic_practice", "performance_analytics"],
    isConsultation: false,
    isExam: true,
    isDocOrLicensing: false,
  },
  {
    id: "Study Materials",
    label: "Study Materials",
    codeSuffix: "STUDY-MAT",
    subtitle: "Structured clinical notes, guides & country exam handbooks",
    defaultWorkflow: "study_access",
    defaultValidityDays: 180,
    defaultUsageLimit: 1,
    defaultPortalFeatures: ["topic_practice", "study_planner"],
    isConsultation: false,
    isExam: false,
    isDocOrLicensing: false,
  },
  {
    id: "Examination Coaching",
    label: "Examination Coaching",
    codeSuffix: "COACHING",
    subtitle: "Structured live cohort classes & exam prep workshops",
    defaultWorkflow: "coaching_program",
    defaultValidityDays: 180,
    defaultUsageLimit: 12,
    defaultPortalFeatures: ["coaching_programme", "study_planner", "appointments", "performance_analytics"],
    isConsultation: false,
    isExam: true,
    isDocOrLicensing: false,
  },
  {
    id: "Clinical Mentorship",
    label: "Clinical Mentorship",
    codeSuffix: "MENTORSHIP",
    subtitle: "Assigned clinical mentor oversight, milestone tracking & calls",
    defaultWorkflow: "mentorship_program",
    defaultValidityDays: 90,
    defaultUsageLimit: 4,
    defaultPortalFeatures: ["mentor_guidance", "appointments", "journey_pathway", "study_planner"],
    isConsultation: true,
    isExam: false,
    isDocOrLicensing: false,
  },
  {
    id: "International Career Counselling",
    label: "International Career Counselling",
    codeSuffix: "CAREER-COUNSEL",
    subtitle: "Comprehensive international career planning & registration strategy",
    defaultWorkflow: "consultation_booking",
    defaultValidityDays: 60,
    defaultUsageLimit: 2,
    defaultPortalFeatures: ["country_consultation", "country_discovery", "appointments"],
    isConsultation: true,
    isExam: false,
    isDocOrLicensing: false,
  },
  {
    id: "SOP Mapping Assistance",
    label: "SOP Mapping Assistance",
    codeSuffix: "SOP-MAP",
    subtitle: "Evidence-based UK HCPC Standards of Proficiency mapping",
    defaultWorkflow: "document_review",
    defaultValidityDays: 90,
    defaultUsageLimit: 1,
    defaultPortalFeatures: ["hcpc_sop_workspace", "document_vault"],
    isConsultation: false,
    isExam: false,
    isDocOrLicensing: true,
  },
  {
    id: "Single Mock Examination",
    label: "Single Mock Examination",
    codeSuffix: "SINGLE-MOCK",
    subtitle: "Single mapped regulator-format CBT mock test with defined attempts",
    defaultWorkflow: "exam_access",
    defaultValidityDays: 60,
    defaultUsageLimit: 2,
    defaultPortalFeatures: ["exam_centre", "performance_analytics"],
    isConsultation: false,
    isExam: true,
    isDocOrLicensing: false,
  },
  {
    id: "Mock Examination Package",
    label: "Mock Examination Package",
    codeSuffix: "MOCK-PACK",
    subtitle: "Curated multi-exam mock bundle with attempts per mapped exam",
    defaultWorkflow: "exam_access",
    defaultValidityDays: 180,
    defaultUsageLimit: 10,
    defaultPortalFeatures: ["exam_centre", "performance_analytics"],
    isConsultation: false,
    isExam: true,
    isDocOrLicensing: false,
  },
  {
    id: "Flexible Mock Examination Credits",
    label: "Flexible Mock Examination Credits",
    codeSuffix: "MOCK-CREDITS",
    subtitle: "Pooled mock test credits redeemable across an exam library",
    defaultWorkflow: "exam_access",
    defaultValidityDays: 180,
    defaultUsageLimit: 10,
    defaultPortalFeatures: ["exam_centre", "performance_analytics"],
    isConsultation: false,
    isExam: true,
    isDocOrLicensing: false,
  },
  {
    id: "Topic-Wise Practice",
    label: "Topic-Wise Practice",
    codeSuffix: "TOPIC-PRAC",
    subtitle: "Subject & clinical system targeted question practice",
    defaultWorkflow: "study_access",
    defaultValidityDays: 90,
    defaultUsageLimit: 500,
    defaultPortalFeatures: ["topic_practice", "performance_analytics"],
    isConsultation: false,
    isExam: true,
    isDocOrLicensing: false,
  },
  {
    id: "Combined Services",
    label: "Combined Services",
    codeSuffix: "COMBINED",
    subtitle: "Composite service combining mock exams, coaching & documentation",
    defaultWorkflow: "licensing_application",
    defaultValidityDays: 180,
    defaultUsageLimit: 5,
    defaultPortalFeatures: ["exam_centre", "document_vault", "coaching_programme"],
    isConsultation: false,
    isExam: true,
    isDocOrLicensing: true,
  },
  {
    id: "Other Services",
    label: "Other Services",
    codeSuffix: "SERVICE",
    subtitle: "Custom international career & administrative assistance",
    defaultWorkflow: "manual_fulfillment",
    defaultValidityDays: 60,
    defaultUsageLimit: 1,
    defaultPortalFeatures: ["country_discovery"],
    isConsultation: false,
    isExam: false,
    isDocOrLicensing: false,
  },
];

const COUNTRY_OPTIONS = [
  { code: "GLOBAL", label: "Global (All Destinations)", authority: "", exam: "" },
  { code: "UK", label: "United Kingdom (UK)", authority: "HCPC", exam: "" },
  { code: "IE", label: "Ireland", authority: "CORU", exam: "" },
  { code: "US", label: "United States (USA)", authority: "FSBPT", exam: "NPTE" },
  { code: "CA", label: "Canada", authority: "CAPR", exam: "CPTE" },
  { code: "AU", label: "Australia", authority: "APC", exam: "APC_WRITTEN" },
  { code: "AE_DHA", label: "Dubai, UAE (DHA)", authority: "DHA", exam: "DHA" },
  { code: "AE_DOH", label: "Abu Dhabi, UAE (DOH)", authority: "DOH", exam: "DOH" },
  { code: "AE_MOHAP", label: "UAE Federal (MOHAP)", authority: "MOHAP", exam: "MOHAP" },
];

const OVERRIDE_COUNTRY_OPTIONS = [
  { code: "US", label: "United States (US)" },
  { code: "UK", label: "United Kingdom (UK)" },
  { code: "CA", label: "Canada (CA)" },
  { code: "AU", label: "Australia (AU)" },
  { code: "IE", label: "Ireland (IE)" },
  { code: "AE", label: "United Arab Emirates (AE)" },
  { code: "SG", label: "Singapore (SG)" },
  { code: "DE", label: "Germany (DE)" },
];

const GOAL_OPTIONS: { key: StudentGoal; label: string }[] = [
  { key: "country_guidance", label: "Country Selection Guidance" },
  { key: "complete_licensing", label: "Complete Licensing" },
  { key: "mock_exams_only", label: "Mock Exam Practice" },
  { key: "documentation_only", label: "Documentation & SOP" },
  { key: "credential_evaluation", label: "Credential Evaluation" },
  { key: "exam_coaching", label: "Live Coaching" },
  { key: "topic_preparation", label: "Topic Preparation" },
  { key: "personal_mentorship", label: "1:1 Mentorship" },
  { key: "custom_package", label: "Custom Package" },
];

const PORTAL_FEATURE_OPTIONS: { key: PortalFeatureKey; label: string }[] = [
  { key: "country_consultation", label: "1-on-1 Consultations" },
  { key: "country_discovery", label: "Country Explorer" },
  { key: "journey_pathway", label: "Journey & Milestones" },
  { key: "document_vault", label: "Document Vault" },
  { key: "hcpc_sop_workspace", label: "UK HCPC SOP Workspace" },
  { key: "coru_workspace", label: "Ireland CORU Workspace" },
  { key: "exam_centre", label: "Mock Tests" },
  { key: "topic_practice", label: "Practice & Study" },
  { key: "coaching_programme", label: "Online Classes" },
  { key: "study_planner", label: "Study Planner" },
  { key: "mentor_guidance", label: "Mentorship Hub" },
  { key: "performance_analytics", label: "Exam Analytics" },
  { key: "appointments", label: "Appointments & Meet" },
];

const VALIDITY_MODEL_LABELS: Record<string, string> = {
  fixed_days: "Time Window (Fixed Days)",
  attempt_based: "Usage Credits Only",
  session_based: "Session Count Only",
  hybrid: "Usage Credits + Time Window",
};

const START_TRIGGER_LABELS: Record<string, string> = {
  confirmed_payment: "Confirmed Payment Date",
  first_use: "First Use / Booking Date",
  registration: "Student Registration Date",
  immediate: "Immediate Upon Activation",
};

const WORKFLOW_LABELS: Record<string, string> = {
  consultation_booking: "Online Appointment Booking",
  exam_access: "Paid Mock Test Delivery",
  document_review: "Document Review Queue",
  licensing_application: "Regulatory Licensing Execution",
  coaching_program: "Scheduled Live Coaching",
  mentorship_program: "Assigned Mentor Track",
  study_access: "Digital Study Portal Access",
  manual_fulfillment: "Coordinator Assisted Delivery",
};

const AUDIENCE_LABELS: Record<ServicePromotionConfig["audience"], string> = {
  new_registered: "Newly Registered & Verified Students Only",
  existing_students: "Existing / Previously Registered Students Only",
  all: "All Students",
  segments: "Selected Student Segments",
};

const CREDIT_POLICY_LABELS: Record<ServiceConsultationConfig["creditConsumptionPolicy"], string> = {
  on_completion_or_no_show: "Consume on Session Completion or No-Show (Refund on Cancellation)",
  on_completion: "Consume Only When Session Completed",
  on_booking: "Consume Immediately When Appointment Booked",
};

const TAX_PRESET_OPTIONS = [
  { label: "0% (Tax Exempt)", pct: 0 },
  { label: "5% GST", pct: 5 },
  { label: "12% GST", pct: 12 },
  { label: "18% GST (Standard)", pct: 18 },
  { label: "28% GST", pct: 28 },
];

interface EditorFormState {
  code: string;
  codeManuallyEdited: boolean;
  name: string;
  category: string;
  isGlobal: boolean;
  countryCode: string;
  applicableCountries: string[];
  authorityCode: string;
  examCategory: string;
  description: string;
  applicableGoals: StudentGoal[];
  allowUpgrade: boolean;
  promotionCompatibility: PromotionCompatibility;
  mockTestConfig: ServiceMockTestConfig;
  contentMapping: ServiceContentMapping;
  // India INR
  inrOrigMajor: string;
  inrPromoMajor: string;
  inrDiscountType: "none" | "fixed" | "percentage";
  inrDiscountValue: string;
  inrTaxPercent: string;
  inrTaxInclusive: boolean;
  // International USD
  usdOrigMajor: string;
  usdPromoMajor: string;
  usdTaxPercent: string;
  usdTaxInclusive: boolean;
  countryOverrides: ServiceCountryPriceOverride[];
  // Promo
  promoEnabled: boolean;
  promoAudience: ServicePromotionConfig["audience"];
  promoSegmentTagsText: string;
  promoRequireEmailVerified: boolean;
  promoFirstPurchaseOnly: boolean;
  promoRegistrationWindowDays: string;
  promoStartsAt: string;
  promoEndsAt: string;
  promoMaxRedemptions: string;
  promoCurrencies: SupportedCurrency[];
  promoApplicationMode: "automatic" | "manual";
  promoCouponCode: string;
  promoBadgeLabel: string;
  promoAllowStacking: boolean;
  promoRestoreOnRefund: boolean;
  // Category specific / Consultation
  sessionDurationMinutes: string;
  sessionsCount: string;
  consultationPlatform: ServiceConsultationConfig["platform"];
  creditConsumptionPolicy: ServiceConsultationConfig["creditConsumptionPolicy"];
  allowSubsequentPurchases: boolean;
  // Validity
  validityDays: string;
  validityModel: string;
  validityStartTrigger: string;
  usageLimit: string;
  serviceDeliveryDurationDays: string;
  allowRenewal: boolean;
  allowExtension: boolean;
  // Eligibility
  eligibleForIndividualPurchase: boolean;
  eligibleForCustomPackage: boolean;
  eligibleForPredefinedPackage: boolean;
  minQuantity: string;
  maxQuantity: string;
  // Portal features
  portalFeatures: PortalFeatureKey[];
  // Advanced
  deliverablesText: string;
  exclusionsText: string;
  requiredDocumentsText: string;
  prerequisitesText: string;
  incompatibleServiceCodesText: string;
  assignedDepartment: string;
  deliveryWorkflowType: string;
}

function getCategoryDef(category: string): CategoryDefinition {
  const normalized = category.trim().toLowerCase();
  const match = SERVICE_CATEGORIES.find(
    (c) =>
      c.id.toLowerCase() === normalized ||
      c.label.toLowerCase() === normalized ||
      (normalized === "consultation" && c.id === "One-on-One Consultation") ||
      (normalized === "counselling" && c.id === "Country Selection Counselling") ||
      (normalized === "licensing" && c.id === "International Licensing Assistance") ||
      (normalized === "documentation" && c.id === "Documentation Assistance") ||
      (normalized === "exam_prep" && c.id === "Mock Tests")
  );
  return match || SERVICE_CATEGORIES[0];
}

function generateAutoServiceCode(name: string, countryCode: string, isGlobal: boolean, category: string): string {
  const prefix = isGlobal || !countryCode || countryCode === "GLOBAL"
    ? "GLOBAL"
    : countryCode.replace(/^AE_/, "").toUpperCase();
  const slug = name
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .join("-");
  if (slug.length >= 3) {
    return `${prefix}-${slug}`.slice(0, 30);
  }
  const cat = getCategoryDef(category);
  return `${prefix}-${cat.codeSuffix}`.slice(0, 30);
}

function formatMoney(currency: "INR" | "USD", minorUnits: number): string {
  const major = Math.round(minorUnits) / 100;
  if (currency === "INR") {
    return `₹${major.toLocaleString("en-IN", { maximumFractionDigits: Number.isInteger(major) ? 0 : 2 })}`;
  }
  return `$${major.toLocaleString("en-US", { maximumFractionDigits: Number.isInteger(major) ? 0 : 2 })} USD`;
}

function splitTax(amountMinorUnits: number, taxRateBps: number, taxInclusive: boolean): {
  subtotalMinorUnits: number;
  taxMinorUnits: number;
  totalMinorUnits: number;
} {
  if (taxRateBps <= 0) {
    return { subtotalMinorUnits: amountMinorUnits, taxMinorUnits: 0, totalMinorUnits: amountMinorUnits };
  }
  if (taxInclusive) {
    const subtotalMinorUnits = Math.round((amountMinorUnits * 10000) / (10000 + taxRateBps));
    return {
      subtotalMinorUnits,
      taxMinorUnits: amountMinorUnits - subtotalMinorUnits,
      totalMinorUnits: amountMinorUnits,
    };
  }
  const taxMinorUnits = Math.round((amountMinorUnits * taxRateBps) / 10000);
  return {
    subtotalMinorUnits: amountMinorUnits,
    taxMinorUnits,
    totalMinorUnits: amountMinorUnits + taxMinorUnits,
  };
}

function toLocalDateInput(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function defaultMockTestConfig(isExam: boolean, categoryName = ""): ServiceMockTestConfig {
  const low = categoryName.toLowerCase();
  const accessModel = !isExam
    ? "none"
    : low.includes("single")
      ? "single_exam"
      : low.includes("flexible") || low.includes("credit")
        ? "flexible_credits"
        : low.includes("mock")
          ? "specific_exams"
          : "none";
  return {
    accessModel,
    mappedExamIds: [],
    mappedExamCodes: [],
    includeFuturePublishedExams: false,
    attemptsPerExam: 1,
    pooledCredits: accessModel === "flexible_credits" ? 10 : 0,
    unlimitedAttempts: false,
    allowReview: true,
    allowExplanations: true,
    allowPerformanceAnalytics: true,
    allowTopicAnalysis: true,
    allowWeaknessIdentification: true,
    allowExamHistory: true,
    allowRecommendedResources: true,
    allowCoachingRecommendations: true,
    allowReset: false,
    retakePolicy: "immediate",
  };
}

function defaultContentMapping(): ServiceContentMapping {
  return {
    studyMaterialIds: [],
    questionBankCategories: [],
    questionBankTopics: [],
    questionPracticeLimit: null,
    coachingProgrammeCodes: [],
    assignedProfessorIds: [],
    documentWorkflowTemplate: null,
    combinedServiceCodes: [],
  };
}

function defaultFormState(categoryName = "One-on-One Consultation"): EditorFormState {
  const cat = getCategoryDef(categoryName);
  return {
    code: generateAutoServiceCode("", "GLOBAL", true, cat.id),
    codeManuallyEdited: false,
    name: "",
    category: cat.id,
    isGlobal: true,
    countryCode: "GLOBAL",
    applicableCountries: [],
    authorityCode: "",
    examCategory: "",
    description: "",
    allowUpgrade: true,
    promotionCompatibility: "best_discount",
    mockTestConfig: defaultMockTestConfig(cat.isExam, cat.id),
    contentMapping: defaultContentMapping(),
    applicableGoals: cat.isConsultation
      ? ["country_guidance", "personal_mentorship"]
      : cat.isExam
        ? ["mock_exams_only"]
        : ["complete_licensing"],
    inrOrigMajor: "1599",
    inrPromoMajor: "999",
    inrDiscountType: "fixed",
    inrDiscountValue: "600",
    inrTaxPercent: "18",
    inrTaxInclusive: true,
    usdOrigMajor: "59",
    usdPromoMajor: "",
    usdTaxPercent: "0",
    usdTaxInclusive: true,
    countryOverrides: [],
    promoEnabled: cat.isConsultation,
    promoAudience: "new_registered",
    promoSegmentTagsText: "",
    promoRequireEmailVerified: true,
    promoFirstPurchaseOnly: false,
    promoRegistrationWindowDays: "30",
    promoStartsAt: "",
    promoEndsAt: "",
    promoMaxRedemptions: "1",
    promoCurrencies: ["INR"],
    promoApplicationMode: "automatic",
    promoCouponCode: "WELCOME-CONSULT-999",
    promoBadgeLabel: "Special Welcome Offer — Save ₹600",
    promoAllowStacking: false,
    promoRestoreOnRefund: false,
    sessionDurationMinutes: "30",
    sessionsCount: "1",
    consultationPlatform: "google_meet",
    creditConsumptionPolicy: "on_completion_or_no_show",
    allowSubsequentPurchases: true,
    validityDays: String(cat.defaultValidityDays),
    validityModel: "hybrid",
    validityStartTrigger: "confirmed_payment",
    usageLimit: String(cat.defaultUsageLimit),
    serviceDeliveryDurationDays: "30",
    allowRenewal: true,
    allowExtension: true,
    eligibleForIndividualPurchase: true,
    eligibleForCustomPackage: true,
    eligibleForPredefinedPackage: true,
    minQuantity: "1",
    maxQuantity: "5",
    portalFeatures: [...cat.defaultPortalFeatures],
    deliverablesText: cat.isConsultation
      ? "30-minute private Google Meet consultation\nCountry eligibility & roadmap guidance\nPost-session advisor recommendations"
      : "",
    exclusionsText: "",
    requiredDocumentsText: "",
    prerequisitesText: "",
    incompatibleServiceCodesText: "",
    assignedDepartment: cat.isConsultation ? "counselling" : cat.isExam ? "academics" : "documentation",
    deliveryWorkflowType: cat.defaultWorkflow,
  };
}

function formFromService(s: MasterServiceRecord): EditorFormState {
  const inr = s.prices.find((p) => p.currency === "INR");
  const usd = s.prices.find((p) => p.currency === "USD");
  const cat = getCategoryDef(s.category);
  const promo = s.promotionalOffer;
  const consult = s.consultationConfig;

  const inrOrigMajor = inr ? Math.round(inr.amountMinorUnits / 100) : 0;
  const inrPromoMajor =
    inr?.promoAmountMinorUnits !== null && inr?.promoAmountMinorUnits !== undefined
      ? Math.round(inr.promoAmountMinorUnits / 100)
      : "";

  let inrDiscountType: "none" | "fixed" | "percentage" = inr?.discountType || "none";
  let inrDiscountValue =
    inr?.discountValue !== undefined && inr?.discountValue !== null
      ? inrDiscountType === "fixed"
        ? String(Math.round(inr.discountValue / 100))
        : String(inr.discountValue)
      : "";
  if (inrDiscountType === "none" && inrPromoMajor !== "" && inrOrigMajor > inrPromoMajor) {
    inrDiscountType = "fixed";
    inrDiscountValue = String(inrOrigMajor - Number(inrPromoMajor));
  }

  return {
    code: s.code,
    codeManuallyEdited: true,
    name: s.name,
    category: cat.id,
    isGlobal: !s.countryCode,
    countryCode: s.countryCode || "GLOBAL",
    applicableCountries: s.applicableCountries || (s.countryCode ? [s.countryCode] : []),
    authorityCode: s.authorityCode || "",
    examCategory: s.examCategory || "",
    description: s.description,
    allowUpgrade: s.allowUpgrade ?? true,
    promotionCompatibility: s.promotionCompatibility || "best_discount",
    mockTestConfig: s.mockTestConfig
      ? { ...defaultMockTestConfig(cat.isExam, cat.id), ...s.mockTestConfig }
      : defaultMockTestConfig(cat.isExam, cat.id),
    contentMapping: s.contentMapping
      ? { ...defaultContentMapping(), ...s.contentMapping }
      : defaultContentMapping(),
    applicableGoals: s.applicableGoals || [],
    inrOrigMajor: String(inrOrigMajor),
    inrPromoMajor: inrPromoMajor === "" ? "" : String(inrPromoMajor),
    inrDiscountType,
    inrDiscountValue,
    inrTaxPercent: String(inr ? Math.round((inr.taxRateBps / 100) * 100) / 100 : 18),
    inrTaxInclusive: inr?.taxInclusive ?? true,
    usdOrigMajor: String(usd ? Math.round(usd.amountMinorUnits / 100) : 0),
    usdPromoMajor:
      usd?.promoAmountMinorUnits !== null && usd?.promoAmountMinorUnits !== undefined
        ? String(Math.round(usd.promoAmountMinorUnits / 100))
        : "",
    usdTaxPercent: String(usd ? Math.round((usd.taxRateBps / 100) * 100) / 100 : 0),
    usdTaxInclusive: usd?.taxInclusive ?? true,
    countryOverrides: (s.countryOverrides || []).map((o) => ({ ...o })),
    promoEnabled: promo?.enabled ?? false,
    promoAudience: promo?.audience || "new_registered",
    promoSegmentTagsText: (promo?.segmentTags || []).join(", "),
    promoRequireEmailVerified: promo?.requireEmailVerified ?? true,
    promoFirstPurchaseOnly: promo?.firstPurchaseOnly ?? false,
    promoRegistrationWindowDays:
      promo?.registrationWindowDays !== null && promo?.registrationWindowDays !== undefined
        ? String(promo.registrationWindowDays)
        : "",
    promoStartsAt: toLocalDateInput(promo?.validFrom),
    promoEndsAt: toLocalDateInput(promo?.validUntil),
    promoMaxRedemptions: String(promo?.maxRedemptionsPerStudent ?? 1),
    promoCurrencies: promo?.applicableCurrencies?.length ? promo.applicableCurrencies : ["INR"],
    promoApplicationMode: promo?.applicationMode || "automatic",
    promoCouponCode: promo?.linkedCouponCode || "",
    promoBadgeLabel: promo?.badgeLabel || "Special Offer",
    promoAllowStacking: promo?.allowStacking ?? false,
    promoRestoreOnRefund: promo?.restoreOnRefund ?? false,
    sessionDurationMinutes: String(consult?.sessionDurationMinutes ?? 30),
    sessionsCount: String(consult?.sessionsCount ?? 1),
    consultationPlatform: consult?.platform || "google_meet",
    creditConsumptionPolicy: consult?.creditConsumptionPolicy || "on_completion_or_no_show",
    allowSubsequentPurchases: true,
    validityDays: String(s.validityDays),
    validityModel: s.validityModel || "hybrid",
    validityStartTrigger: s.validityStartTrigger || "confirmed_payment",
    usageLimit: String(s.usageLimit),
    serviceDeliveryDurationDays: String(s.serviceDeliveryDurationDays),
    allowRenewal: s.allowRenewal,
    allowExtension: s.allowExtension,
    eligibleForIndividualPurchase: s.eligibleForIndividualPurchase,
    eligibleForCustomPackage: s.eligibleForCustomPackage,
    eligibleForPredefinedPackage: s.eligibleForPredefinedPackage,
    minQuantity: String(s.minQuantity),
    maxQuantity: String(s.maxQuantity),
    portalFeatures: s.portalFeatures || [],
    deliverablesText: (s.deliverables || []).join("\n"),
    exclusionsText: (s.exclusions || []).join("\n"),
    requiredDocumentsText: (s.requiredDocuments || []).join("\n"),
    prerequisitesText: (s.prerequisites || []).join(", "),
    incompatibleServiceCodesText: (s.incompatibleServiceCodes || []).join(", "),
    assignedDepartment: s.assignedDepartment || "operations",
    deliveryWorkflowType: s.deliveryWorkflowType || cat.defaultWorkflow,
  };
}

export function AdminServiceCataloguePanel({
  services,
  pricingMatrixMode = false,
  onRefresh,
}: Props) {
  const [search, setSearch] = useState("");
  const [countrySearch, setCountrySearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showEditor, setShowEditor] = useState(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [form, setForm] = useState<EditorFormState>(() => defaultFormState());
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [previewPersona, setPreviewPersona] =
    useState<ServicePricingPreviewPersona["key"]>("new_verified_india");
  const [backendPreviews, setBackendPreviews] = useState<ServicePricingPreviewPersona[] | null>(
    null
  );
  const [previewLoading, setPreviewLoading] = useState(false);
  const [historyService, setHistoryService] = useState<MasterServiceRecord | null>(null);
  const [contentCatalog, setContentCatalog] = useState<ContentCatalogPayload | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [expandedInspectorCode, setExpandedInspectorCode] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingCatalog(true);
    void apiClient
      .get<{ catalog: ContentCatalogPayload }>("/services/admin/content-catalog")
      .then((res) => {
        if (active && res?.catalog) setContentCatalog(res.catalog);
      })
      .catch(() => null)
      .finally(() => {
        if (active) setLoadingCatalog(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeCategoryDef = useMemo(() => getCategoryDef(form.category), [form.category]);

  const countries = useMemo(() => {
    const s = new Set<string>();
    services.forEach((svc) => {
      s.add(svc.countryCode || "Global");
    });
    return Array.from(s).sort();
  }, [services]);

  const categories = useMemo(() => {
    const s = new Set<string>(SERVICE_CATEGORIES.map((c) => c.label));
    services.forEach((svc) => {
      if (svc.category) s.add(svc.category);
    });
    return Array.from(s);
  }, [services]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((svc) => {
      if (countryFilter !== "ALL") {
        const svcCountry = svc.countryCode || "Global";
        if (svcCountry !== countryFilter) return false;
      }
      if (categoryFilter !== "ALL" && svc.category !== categoryFilter) return false;
      if (statusFilter !== "ALL" && svc.status !== statusFilter) return false;
      if (!q) return true;
      return (
        svc.code.toLowerCase().includes(q) ||
        svc.name.toLowerCase().includes(q) ||
        svc.category.toLowerCase().includes(q) ||
        (svc.countryCode || "global").toLowerCase().includes(q) ||
        (svc.authorityCode || "").toLowerCase().includes(q)
      );
    });
  }, [services, search, countryFilter, categoryFilter, statusFilter]);

  const filteredCountryOptions = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return COUNTRY_OPTIONS;
    return COUNTRY_OPTIONS.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.authority.toLowerCase().includes(q)
    );
  }, [countrySearch]);

  const openCreate = (presetCategory = "One-on-One Consultation") => {
    setEditingCode(null);
    setForm(defaultFormState(presetCategory));
    setBackendPreviews(null);
    setAdvancedOpen(false);
    setShowEditor(true);
    setFeedback(null);
  };

  const openEdit = (s: MasterServiceRecord) => {
    setEditingCode(s.code);
    setForm(formFromService(s));
    setBackendPreviews(null);
    setAdvancedOpen(false);
    setShowEditor(true);
    setFeedback(null);
  };

  const handleCategorySelect = (categoryLabel: string) => {
    const cat = getCategoryDef(categoryLabel);
    setForm((prev) => {
      const nextCode =
        !editingCode && !prev.codeManuallyEdited
          ? generateAutoServiceCode(prev.name, prev.countryCode, prev.isGlobal, cat.id)
          : prev.code;
      return {
        ...prev,
        category: cat.id,
        code: nextCode,
        validityDays: editingCode ? prev.validityDays : String(cat.defaultValidityDays),
        usageLimit: editingCode ? prev.usageLimit : String(cat.defaultUsageLimit),
        portalFeatures: editingCode ? prev.portalFeatures : [...cat.defaultPortalFeatures],
        deliveryWorkflowType: editingCode ? prev.deliveryWorkflowType : cat.defaultWorkflow,
        promoEnabled: editingCode ? prev.promoEnabled : cat.isConsultation,
        mockTestConfig: editingCode
          ? prev.mockTestConfig
          : defaultMockTestConfig(cat.isExam, cat.id),
        applicableGoals: editingCode
          ? prev.applicableGoals
          : cat.isConsultation
            ? ["country_guidance", "personal_mentorship"]
            : cat.isExam
              ? ["mock_exams_only"]
              : ["complete_licensing"],
      };
    });
  };

  const handleInrPriceOrDiscountChange = (
    patch: Partial<
      Pick<
        EditorFormState,
        "inrOrigMajor" | "inrPromoMajor" | "inrDiscountType" | "inrDiscountValue"
      >
    >
  ) => {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      const orig = Math.max(0, Number(next.inrOrigMajor || 0));

      if (patch.inrPromoMajor !== undefined) {
        const promoVal = patch.inrPromoMajor.trim();
        if (promoVal === "") {
          next.inrDiscountType = "none";
          next.inrDiscountValue = "";
        } else {
          const promoNum = Math.max(0, Number(promoVal));
          const diff = Math.max(0, orig - promoNum);
          next.inrDiscountType = "fixed";
          next.inrDiscountValue = String(diff);
        }
      } else if (
        patch.inrDiscountType !== undefined ||
        patch.inrDiscountValue !== undefined ||
        patch.inrOrigMajor !== undefined
      ) {
        const dType = next.inrDiscountType;
        const dVal = Math.max(0, Number(next.inrDiscountValue || 0));
        if (dType === "none" || dVal <= 0) {
          next.inrPromoMajor = "";
        } else if (dType === "fixed") {
          next.inrPromoMajor = String(Math.max(0, orig - dVal));
        } else if (dType === "percentage") {
          const clampedPct = Math.min(90, dVal);
          next.inrPromoMajor = String(Math.max(0, Math.round(orig - (orig * clampedPct) / 100)));
        }
      }
      return next;
    });
  };

  const handleCountrySelection = (code: string) => {
    const found = COUNTRY_OPTIONS.find((c) => c.code === code) || COUNTRY_OPTIONS[0];
    setForm((prev) => {
      const isGlobal = found.code === "GLOBAL";
      const normalizedCountry = isGlobal ? "GLOBAL" : found.code.replace(/^AE_.*$/, "AE");
      const nextCode =
        !editingCode && !prev.codeManuallyEdited
          ? generateAutoServiceCode(prev.name, normalizedCountry, isGlobal, prev.category)
          : prev.code;
      return {
        ...prev,
        isGlobal,
        countryCode: normalizedCountry,
        authorityCode: found.authority,
        examCategory: found.exam,
        code: nextCode,
      };
    });
  };

  const buildPayloadFromForm = () => {
    const inrOrigMinor = Math.round(Math.max(0, Number(form.inrOrigMajor || 0)) * 100);
    const inrPromoMinor =
      form.inrPromoMajor.trim() !== ""
        ? Math.round(Math.max(0, Number(form.inrPromoMajor)) * 100)
        : null;
    const inrTaxBps = Math.round(Math.max(0, Number(form.inrTaxPercent || 0)) * 100);

    const usdOrigMinor = Math.round(Math.max(0, Number(form.usdOrigMajor || 0)) * 100);
    const usdPromoMinor =
      form.usdPromoMajor.trim() !== ""
        ? Math.round(Math.max(0, Number(form.usdPromoMajor)) * 100)
        : null;
    const usdTaxBps = Math.round(Math.max(0, Number(form.usdTaxPercent || 0)) * 100);

    const prices = [
      {
        currency: "INR" as const,
        amountMinorUnits: inrOrigMinor,
        promoAmountMinorUnits: inrPromoMinor,
        discountType:
          form.inrDiscountType === "none" ? null : (form.inrDiscountType as "fixed" | "percentage"),
        discountValue:
          form.inrDiscountType === "fixed"
            ? Math.round(Math.max(0, Number(form.inrDiscountValue || 0)) * 100)
            : form.inrDiscountType === "percentage"
              ? Math.max(0, Number(form.inrDiscountValue || 0))
              : null,
        taxRateBps: inrTaxBps,
        taxInclusive: form.inrTaxInclusive,
      },
      {
        currency: "USD" as const,
        amountMinorUnits: usdOrigMinor,
        promoAmountMinorUnits: usdPromoMinor,
        discountType: usdPromoMinor !== null && usdPromoMinor < usdOrigMinor ? ("fixed" as const) : null,
        discountValue:
          usdPromoMinor !== null && usdPromoMinor < usdOrigMinor
            ? Math.max(0, usdOrigMinor - usdPromoMinor)
            : null,
        taxRateBps: usdTaxBps,
        taxInclusive: form.usdTaxInclusive,
      },
    ];

    const splitLines = (txt: string) =>
      txt
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

    const splitCommas = (txt: string) =>
      txt
        .split(",")
        .map((l) => l.trim())
        .filter(Boolean);

    const promotionalOffer: ServicePromotionConfig = {
      enabled: form.promoEnabled,
      linkedCouponCode: form.promoCouponCode.trim()
        ? form.promoCouponCode.trim().toUpperCase()
        : null,
      badgeLabel: form.promoBadgeLabel.trim() || "Special Offer",
      headline: activeCategoryDef.isConsultation ? "Your Global Career Starts Here." : undefined,
      audience: form.promoAudience,
      segmentTags: splitCommas(form.promoSegmentTagsText),
      requireEmailVerified: form.promoRequireEmailVerified,
      firstPurchaseOnly: form.promoFirstPurchaseOnly,
      registrationWindowDays:
        form.promoRegistrationWindowDays.trim() !== ""
          ? Math.max(1, Number(form.promoRegistrationWindowDays))
          : null,
      validFrom: form.promoStartsAt ? new Date(form.promoStartsAt).toISOString() : null,
      validUntil: form.promoEndsAt ? new Date(`${form.promoEndsAt}T23:59:59Z`).toISOString() : null,
      maxRedemptionsPerStudent: Math.max(1, Number(form.promoMaxRedemptions || 1)),
      applicableCurrencies: form.promoCurrencies.length ? form.promoCurrencies : ["INR"],
      applicationMode: form.promoApplicationMode,
      allowStacking: form.promoAllowStacking,
      restoreOnRefund: form.promoRestoreOnRefund,
    };

    const consultationConfig: ServiceConsultationConfig | undefined =
      activeCategoryDef.isConsultation
        ? {
            sessionDurationMinutes: Math.max(15, Number(form.sessionDurationMinutes || 30)),
            sessionsCount: Math.max(1, Number(form.sessionsCount || 1)),
            platform: form.consultationPlatform,
            creditConsumptionPolicy: form.creditConsumptionPolicy,
          }
        : undefined;

    return {
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      category: form.category.trim(),
      countryCode:
        form.isGlobal || !form.countryCode || form.countryCode === "GLOBAL"
          ? null
          : form.countryCode.trim().toUpperCase(),
      applicableCountries: form.isGlobal ? [] : form.applicableCountries,
      authorityCode: form.authorityCode.trim() ? form.authorityCode.trim().toUpperCase() : null,
      examCategory: form.examCategory.trim() ? form.examCategory.trim().toUpperCase() : null,
      description: form.description.trim(),
      applicableGoals: form.applicableGoals,
      allowUpgrade: form.allowUpgrade,
      promotionCompatibility: form.promotionCompatibility,
      mockTestConfig: form.mockTestConfig,
      contentMapping: form.contentMapping,
      deliverables: splitLines(form.deliverablesText),
      exclusions: splitLines(form.exclusionsText),
      requiredDocuments: splitLines(form.requiredDocumentsText),
      prerequisites: splitCommas(form.prerequisitesText).map((x) => x.toUpperCase()),
      incompatibleServiceCodes: splitCommas(form.incompatibleServiceCodesText).map((x) =>
        x.toUpperCase()
      ),
      validityDays: Number(form.validityDays) || 30,
      validityModel: form.validityModel,
      validityStartTrigger: form.validityStartTrigger,
      serviceDeliveryDurationDays: Number(form.serviceDeliveryDurationDays) || 30,
      usageLimit: Number(form.usageLimit) || 1,
      minQuantity: Number(form.minQuantity) || 1,
      maxQuantity: Number(form.maxQuantity) || 5,
      allowRenewal: form.allowRenewal,
      allowExtension: form.allowExtension,
      eligibleForIndividualPurchase: form.eligibleForIndividualPurchase,
      eligibleForCustomPackage: form.eligibleForCustomPackage,
      eligibleForPredefinedPackage: form.eligibleForPredefinedPackage,
      portalFeatures: form.portalFeatures,
      deliveryWorkflowType: form.deliveryWorkflowType,
      assignedDepartment: form.assignedDepartment.trim() || "operations",
      prices,
      countryOverrides: form.countryOverrides,
      promotionalOffer,
      ...(consultationConfig ? { consultationConfig } : {}),
    };
  };

  const liveClientPreview = useMemo(() => {
    const inrOrigMinor = Math.round(Math.max(0, Number(form.inrOrigMajor || 0)) * 100);
    const inrPromoMinor =
      form.inrPromoMajor.trim() !== ""
        ? Math.round(Math.max(0, Number(form.inrPromoMajor)) * 100)
        : null;
    const inrTaxBps = Math.round(Math.max(0, Number(form.inrTaxPercent || 0)) * 100);

    const usdOrigMinor = Math.round(Math.max(0, Number(form.usdOrigMajor || 0)) * 100);
    const usdPromoMinor =
      form.usdPromoMajor.trim() !== ""
        ? Math.round(Math.max(0, Number(form.usdPromoMajor)) * 100)
        : null;
    const usdTaxBps = Math.round(Math.max(0, Number(form.usdTaxPercent || 0)) * 100);

    const promoEligibleFor = (persona: ServicePricingPreviewPersona["key"]): { ok: boolean; reason?: string } => {
      if (!form.promoEnabled) return { ok: false, reason: "Promotional offer is disabled." };
      const currency: "INR" | "USD" = persona === "international_usd" ? "USD" : "INR";
      if (!form.promoCurrencies.includes(currency)) {
        return { ok: false, reason: `Offer applies only to ${form.promoCurrencies.join(", ")} pricing.` };
      }
      if (form.promoAudience === "new_registered" && persona === "existing_india") {
        return { ok: false, reason: "Standard pricing applies for existing verified students." };
      }
      if (form.promoAudience === "existing_students" && persona === "new_verified_india") {
        return { ok: false, reason: "Restricted to existing students." };
      }
      return { ok: true };
    };

    const makeQuote = (persona: ServicePricingPreviewPersona["key"]) => {
      const isIntl = persona === "international_usd";
      const currency: "INR" | "USD" = isIntl ? "USD" : "INR";
      const origMinor = isIntl ? usdOrigMinor : inrOrigMinor;
      const candPromoMinor = isIntl ? usdPromoMinor : inrPromoMinor;
      const taxBps = isIntl ? usdTaxBps : inrTaxBps;
      const taxInc = isIntl ? form.usdTaxInclusive : form.inrTaxInclusive;
      const check = promoEligibleFor(persona);
      const promoApplies =
        check.ok &&
        candPromoMinor !== null &&
        candPromoMinor < origMinor &&
        form.promoApplicationMode === "automatic";
      const finalMinor = promoApplies && candPromoMinor !== null ? candPromoMinor : origMinor;
      const savingsMinor = Math.max(0, origMinor - finalMinor);
      const split = splitTax(finalMinor, taxBps, taxInc);
      return {
        currency,
        origMinor,
        finalMinor,
        savingsMinor,
        taxBps,
        taxInc,
        taxMinor: split.taxMinorUnits,
        totalMinor: split.totalMinorUnits,
        promoApplies,
        reason: check.reason,
      };
    };

    return makeQuote(previewPersona);
  }, [form, previewPersona]);

  const handleFetchBackendPreview = async () => {
    setPreviewLoading(true);
    try {
      const payload = buildPayloadFromForm();
      const res = await apiClient.post<{ previews: ServicePricingPreviewPersona[] }>(
        "/services/preview-pricing",
        {
          code: payload.code || "PREVIEW-SERVICE",
          name: payload.name || "Untitled Service",
          prices: payload.prices,
          countryOverrides: payload.countryOverrides,
          promotionalOffer: payload.promotionalOffer,
        }
      );
      setBackendPreviews(res.previews);
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to verify live backend pricing.",
      });
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const payload = buildPayloadFromForm();
      if (editingCode) {
        await apiClient.patch(`/services/${editingCode}`, payload);
        setFeedback({ kind: "ok", text: `Updated service '${editingCode}' and synced pricing rules.` });
      } else {
        await apiClient.post("/services", payload);
        setFeedback({ kind: "ok", text: `Created service '${payload.code}' as Draft for review.` });
      }
      setShowEditor(false);
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to save service.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (
    code: string,
    status: "draft" | "published" | "inactive" | "archived"
  ) => {
    setBusy(true);
    setFeedback(null);
    try {
      await apiClient.patch(`/services/${code}/status`, { status });
      setFeedback({ kind: "ok", text: `Service '${code}' updated to ${status}.` });
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to update service status.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicate = async (code: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await apiClient.post<{ service: MasterServiceRecord }>(
        `/services/${code}/duplicate`,
        {}
      );
      setFeedback({
        kind: "ok",
        text: `Duplicated '${code}' as Draft '${res.service.code}'.`,
      });
      await onRefresh();
    } catch (err) {
      setFeedback({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to duplicate service.",
      });
    } finally {
      setBusy(false);
    }
  };

  const toggleGoal = (goal: StudentGoal) => {
    setForm((prev) => ({
      ...prev,
      applicableGoals: prev.applicableGoals.includes(goal)
        ? prev.applicableGoals.filter((g) => g !== goal)
        : [...prev.applicableGoals, goal],
    }));
  };

  const togglePortalFeature = (key: PortalFeatureKey) => {
    setForm((prev) => ({
      ...prev,
      portalFeatures: prev.portalFeatures.includes(key)
        ? prev.portalFeatures.filter((k) => k !== key)
        : [...prev.portalFeatures, key],
    }));
  };

  const addCountryOverride = () => {
    setForm((prev) => ({
      ...prev,
      countryOverrides: [
        ...prev.countryOverrides,
        {
          countryCode: "AE",
          currency: "USD",
          amountMinorUnits: 5900,
          promoAmountMinorUnits: null,
          taxRateBps: 0,
          taxInclusive: true,
        },
      ],
    }));
  };

  const matchedBackendPersona = backendPreviews?.find((p) => p.key === previewPersona);

  return (
    <div className="ps-card rounded-2xl p-6 text-xs space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--ps-border)] pb-4">
        <div>
          <h2 className="flex items-center gap-2.5 font-serif text-lg font-bold text-[var(--ps-text-primary)]">
            {pricingMatrixMode ? (
              <Tag className="h-5 w-5 text-[var(--ps-accent)]" />
            ) : (
              <Briefcase className="h-5 w-5 text-[var(--ps-blue)]" />
            )}
            <span>
              {pricingMatrixMode
                ? "Regional INR / USD Pricing & Tax Matrix"
                : "Master Service Catalogue & Feature Engine"}{" "}
              ({filtered.length})
            </span>
          </h2>
          <p className="mt-1 text-xs text-[var(--ps-text-secondary)]">
            Category-driven service builder with regional India (INR) & International (USD) pricing, promotional eligibility rules, validity policies, and live 3-persona student preview.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreate("One-on-One Consultation")}
          className="ps-btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          <Plus className="h-4 w-4" />
          <span>Create Service</span>
        </button>
      </div>

      {feedback && (
        <div
          className="flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-medium"
          style={{
            backgroundColor:
              feedback.kind === "ok" ? "var(--ps-emerald-soft)" : "var(--ps-rose-soft)",
            borderColor:
              feedback.kind === "ok"
                ? "var(--ps-badge-emerald-border)"
                : "var(--ps-badge-rose-border)",
            color: feedback.kind === "ok" ? "var(--ps-emerald)" : "var(--ps-rose)",
          }}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="opacity-70 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[230px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ps-text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by service name, code, category, country..."
            aria-label="Search services"
            className="ps-input w-full rounded-xl py-2 pl-9 pr-3 text-xs"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
          className="ps-input rounded-xl px-3 py-2 text-xs"
        >
          <option value="ALL">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          aria-label="Filter by country"
          className="ps-input rounded-xl px-3 py-2 text-xs"
        >
          <option value="ALL">All Countries ({services.length})</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="ps-input rounded-xl px-3 py-2 text-xs"
        >
          <option value="ALL">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Category-Driven 9-Section Service Creator / Editor */}
      {showEditor && (
        <form
          onSubmit={handleSubmit}
          className="ps-card-muted rounded-2xl border p-5 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ps-border)] pb-3">
            <div>
              <h3 className="font-serif text-base font-bold text-[var(--ps-text-primary)]">
                {editingCode
                  ? `Edit Service: ${editingCode}`
                  : "Create Service — Dynamic Category Builder"}
              </h3>
              <p className="text-[11px] text-[var(--ps-text-secondary)]">
                Select a service category to automatically tailor pricing options, workflow rules, and portal access.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="ps-btn-secondary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium"
            >
              <X className="h-3.5 w-3.5" />
              <span>Close Editor</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Left 8 Columns: Sections 1–8 */}
            <div className="space-y-5 xl:col-span-8">
              {/* SECTION 1: Basic Service Information & Category Picker */}
              <section className="ps-card rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-[var(--ps-text-primary)]">
                    1. Basic Service Information
                  </h4>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: "var(--ps-badge-blue-bg)",
                      color: "var(--ps-badge-blue-text)",
                    }}
                  >
                    Category-Driven
                  </span>
                </div>

                {/* Category Cards Grid */}
                <div>
                  <label className="mb-2 block text-[11px] font-medium text-[var(--ps-text-secondary)]">
                    Select Service Category *
                  </label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {SERVICE_CATEGORIES.map((cat) => {
                      const selected = activeCategoryDef.id === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategorySelect(cat.id)}
                          className={`rounded-xl border p-2.5 text-left transition ${
                            selected
                              ? "border-[var(--ps-accent)] bg-[var(--ps-accent-soft)]"
                              : "border-[var(--ps-border)] bg-[var(--ps-surface-muted)] hover:border-[var(--ps-border-strong)]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-semibold text-[var(--ps-text-primary)]">
                              {cat.label}
                            </span>
                            {selected && <Check className="h-3.5 w-3.5 text-[var(--ps-accent)]" />}
                          </div>
                          <p className="mt-0.5 text-[10px] text-[var(--ps-text-muted)] line-clamp-1">
                            {cat.subtitle}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <label className="space-y-1 md:col-span-2">
                    <span className="text-[11px] font-medium text-[var(--ps-text-secondary)]">
                      Service Name *
                    </span>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => {
                        const nameVal = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          name: nameVal,
                          code:
                            !editingCode && !prev.codeManuallyEdited
                              ? generateAutoServiceCode(
                                  nameVal,
                                  prev.countryCode,
                                  prev.isGlobal,
                                  prev.category
                                )
                              : prev.code,
                        }));
                      }}
                      placeholder="e.g. 1-on-1 International Career Consultation"
                      className="ps-input w-full rounded-xl px-3 py-2"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-[var(--ps-text-secondary)]">
                      Service Code * {editingCode ? "(Locked)" : "(Auto-editable)"}
                    </span>
                    <input
                      type="text"
                      required
                      disabled={Boolean(editingCode)}
                      value={form.code}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          code: e.target.value.toUpperCase(),
                          codeManuallyEdited: true,
                        }))
                      }
                      placeholder="e.g. GLOBAL-1ON1-CONSULT"
                      className="ps-input w-full rounded-xl px-3 py-2 font-mono uppercase disabled:opacity-60"
                    />
                  </label>
                </div>

                {/* Searchable Country / Destination Applicability */}
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <div className="space-y-1 md:col-span-2">
                    <span className="text-[11px] font-medium text-[var(--ps-text-secondary)]">
                      Applicable Career Destination
                    </span>
                    <div className="flex flex-col gap-1.5 sm:flex-row">
                      <input
                        type="text"
                        value={countrySearch}
                        onChange={(e) => setCountrySearch(e.target.value)}
                        placeholder="Filter destinations..."
                        aria-label="Filter destination list"
                        className="ps-input rounded-xl px-3 py-2 sm:w-44"
                      />
                      <select
                        value={
                          form.isGlobal
                            ? "GLOBAL"
                            : form.authorityCode === "DHA"
                              ? "AE_DHA"
                              : form.authorityCode === "DOH"
                                ? "AE_DOH"
                                : form.authorityCode === "MOHAP"
                                  ? "AE_MOHAP"
                                  : form.countryCode || "GLOBAL"
                        }
                        onChange={(e) => handleCountrySelection(e.target.value)}
                        aria-label="Select applicable country"
                        className="ps-input flex-1 rounded-xl px-3 py-2"
                      >
                        {filteredCountryOptions.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-[11px] font-medium text-[var(--ps-text-secondary)]">
                        Licensing Board
                      </span>
                      <input
                        type="text"
                        value={form.authorityCode}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, authorityCode: e.target.value }))
                        }
                        placeholder="e.g. CAPR"
                        className="ps-input w-full rounded-xl px-2.5 py-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] font-medium text-[var(--ps-text-secondary)]">
                        Target Exam
                      </span>
                      <input
                        type="text"
                        value={form.examCategory}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, examCategory: e.target.value }))
                        }
                        placeholder="Optional"
                        className="ps-input w-full rounded-xl px-2.5 py-2"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-[11px] font-medium text-[var(--ps-text-secondary)]">
                    Applicable Student Goals
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {GOAL_OPTIONS.map((g) => {
                      const active = form.applicableGoals.includes(g.key);
                      return (
                        <button
                          key={g.key}
                          type="button"
                          onClick={() => toggleGoal(g.key)}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                            active
                              ? "border-[var(--ps-accent)] bg-[var(--ps-accent-soft)] text-[var(--ps-accent)]"
                              : "border-[var(--ps-border)] text-[var(--ps-text-secondary)] hover:bg-[var(--ps-surface-hover)]"
                          }`}
                        >
                          {g.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-[var(--ps-text-secondary)]">
                    Student-Facing Description *
                  </span>
                  <textarea
                    required
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Clear overview displayed to students in catalogue cards and welcome offers..."
                    className="ps-input w-full rounded-xl px-3 py-2"
                  />
                </label>
              </section>

              {/* SECTION 2: Regional Pricing */}
              <section className="ps-card rounded-xl p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-[var(--ps-text-primary)]">
                      2. Regional Pricing (India INR & International USD)
                    </h4>
                    <p className="text-[11px] text-[var(--ps-text-muted)]">
                      Prices are resolved by the student&apos;s validated billing country — never converted from INR to USD automatically.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {/* India Card */}
                  <div className="ps-card-muted rounded-xl p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--ps-text-primary)]">
                        India Billing Price (INR ₹)
                      </span>
                      <span className="text-[10px] font-medium text-[var(--ps-text-muted)]">
                        Billing Country = IN
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Original Price (₹) *
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={form.inrOrigMajor}
                          onChange={(e) =>
                            handleInrPriceOrDiscountChange({ inrOrigMajor: e.target.value })
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Promotional Offer Price (₹)
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={form.inrPromoMajor}
                          onChange={(e) =>
                            handleInrPriceOrDiscountChange({ inrPromoMajor: e.target.value })
                          }
                          placeholder="Leave blank if none"
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Discount Method
                        </span>
                        <select
                          value={form.inrDiscountType}
                          onChange={(e) =>
                            handleInrPriceOrDiscountChange({
                              inrDiscountType: e.target.value as EditorFormState["inrDiscountType"],
                            })
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          <option value="none">No Promotional Discount</option>
                          <option value="fixed">Fixed Amount Off (₹)</option>
                          <option value="percentage">Percentage Off (%)</option>
                        </select>
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Discount Value
                        </span>
                        <input
                          type="number"
                          min={0}
                          disabled={form.inrDiscountType === "none"}
                          value={form.inrDiscountValue}
                          onChange={(e) =>
                            handleInrPriceOrDiscountChange({ inrDiscountValue: e.target.value })
                          }
                          className="ps-input w-full rounded-xl px-3 py-2 disabled:opacity-50"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          India Tax Rate (%)
                        </span>
                        <select
                          value={
                            TAX_PRESET_OPTIONS.some(
                              (opt) => String(opt.pct) === form.inrTaxPercent
                            )
                              ? form.inrTaxPercent
                              : "custom"
                          }
                          onChange={(e) => {
                            if (e.target.value !== "custom") {
                              setForm((prev) => ({ ...prev, inrTaxPercent: e.target.value }));
                            }
                          }}
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          {TAX_PRESET_OPTIONS.map((opt) => (
                            <option key={opt.pct} value={String(opt.pct)}>
                              {opt.label}
                            </option>
                          ))}
                          <option value="custom">Custom ({form.inrTaxPercent}%)</option>
                        </select>
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Tax Display Mode
                        </span>
                        <select
                          value={form.inrTaxInclusive ? "inclusive" : "exclusive"}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              inrTaxInclusive: e.target.value === "inclusive",
                            }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          <option value="inclusive">Tax Inclusive (Included in price)</option>
                          <option value="exclusive">Tax Exclusive (Added at checkout)</option>
                        </select>
                      </label>
                    </div>
                  </div>

                  {/* International Card */}
                  <div className="ps-card-muted rounded-xl p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--ps-text-primary)]">
                        International Flat Price (USD $)
                      </span>
                      <span className="text-[10px] font-medium text-[var(--ps-text-muted)]">
                        Outside India
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Standard USD Price ($) *
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={form.usdOrigMajor}
                          onChange={(e) => setForm({ ...form, usdOrigMajor: e.target.value })}
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Optional USD Promo ($)
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={form.usdPromoMajor}
                          onChange={(e) => setForm({ ...form, usdPromoMajor: e.target.value })}
                          placeholder="Leave blank if none"
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          International Tax Rate (%)
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={50}
                          step="0.5"
                          value={form.usdTaxPercent}
                          onChange={(e) => setForm({ ...form, usdTaxPercent: e.target.value })}
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          International Tax Mode
                        </span>
                        <select
                          value={form.usdTaxInclusive ? "inclusive" : "exclusive"}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              usdTaxInclusive: e.target.value === "inclusive",
                            }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          <option value="inclusive">Tax Inclusive</option>
                          <option value="exclusive">Tax Exclusive</option>
                        </select>
                      </label>
                    </div>

                    {/* Country-Specific Pricing Overrides */}
                    <div className="border-t border-[var(--ps-border)] pt-2.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium text-[var(--ps-text-secondary)]">
                          Country-Specific Price Overrides
                        </span>
                        <button
                          type="button"
                          onClick={addCountryOverride}
                          className="text-[11px] font-semibold text-[var(--ps-blue)] hover:underline"
                        >
                          + Add Country Override
                        </button>
                      </div>
                      {form.countryOverrides.length === 0 ? (
                        <p className="text-[10px] text-[var(--ps-text-muted)]">
                          Optional: Add independent billing-country overrides (GBP, CAD, AUD, EUR, AED, USD) with optional effective date windows.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {form.countryOverrides.map((ov, idx) => (
                            <div
                              key={`${ov.countryCode}-${idx}`}
                              className="space-y-1.5 rounded-lg border border-[var(--ps-border)] bg-[var(--ps-surface)] p-2"
                            >
                              <div className="grid grid-cols-12 items-center gap-1.5">
                                <select
                                  value={ov.countryCode}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setForm((prev) => ({
                                      ...prev,
                                      countryOverrides: prev.countryOverrides.map((row, i) =>
                                        i === idx ? { ...row, countryCode: val } : row
                                      ),
                                    }));
                                  }}
                                  className="ps-input col-span-6 rounded-lg px-2 py-1 text-[11px]"
                                >
                                  {OVERRIDE_COUNTRY_OPTIONS.map((c) => (
                                    <option key={c.code} value={c.code}>
                                      {c.label}
                                    </option>
                                  ))}
                                </select>
                                <select
                                  value={ov.currency}
                                  onChange={(e) => {
                                    const val = e.target.value as SupportedCurrency;
                                    setForm((prev) => ({
                                      ...prev,
                                      countryOverrides: prev.countryOverrides.map((row, i) =>
                                        i === idx ? { ...row, currency: val } : row
                                      ),
                                    }));
                                  }}
                                  aria-label="Override currency"
                                  className="ps-input col-span-5 rounded-lg px-2 py-1 text-[11px]"
                                >
                                  {SUPPORTED_CURRENCIES.map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setForm((prev) => ({
                                      ...prev,
                                      countryOverrides: prev.countryOverrides.filter(
                                        (_, i) => i !== idx
                                      ),
                                    }))
                                  }
                                  className="col-span-1 flex justify-center text-[var(--ps-rose)]"
                                  aria-label="Remove override"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <div className="grid grid-cols-2 gap-1.5">
                                <input
                                  type="number"
                                  min={0}
                                  value={Math.round(ov.amountMinorUnits / 100)}
                                  onChange={(e) => {
                                    const major = Math.max(0, Number(e.target.value || 0));
                                    setForm((prev) => ({
                                      ...prev,
                                      countryOverrides: prev.countryOverrides.map((row, i) =>
                                        i === idx ? { ...row, amountMinorUnits: major * 100 } : row
                                      ),
                                    }));
                                  }}
                                  placeholder="Standard Price"
                                  className="ps-input rounded-lg px-2 py-1 text-[11px]"
                                />
                                <input
                                  type="number"
                                  min={0}
                                  value={
                                    ov.promoAmountMinorUnits !== null &&
                                    ov.promoAmountMinorUnits !== undefined
                                      ? Math.round(ov.promoAmountMinorUnits / 100)
                                      : ""
                                  }
                                  onChange={(e) => {
                                    const raw = e.target.value.trim();
                                    setForm((prev) => ({
                                      ...prev,
                                      countryOverrides: prev.countryOverrides.map((row, i) =>
                                        i === idx
                                          ? {
                                              ...row,
                                              promoAmountMinorUnits:
                                                raw === "" ? null : Math.max(0, Number(raw)) * 100,
                                            }
                                          : row
                                      ),
                                    }));
                                  }}
                                  placeholder="Promo Price (optional)"
                                  className="ps-input rounded-lg px-2 py-1 text-[11px]"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* SECTION 3: Promotional Offers */}
              <section className="ps-card rounded-xl p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-[var(--ps-text-primary)]">
                      3. Promotional Offers & Eligibility
                    </h4>
                    <p className="text-[11px] text-[var(--ps-text-muted)]">
                      Synchronises directly with PhysioSphere&apos;s Coupons & Promotions engine for atomic redemption tracking.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-[var(--ps-text-primary)]">
                    <input
                      type="checkbox"
                      checked={form.promoEnabled}
                      onChange={(e) => setForm({ ...form, promoEnabled: e.target.checked })}
                      className="h-4 w-4 accent-[var(--ps-accent)]"
                    />
                    <span>Enable Promotional Offer</span>
                  </label>
                </div>

                {form.promoEnabled && (
                  <div className="space-y-3 border-t border-[var(--ps-border)] pt-3">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Eligible Student Audience
                        </span>
                        <select
                          value={form.promoAudience}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              promoAudience: e.target.value as ServicePromotionConfig["audience"],
                            })
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          {(
                            Object.keys(AUDIENCE_LABELS) as ServicePromotionConfig["audience"][]
                          ).map((aud) => (
                            <option key={aud} value={aud}>
                              {AUDIENCE_LABELS[aud]}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Application Method
                        </span>
                        <select
                          value={form.promoApplicationMode}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              promoApplicationMode: e.target.value as "automatic" | "manual",
                            })
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          <option value="automatic">Automatic Discount at Checkout</option>
                          <option value="manual">Student Enters Coupon Code</option>
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Synced Coupon Reference
                        </span>
                        <input
                          type="text"
                          value={form.promoCouponCode}
                          onChange={(e) =>
                            setForm({ ...form, promoCouponCode: e.target.value.toUpperCase() })
                          }
                          placeholder="e.g. WELCOME-CONSULT-999"
                          className="ps-input w-full rounded-xl px-3 py-2 font-mono uppercase"
                        />
                      </label>
                    </div>

                    {form.promoAudience === "segments" && (
                      <label className="block space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Target Student Segment Tags (comma-separated)
                        </span>
                        <input
                          type="text"
                          value={form.promoSegmentTagsText}
                          onChange={(e) => setForm({ ...form, promoSegmentTagsText: e.target.value })}
                          placeholder="e.g. UK-LEAD, WEBINAR-ATTENDEE"
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                    )}

                    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Eligibility Window (Days)
                        </span>
                        <input
                          type="number"
                          min={1}
                          value={form.promoRegistrationWindowDays}
                          onChange={(e) =>
                            setForm({ ...form, promoRegistrationWindowDays: e.target.value })
                          }
                          placeholder="30"
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Max Uses / Student
                        </span>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={form.promoMaxRedemptions}
                          onChange={(e) => setForm({ ...form, promoMaxRedemptions: e.target.value })}
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Offer Badge Label
                        </span>
                        <input
                          type="text"
                          value={form.promoBadgeLabel}
                          onChange={(e) => setForm({ ...form, promoBadgeLabel: e.target.value })}
                          placeholder="Special Welcome Offer"
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Offer Start Date
                        </span>
                        <input
                          type="date"
                          value={form.promoStartsAt}
                          onChange={(e) => setForm({ ...form, promoStartsAt: e.target.value })}
                          className="ps-input w-full rounded-xl px-2.5 py-2"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Offer End Date
                        </span>
                        <input
                          type="date"
                          value={form.promoEndsAt}
                          onChange={(e) => setForm({ ...form, promoEndsAt: e.target.value })}
                          className="ps-input w-full rounded-xl px-2.5 py-2"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-[var(--ps-text-secondary)]">
                      <span className="font-medium text-[var(--ps-text-primary)]">
                        Applies To Currencies:
                      </span>
                      {(["INR", "USD"] as const).map((cur) => (
                        <label key={cur} className="inline-flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={form.promoCurrencies.includes(cur)}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                promoCurrencies: e.target.checked
                                  ? Array.from(new Set([...prev.promoCurrencies, cur]))
                                  : prev.promoCurrencies.filter((c) => c !== cur),
                              }))
                            }
                          />
                          <span>{cur}</span>
                        </label>
                      ))}
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={form.promoFirstPurchaseOnly}
                          onChange={(e) =>
                            setForm({ ...form, promoFirstPurchaseOnly: e.target.checked })
                          }
                        />
                        <span>First Service Purchase Only</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={form.promoRequireEmailVerified}
                          onChange={(e) =>
                            setForm({ ...form, promoRequireEmailVerified: e.target.checked })
                          }
                        />
                        <span>Require Verified Email</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={form.promoAllowStacking}
                          onChange={(e) =>
                            setForm({ ...form, promoAllowStacking: e.target.checked })
                          }
                        />
                        <span>Allow Coupon Stacking</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={form.promoRestoreOnRefund}
                          onChange={(e) =>
                            setForm({ ...form, promoRestoreOnRefund: e.target.checked })
                          }
                        />
                        <span>Restore Eligibility on Full Refund</span>
                      </label>
                    </div>
                  </div>
                )}
              </section>

              {/* SECTION 4: Content Mapping & Category-Specific Configuration */}
              <section className="ps-card rounded-xl p-4 space-y-4">
                <h4 className="font-semibold text-[var(--ps-text-primary)]">
                  4. {activeCategoryDef.label} Content Mapping &amp; Configuration
                </h4>

                <ServiceContentMappingSection
                  category={form.category}
                  currentServiceCode={form.code}
                  catalog={contentCatalog}
                  loadingCatalog={loadingCatalog}
                  allServices={services}
                  mockTestConfig={form.mockTestConfig}
                  contentMapping={form.contentMapping}
                  onChangeMockConfig={(nextMock) =>
                    setForm((prev) => ({
                      ...prev,
                      mockTestConfig: nextMock,
                      usageLimit:
                        nextMock.accessModel === "specific_exams" ||
                        nextMock.accessModel === "single_exam"
                          ? String(
                              Math.max(
                                1,
                                nextMock.mappedExamCodes.length *
                                  Math.max(1, nextMock.attemptsPerExam || 1)
                              )
                            )
                          : nextMock.accessModel === "flexible_credits"
                            ? String(Math.max(1, nextMock.pooledCredits || 1))
                            : prev.usageLimit,
                    }))
                  }
                  onChangeContentMapping={(nextMap) =>
                    setForm((prev) => ({ ...prev, contentMapping: nextMap }))
                  }
                />

                {activeCategoryDef.isConsultation ? (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-[var(--ps-text-secondary)]">
                        Session Duration (Minutes)
                      </span>
                      <input
                        type="number"
                        min={10}
                        max={240}
                        value={form.sessionDurationMinutes}
                        onChange={(e) =>
                          setForm({ ...form, sessionDurationMinutes: e.target.value })
                        }
                        className="ps-input w-full rounded-xl px-3 py-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-[var(--ps-text-secondary)]">
                        Number of Sessions Included
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={form.sessionsCount}
                        onChange={(e) => {
                          const cnt = e.target.value;
                          setForm((prev) => ({ ...prev, sessionsCount: cnt, usageLimit: cnt }));
                        }}
                        className="ps-input w-full rounded-xl px-3 py-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-[var(--ps-text-secondary)]">
                        Consultation Platform
                      </span>
                      <select
                        value={form.consultationPlatform}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            consultationPlatform: e.target
                              .value as ServiceConsultationConfig["platform"],
                          })
                        }
                        className="ps-input w-full rounded-xl px-3 py-2"
                      >
                        <option value="google_meet">Google Meet (Calendar Synced)</option>
                        <option value="zoom">Zoom Online Meeting</option>
                        <option value="in_person">In-Person Clinic Office</option>
                        <option value="other">Other Platform</option>
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-[var(--ps-text-secondary)]">
                        Consultation Credit Deduction Rule
                      </span>
                      <select
                        value={form.creditConsumptionPolicy}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            creditConsumptionPolicy: e.target
                              .value as ServiceConsultationConfig["creditConsumptionPolicy"],
                          })
                        }
                        className="ps-input w-full rounded-xl px-3 py-2"
                      >
                        {(
                          Object.keys(
                            CREDIT_POLICY_LABELS
                          ) as ServiceConsultationConfig["creditConsumptionPolicy"][]
                        ).map((k) => (
                          <option key={k} value={k}>
                            {CREDIT_POLICY_LABELS[k]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="inline-flex items-center gap-2 text-[11px] text-[var(--ps-text-secondary)] md:col-span-2">
                      <input
                        type="checkbox"
                        checked={form.allowSubsequentPurchases}
                        onChange={(e) =>
                          setForm({ ...form, allowSubsequentPurchases: e.target.checked })
                        }
                      />
                      <span>
                        Allow students to book subsequent paid sessions at standard pricing after initial offer
                      </span>
                    </label>
                  </div>
                ) : activeCategoryDef.isExam ? (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-[var(--ps-text-secondary)]">
                        Included Examination Attempts / Credits
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={form.usageLimit}
                        onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                        className="ps-input w-full rounded-xl px-3 py-2"
                      />
                    </label>
                    <div className="ps-card-muted flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] text-[var(--ps-text-secondary)]">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--ps-emerald)]" />
                      <span>Paid-only examination enforcement active automatically.</span>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <label className="space-y-1">
                      <span className="text-[11px] text-[var(--ps-text-secondary)]">
                        Estimated Delivery Turnaround (Days)
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={form.serviceDeliveryDurationDays}
                        onChange={(e) =>
                          setForm({ ...form, serviceDeliveryDurationDays: e.target.value })
                        }
                        className="ps-input w-full rounded-xl px-3 py-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px] text-[var(--ps-text-secondary)]">
                        Required Student Documents (one per line)
                      </span>
                      <textarea
                        rows={2}
                        value={form.requiredDocumentsText}
                        onChange={(e) =>
                          setForm({ ...form, requiredDocumentsText: e.target.value })
                        }
                        placeholder="Passport, Degree Certificate, Experience Letter..."
                        className="ps-input w-full rounded-xl px-3 py-2"
                      />
                    </label>
                  </div>
                )}
              </section>

              {/* SECTION 5: Service Validity */}
              <section className="ps-card rounded-xl p-4 space-y-3">
                <h4 className="font-semibold text-[var(--ps-text-primary)]">
                  5. Service Validity & Access Lifecycle
                </h4>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  <label className="space-y-1">
                    <span className="text-[11px] text-[var(--ps-text-secondary)]">
                      Validity Period (Days)
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={730}
                      value={form.validityDays}
                      onChange={(e) => setForm({ ...form, validityDays: e.target.value })}
                      className="ps-input w-full rounded-xl px-3 py-2"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[var(--ps-text-secondary)]">
                      Validity Type
                    </span>
                    <select
                      value={form.validityModel}
                      onChange={(e) => setForm({ ...form, validityModel: e.target.value })}
                      className="ps-input w-full rounded-xl px-3 py-2"
                    >
                      {Object.entries(VALIDITY_MODEL_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[var(--ps-text-secondary)]">
                      Validity Starts From
                    </span>
                    <select
                      value={form.validityStartTrigger}
                      onChange={(e) => setForm({ ...form, validityStartTrigger: e.target.value })}
                      className="ps-input w-full rounded-xl px-3 py-2"
                    >
                      {Object.entries(START_TRIGGER_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[var(--ps-text-secondary)]">
                      Included Credits / Uses
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={500}
                      value={form.usageLimit}
                      onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                      className="ps-input w-full rounded-xl px-3 py-2"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-5 pt-1 text-[11px] text-[var(--ps-text-secondary)]">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.allowExtension}
                      onChange={(e) => setForm({ ...form, allowExtension: e.target.checked })}
                    />
                    <span>Allow Admin Validity Extension</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.allowRenewal}
                      onChange={(e) => setForm({ ...form, allowRenewal: e.target.checked })}
                    />
                    <span>Allow Student Renewal</span>
                  </label>
                </div>
              </section>

              {/* SECTION 6: Package Eligibility */}
              <section className="ps-card rounded-xl p-4 space-y-3">
                <h4 className="font-semibold text-[var(--ps-text-primary)]">
                  6. Package & Standalone Purchase Eligibility
                </h4>
                <div className="flex flex-wrap gap-5 text-[11px] text-[var(--ps-text-secondary)]">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.eligibleForIndividualPurchase}
                      onChange={(e) =>
                        setForm({ ...form, eligibleForIndividualPurchase: e.target.checked })
                      }
                    />
                    <span>Allow Standalone Purchase</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.eligibleForPredefinedPackage}
                      onChange={(e) =>
                        setForm({ ...form, eligibleForPredefinedPackage: e.target.checked })
                      }
                    />
                    <span>Include in Predefined Packages</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.eligibleForCustomPackage}
                      onChange={(e) =>
                        setForm({ ...form, eligibleForCustomPackage: e.target.checked })
                      }
                    />
                    <span>Include in Custom Package Builder</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.allowUpgrade}
                      onChange={(e) => setForm({ ...form, allowUpgrade: e.target.checked })}
                    />
                    <span>Upgrade Eligible</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <span>Promo Stacking Rule:</span>
                    <select
                      value={form.promotionCompatibility}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          promotionCompatibility: e.target.value as PromotionCompatibility,
                        })
                      }
                      className="ps-input rounded-lg px-2 py-1 text-[11px]"
                    >
                      {PROMOTION_COMPATIBILITIES.map((pc) => (
                        <option key={pc} value={pc}>
                          {pc.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3 md:w-64">
                  <label className="space-y-1">
                    <span className="text-[11px] text-[var(--ps-text-secondary)]">
                      Min Order Quantity
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={form.minQuantity}
                      onChange={(e) => setForm({ ...form, minQuantity: e.target.value })}
                      className="ps-input w-full rounded-xl px-3 py-1.5"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-[var(--ps-text-secondary)]">
                      Max Order Quantity
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={form.maxQuantity}
                      onChange={(e) => setForm({ ...form, maxQuantity: e.target.value })}
                      className="ps-input w-full rounded-xl px-3 py-1.5"
                    />
                  </label>
                </div>
              </section>

              {/* SECTION 7: Student Portal Access */}
              <section className="ps-card rounded-xl p-4 space-y-3">
                <h4 className="font-semibold text-[var(--ps-text-primary)]">
                  7. Student Portal Features Unlocked After Purchase
                </h4>
                <div className="flex flex-wrap gap-2">
                  {PORTAL_FEATURE_OPTIONS.map((opt) => {
                    const active = form.portalFeatures.includes(opt.key);
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => togglePortalFeature(opt.key)}
                        className={`rounded-xl border px-3 py-1.5 text-[11px] font-medium transition ${
                          active
                            ? "border-[var(--ps-emerald)] bg-[var(--ps-emerald-soft)] text-[var(--ps-emerald)]"
                            : "border-[var(--ps-border)] text-[var(--ps-text-secondary)] hover:bg-[var(--ps-surface-hover)]"
                        }`}
                      >
                        {active ? "✓ " : ""}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* SECTION 8: Expandable Advanced Settings */}
              <section className="ps-card rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setAdvancedOpen((v) => !v)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left font-semibold text-[var(--ps-text-primary)] hover:bg-[var(--ps-surface-hover)]"
                >
                  <span>8. Advanced Settings (Deliverables, Exclusions, Prerequisites & Operations)</span>
                  {advancedOpen ? (
                    <ChevronDown className="h-4 w-4 text-[var(--ps-text-muted)]" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-[var(--ps-text-muted)]" />
                  )}
                </button>

                {advancedOpen && (
                  <div className="border-t border-[var(--ps-border)] p-4 space-y-3">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Included Deliverables (one per line)
                        </span>
                        <textarea
                          rows={3}
                          value={form.deliverablesText}
                          onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })}
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Service Exclusions (one per line)
                        </span>
                        <textarea
                          rows={3}
                          value={form.exclusionsText}
                          onChange={(e) => setForm({ ...form, exclusionsText: e.target.value })}
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Prerequisite Service Codes (comma-separated)
                        </span>
                        <input
                          type="text"
                          value={form.prerequisitesText}
                          onChange={(e) => setForm({ ...form, prerequisitesText: e.target.value })}
                          placeholder="e.g. UK-HCPC-BASE"
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Incompatible Service Codes (comma-separated)
                        </span>
                        <input
                          type="text"
                          value={form.incompatibleServiceCodesText}
                          onChange={(e) =>
                            setForm({ ...form, incompatibleServiceCodesText: e.target.value })
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Operational Delivery Workflow
                        </span>
                        <select
                          value={form.deliveryWorkflowType}
                          onChange={(e) =>
                            setForm({ ...form, deliveryWorkflowType: e.target.value })
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          {Object.entries(WORKFLOW_LABELS).map(([k, label]) => (
                            <option key={k} value={k}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-1">
                        <span className="text-[11px] text-[var(--ps-text-secondary)]">
                          Assigned Department
                        </span>
                        <input
                          type="text"
                          value={form.assignedDepartment}
                          onChange={(e) => setForm({ ...form, assignedDepartment: e.target.value })}
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </section>

              {/* Save Action */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  className="ps-btn-secondary rounded-xl px-4 py-2.5 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="ps-btn-primary rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-60"
                >
                  {busy
                    ? "Saving Service..."
                    : editingCode
                      ? "Save Changes & Sync Rules"
                      : "Save Service as Draft"}
                </button>
              </div>
            </div>

            {/* Right 4 Columns: SECTION 9 Live Student-Facing Preview */}
            <aside className="xl:col-span-4">
              <div className="ps-card sticky top-20 rounded-2xl border p-4 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="flex items-center gap-1.5 font-semibold text-[var(--ps-text-primary)]">
                    <Sparkles className="h-4 w-4 text-[var(--ps-accent)]" />
                    <span>9. Live Student-Facing Preview</span>
                  </h4>
                  <button
                    type="button"
                    disabled={previewLoading}
                    onClick={() => void handleFetchBackendPreview()}
                    className="text-[11px] font-semibold text-[var(--ps-blue)] hover:underline disabled:opacity-50"
                  >
                    {previewLoading ? "Checking..." : "Verify via Backend"}
                  </button>
                </div>

                {/* 3 Persona Toggle */}
                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--ps-surface-muted)] p-1">
                  {[
                    { key: "new_verified_india" as const, label: "New India" },
                    { key: "existing_india" as const, label: "Existing India" },
                    { key: "international_usd" as const, label: "Intl (USD)" },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setPreviewPersona(tab.key)}
                      className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                        previewPersona === tab.key
                          ? "bg-[var(--ps-surface)] text-[var(--ps-text-primary)] shadow-sm"
                          : "text-[var(--ps-text-muted)] hover:text-[var(--ps-text-primary)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Simulated Student Card */}
                <div className="rounded-2xl border border-[var(--ps-accent)]/40 bg-[var(--ps-surface-muted)] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase"
                      style={{
                        backgroundColor: liveClientPreview.promoApplies
                          ? "var(--ps-badge-gold-bg)"
                          : "var(--ps-badge-slate-bg)",
                        color: liveClientPreview.promoApplies
                          ? "var(--ps-badge-gold-text)"
                          : "var(--ps-badge-slate-text)",
                      }}
                    >
                      {liveClientPreview.promoApplies
                        ? form.promoBadgeLabel || "Special Offer"
                        : activeCategoryDef.label}
                    </span>
                    <span className="text-[10px] text-[var(--ps-text-muted)]">
                      {form.validityDays || 30}d validity
                    </span>
                  </div>

                  <div>
                    <h5 className="font-serif text-base font-bold text-[var(--ps-text-primary)]">
                      {form.name || "Untitled PhysioSphere Service"}
                    </h5>
                    <p className="mt-1 text-[11px] text-[var(--ps-text-secondary)]">
                      {form.description || "Student description appears here..."}
                    </p>
                  </div>

                  {/* Price Block */}
                  <div className="rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface)] p-3 space-y-1.5">
                    <div className="flex flex-wrap items-baseline gap-2">
                      {liveClientPreview.promoApplies && liveClientPreview.savingsMinor > 0 && (
                        <span className="text-xs text-[var(--ps-text-muted)] line-through">
                          {formatMoney(
                            liveClientPreview.currency,
                            liveClientPreview.origMinor
                          )}
                        </span>
                      )}
                      <span className="font-serif text-2xl font-bold text-[var(--ps-accent)]">
                        {formatMoney(liveClientPreview.currency, liveClientPreview.finalMinor)}
                      </span>
                      {liveClientPreview.promoApplies && liveClientPreview.savingsMinor > 0 && (
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                          style={{
                            backgroundColor: "var(--ps-badge-emerald-bg)",
                            color: "var(--ps-badge-emerald-text)",
                          }}
                        >
                          You Save{" "}
                          {formatMoney(
                            liveClientPreview.currency,
                            liveClientPreview.savingsMinor
                          )}
                        </span>
                      )}
                    </div>

                    <div className="text-[10px] text-[var(--ps-text-muted)]">
                      {liveClientPreview.taxBps > 0
                        ? liveClientPreview.taxInc
                          ? `Includes ${Math.round(liveClientPreview.taxBps / 100)}% tax (${formatMoney(liveClientPreview.currency, liveClientPreview.taxMinor)}) · Checkout Total: ${formatMoney(liveClientPreview.currency, liveClientPreview.totalMinor)}`
                          : `+ ${Math.round(liveClientPreview.taxBps / 100)}% tax (${formatMoney(liveClientPreview.currency, liveClientPreview.taxMinor)}) · Checkout Total: ${formatMoney(liveClientPreview.currency, liveClientPreview.totalMinor)}`
                        : `Zero additional tax · Checkout Total: ${formatMoney(liveClientPreview.currency, liveClientPreview.totalMinor)}`}
                    </div>

                    {!liveClientPreview.promoApplies && liveClientPreview.reason && (
                      <div className="text-[10px] text-[var(--ps-text-secondary)]">
                        Note: {liveClientPreview.reason}
                      </div>
                    )}
                  </div>

                  {activeCategoryDef.isConsultation && (
                    <div className="flex items-center gap-3 text-[11px] text-[var(--ps-text-secondary)]">
                      <span className="inline-flex items-center gap-1">
                        <Video className="h-3.5 w-3.5 text-[var(--ps-blue)]" />
                        Google Meet
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="h-3.5 w-3.5 text-[var(--ps-accent)]" />
                        {form.sessionDurationMinutes} mins · {form.sessionsCount} session
                      </span>
                    </div>
                  )}

                  <div className="ps-btn-primary w-full rounded-xl py-2 text-center text-xs font-semibold">
                    {activeCategoryDef.isConsultation
                      ? "Book My Consultation"
                      : "Purchase Service"}
                  </div>
                </div>

                {matchedBackendPersona?.quote && (
                  <div
                    className="rounded-xl border px-3 py-2 text-[10px]"
                    style={{
                      backgroundColor: "var(--ps-badge-emerald-bg)",
                      borderColor: "var(--ps-badge-emerald-border)",
                      color: "var(--ps-badge-emerald-text)",
                    }}
                  >
                    <p className="font-semibold">Backend Authoritative Quote Verified:</p>
                    <p className="mt-0.5">
                      Total Payable:{" "}
                      {formatMoney(
                        matchedBackendPersona.quote.currency,
                        matchedBackendPersona.quote.totalMinorUnits
                      )}{" "}
                      · Promo:{" "}
                      {matchedBackendPersona.quote.promoApplied
                        ? `Applied (${matchedBackendPersona.quote.promoCode || "Auto"})`
                        : matchedBackendPersona.quote.promoIneligibleReason || "Standard price"}
                    </p>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </form>
      )}

      {/* Services Catalogue Table / Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((s) => {
          const inr = s.prices.find((p) => p.currency === "INR");
          const usd = s.prices.find((p) => p.currency === "USD");
          const inrPromo =
            inr?.promoAmountMinorUnits !== null && inr?.promoAmountMinorUnits !== undefined
              ? inr.promoAmountMinorUnits
              : null;
          const inrSavings =
            inr && inrPromo !== null && inr.amountMinorUnits > inrPromo
              ? inr.amountMinorUnits - inrPromo
              : 0;
          const statusStyle =
            s.status === "published"
              ? {
                  bg: "var(--ps-badge-emerald-bg)",
                  text: "var(--ps-badge-emerald-text)",
                }
              : s.status === "draft"
                ? { bg: "var(--ps-badge-amber-bg)", text: "var(--ps-badge-amber-text)" }
                : { bg: "var(--ps-badge-slate-bg)", text: "var(--ps-badge-slate-text)" };

          return (
            <div
              key={s.code}
              className="ps-card rounded-2xl p-4 flex flex-col justify-between gap-4 transition hover:border-[var(--ps-border-strong)]"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] font-bold text-[var(--ps-blue)]">
                      {s.code}
                    </span>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                      style={{ backgroundColor: statusStyle.bg, color: statusStyle.text }}
                    >
                      {s.status}
                    </span>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: "var(--ps-badge-slate-bg)",
                        color: "var(--ps-badge-slate-text)",
                      }}
                    >
                      {s.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-[var(--ps-text-muted)]">
                    <Globe className="h-3 w-3" />
                    <span>
                      {s.countryCode
                        ? `${s.countryCode}${s.authorityCode ? ` · ${s.authorityCode}` : ""}`
                        : "Global"}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[var(--ps-text-primary)]">{s.name}</h3>
                  <p className="mt-0.5 text-[11px] text-[var(--ps-text-secondary)] line-clamp-2">
                    {s.description}
                  </p>
                </div>

                {/* Regional Price Strip */}
                <div className="ps-card-muted grid grid-cols-1 gap-2 rounded-xl p-3 sm:grid-cols-2">
                  <div>
                    <div className="text-[10px] font-medium text-[var(--ps-text-muted)]">
                      India Billing (INR)
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-baseline gap-1.5">
                      {inr && inrSavings > 0 && inrPromo !== null ? (
                        <>
                          <span className="text-[11px] text-[var(--ps-text-muted)] line-through">
                            {formatMoney("INR", inr.amountMinorUnits)}
                          </span>
                          <span className="text-sm font-bold text-[var(--ps-accent)]">
                            {formatMoney("INR", inrPromo)}
                          </span>
                          <span
                            className="rounded-full px-1.5 py-0.5 text-[9px] font-bold"
                            style={{
                              backgroundColor: "var(--ps-badge-emerald-bg)",
                              color: "var(--ps-badge-emerald-text)",
                            }}
                          >
                            Save {formatMoney("INR", inrSavings)}
                          </span>
                        </>
                      ) : (
                        <span className="text-sm font-bold text-[var(--ps-text-primary)]">
                          {inr ? formatMoney("INR", inr.amountMinorUnits) : "₹0"}
                        </span>
                      )}
                    </div>
                    {inr && (
                      <div className="text-[10px] text-[var(--ps-text-muted)]">
                        {Math.round(inr.taxRateBps / 100)}% GST ·{" "}
                        {inr.taxInclusive !== false ? "Tax Inclusive" : "Tax Extra"}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="text-[10px] font-medium text-[var(--ps-text-muted)]">
                      International Flat (USD)
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[var(--ps-text-primary)]">
                      {usd ? formatMoney("USD", usd.amountMinorUnits) : "Not priced"}
                    </div>
                    <div className="text-[10px] text-[var(--ps-text-muted)]">
                      {usd && usd.taxRateBps > 0
                        ? `${Math.round(usd.taxRateBps / 100)}% tax`
                        : "Direct USD flat billing"}
                    </div>
                  </div>
                </div>

                {/* Metadata & Eligibility Pills */}
                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  <span className="rounded-lg border border-[var(--ps-border)] px-2 py-0.5 text-[var(--ps-text-secondary)]">
                    Validity: {s.validityDays}d from{" "}
                    {START_TRIGGER_LABELS[s.validityStartTrigger] || "activation"} ·{" "}
                    {s.usageLimit} credit{s.usageLimit === 1 ? "" : "s"}
                  </span>
                  {(s.mappedExamCount ?? s.mockTestConfig?.mappedExamCodes?.length ?? 0) > 0 && (
                    <span
                      className="rounded-lg px-2 py-0.5 font-semibold"
                      style={{
                        backgroundColor: "var(--ps-badge-blue-bg)",
                        color: "var(--ps-badge-blue-text)",
                      }}
                    >
                      {s.mappedExamCount ?? s.mockTestConfig?.mappedExamCodes?.length ?? 0} Mapped Mocks
                    </span>
                  )}
                  {typeof s.activeStudentCount === "number" && (
                    <span className="rounded-lg border border-[var(--ps-border)] px-2 py-0.5 text-[var(--ps-text-secondary)]">
                      {s.activeStudentCount} Active Student{s.activeStudentCount === 1 ? "" : "s"}
                    </span>
                  )}
                  {(s.countryOverrides?.length ?? 0) > 0 && (
                    <span className="rounded-lg border border-[var(--ps-border)] px-2 py-0.5 text-[var(--ps-text-muted)]">
                      +{s.countryOverrides!.length} Country Override(s)
                    </span>
                  )}
                  {s.promotionalOffer?.enabled && (
                    <span
                      className="rounded-lg px-2 py-0.5 font-semibold"
                      style={{
                        backgroundColor: "var(--ps-badge-gold-bg)",
                        color: "var(--ps-badge-gold-text)",
                      }}
                    >
                      Promo: {AUDIENCE_LABELS[s.promotionalOffer.audience]}
                      {s.promotionalOffer.registrationWindowDays
                        ? ` · ${s.promotionalOffer.registrationWindowDays}d`
                        : ""}
                    </span>
                  )}
                  <span className="rounded-lg border border-[var(--ps-border)] px-2 py-0.5 text-[var(--ps-text-muted)]">
                    {[
                      s.eligibleForIndividualPurchase && "Standalone",
                      s.eligibleForPredefinedPackage && "Packages",
                      s.eligibleForCustomPackage && "Custom Builder",
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Internal Only"}
                  </span>
                </div>
              </div>

              {/* Action Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ps-border)] pt-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium"
                  >
                    <Edit3 className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDuplicate(s.code)}
                    className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedInspectorCode((prev) => (prev === s.code ? null : s.code))
                    }
                    className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium"
                  >
                    <Layers className="h-3 w-3" />
                    <span>
                      {expandedInspectorCode === s.code ? "Hide Content" : "Inspect Content"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryService(s)}
                    className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium"
                  >
                    <History className="h-3 w-3" />
                    <span>History ({s.version})</span>
                  </button>
                </div>

                {expandedInspectorCode === s.code && (
                  <div className="mt-3 w-full rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface-muted)] p-3 text-[11px]">
                    <p className="font-semibold text-[var(--ps-text-primary)]">
                      Mapped Content &amp; Entitlement Rules ({s.code})
                    </p>
                    <p className="mt-1 text-[var(--ps-text-secondary)]">
                      Mock Access Model:{" "}
                      <strong>{s.mockTestConfig?.accessModel || "none"}</strong> · Attempts per
                      Mock: <strong>{s.mockTestConfig?.attemptsPerExam ?? 1}</strong> · Mapped
                      Exams:{" "}
                      <span className="font-mono">
                        {s.mockTestConfig?.mappedExamCodes?.length
                          ? s.mockTestConfig.mappedExamCodes.join(", ")
                          : "None"}
                      </span>
                    </p>
                    {(s.contentMapping?.coachingProgrammeCodes?.length ||
                      s.contentMapping?.studyMaterialIds?.length ||
                      s.contentMapping?.documentWorkflowTemplate ||
                      s.contentMapping?.combinedServiceCodes?.length) ? (
                      <p className="mt-1 text-[var(--ps-text-muted)]">
                        Resources:{" "}
                        {[
                          s.contentMapping?.coachingProgrammeCodes?.length
                            ? `Coaching: ${s.contentMapping.coachingProgrammeCodes.join(", ")}`
                            : null,
                          s.contentMapping?.studyMaterialIds?.length
                            ? `${s.contentMapping.studyMaterialIds.length} Study Material(s)`
                            : null,
                          s.contentMapping?.documentWorkflowTemplate
                            ? `Workflow: ${s.contentMapping.documentWorkflowTemplate}`
                            : null,
                          s.contentMapping?.combinedServiceCodes?.length
                            ? `Combined: ${s.contentMapping.combinedServiceCodes.join(", ")}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    ) : null}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  {s.status !== "published" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleStatusChange(s.code, "published")}
                      className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: "var(--ps-badge-emerald-bg)",
                        color: "var(--ps-badge-emerald-text)",
                      }}
                    >
                      Publish
                    </button>
                  )}
                  {s.status === "published" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleStatusChange(s.code, "inactive")}
                      className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: "var(--ps-badge-amber-bg)",
                        color: "var(--ps-badge-amber-text)",
                      }}
                    >
                      Deactivate
                    </button>
                  )}
                  {s.status !== "archived" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleStatusChange(s.code, "archived")}
                      className="rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[var(--ps-text-muted)] hover:text-[var(--ps-rose)]"
                    >
                      Archive
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="ps-card-muted rounded-2xl p-8 text-center text-xs text-[var(--ps-text-muted)]">
          <Layers className="mx-auto mb-2 h-6 w-6 opacity-50" />
          No services match your active filters.
        </div>
      )}

      {/* Pricing & Revision History Modal */}
      {historyService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="ps-card max-w-lg w-full rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--ps-border)] pb-3">
              <div>
                <h3 className="font-serif text-base font-bold text-[var(--ps-text-primary)]">
                  Pricing & Version History — {historyService.code}
                </h3>
                <p className="text-[11px] text-[var(--ps-text-secondary)]">
                  Current Version v{historyService.version} · Existing purchases retain their original transaction pricing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryService(null)}
                className="ps-btn-secondary rounded-lg p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {(historyService.versionHistory || []).length === 0 ? (
                <p className="text-xs text-[var(--ps-text-muted)]">
                  No recorded version changes yet.
                </p>
              ) : (
                [...(historyService.versionHistory || [])]
                  .reverse()
                  .map((v) => {
                    const vInr = v.prices.find((p) => p.currency === "INR");
                    const vUsd = v.prices.find((p) => p.currency === "USD");
                    return (
                      <div key={v.version} className="ps-card-muted rounded-xl p-3 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[var(--ps-text-primary)]">
                            Version v{v.version}
                          </span>
                          <span className="text-[10px] text-[var(--ps-text-muted)]">
                            {new Date(v.updatedAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--ps-text-secondary)]">{v.summary}</p>
                        <div className="flex flex-wrap gap-3 text-[11px] text-[var(--ps-text-primary)]">
                          <span>
                            INR:{" "}
                            {vInr ? formatMoney("INR", vInr.amountMinorUnits) : "N/A"}
                            {vInr?.promoAmountMinorUnits !== null &&
                            vInr?.promoAmountMinorUnits !== undefined
                              ? ` (Promo: ${formatMoney("INR", vInr.promoAmountMinorUnits)})`
                              : ""}
                          </span>
                          <span>
                            USD: {vUsd ? formatMoney("USD", vUsd.amountMinorUnits) : "N/A"}
                          </span>
                          <span>Validity: {v.validityDays}d</span>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
