export const STUDENT_GOALS = [
  "complete_licensing",
  "documentation_only",
  "credential_evaluation",
  "mock_exams_only",
  "exam_coaching",
  "topic_preparation",
  "personal_mentorship",
  "country_guidance",
  "custom_package",
] as const;
export type StudentGoal = (typeof STUDENT_GOALS)[number];

export const STUDENT_GOAL_LABELS: Record<
  StudentGoal,
  { title: string; subtitle: string }
> = {
  complete_licensing: {
    title: "Complete International Licensing Assistance",
    subtitle: "End-to-end pathway, documentation, and exam training tailored to your country",
  },
  documentation_only: {
    title: "Documentation Assistance Only",
    subtitle: "CIF, experience letters, SOP Mapping, PSV, and document verification",
  },
  credential_evaluation: {
    title: "Credential Evaluation Assistance Only",
    subtitle: "FCCPT, CAPR, or CORU curriculum & qualification recognition filing",
  },
  mock_exams_only: {
    title: "Mock Examinations Only",
    subtitle: "Authentic server-timed licensure CBT mocks, analytics, and performance review",
  },
  exam_coaching: {
    title: "Examination Coaching Programme",
    subtitle: "Live clinical cohort classes, structured study plan, topic drills, and mocks",
  },
  topic_preparation: {
    title: "Topic-Wise Preparation",
    subtitle: "Subject-by-subject MCQ drills, clinical systems revision, and bookmarks",
  },
  personal_mentorship: {
    title: "Personal Clinical Mentorship",
    subtitle: "1-on-1 faculty guidance, scheduled sessions, and tailored study plans",
  },
  country_guidance: {
    title: "Country Selection Guidance",
    subtitle: "Explore, compare, and receive counsellor recommendations before deciding",
  },
  custom_package: {
    title: "Custom Service Package",
    subtitle: "Activate only the specific standalone services and mock packs you built",
  },
};

export type PortalFeatureKey =
  | "journey_pathway"
  | "country_discovery"
  | "country_consultation"
  | "document_vault"
  | "hcpc_sop_workspace"
  | "coru_workspace"
  | "exam_centre"
  | "topic_practice"
  | "coaching_programme"
  | "study_planner"
  | "performance_analytics"
  | "mentor_guidance"
  | "appointments";

export type DashboardVariant =
  | "destination_undecided"
  | "complete_licensing"
  | "documentation_assistance"
  | "mock_exam_prep"
  | "coaching_prep"
  | "topic_practice"
  | "custom_package";

export interface DynamicNavChild {
  key: string;
  label: string;
  href: string;
  featureKey?: PortalFeatureKey;
  badge?: string;
}

export interface DynamicNavItem {
  key: string;
  label: string;
  href: string;
  iconKey:
    | "dashboard"
    | "countries"
    | "consultation"
    | "journey"
    | "my_services"
    | "preparation"
    | "performance"
    | "packages"
    | "purchases"
    | "profile"
    | "support"
    | "settings";
  badge?: string;
  count?: number;
  children?: DynamicNavChild[];
}

export interface ActiveServiceSummary {
  id: string;
  sourceItemCode: string;
  serviceCode: string | null;
  serviceName: string;
  examCategory: string | null;
  entitlementType: string;
  purchasedQuantity: number;
  totalCredits: number;
  remainingCredits: number;
  validFrom: string;
  validUntil: string;
  deliveryDeadlineAt: string | null;
  deliveryWorkflowType: string | null;
  deliveryStatus: string;
  portalFeatures: string[];
  purchasePriceMinorUnits: number;
  purchaseCurrency: string | null;
  status: string;
}

export interface PersonalisedStudentExperience {
  studentId: string;
  destinationDecision: "decided" | "not_decided";
  targetCountryCode: string | null;
  targetAuthorityCode: string | null;
  targetExamCode: string | null;
  primaryGoal: StudentGoal | null;
  secondaryGoals: StudentGoal[];
  workspaceMode?: "pre_activation" | "consultation_only" | "active_paid";
  dashboardVariant: DashboardVariant;
  activeFeatures: PortalFeatureKey[];
  showExamStats: boolean;
  showDocumentationChecklist: boolean;
  showJourney: boolean;
  sidebar: DynamicNavItem[];
  activeServices: ActiveServiceSummary[];
  pendingActivationServices: {
    id: string;
    serviceCode: string | null;
    serviceName: string;
    validityStartTrigger: string;
    validityDays: number;
    status: string;
  }[];
  expiredServices: {
    id: string;
    sourceItemCode: string;
    serviceCode: string | null;
    serviceName: string;
    examCategory: string | null;
    validUntil: string;
    deliveryStatus: string;
    status: string;
  }[];
}

export interface ServiceRegionalPrice {
  currency: "INR" | "USD";
  amountMinorUnits: number;
  taxRateBps: number;
  taxInclusive?: boolean;
  promoAmountMinorUnits?: number | null;
  discountType?: "none" | "fixed" | "percentage";
  discountValue?: number;
}

export interface ServiceCountryPriceOverride {
  countryCode: string;
  currency: "INR" | "USD";
  amountMinorUnits: number;
  promoAmountMinorUnits?: number | null;
  taxRateBps: number;
  taxInclusive?: boolean;
}

export interface ServiceConsultationConfig {
  sessionDurationMinutes: number;
  sessionsCount: number;
  platform: "google_meet" | "zoom" | "in_person" | "other";
  creditConsumptionPolicy: "on_booking" | "on_completion" | "on_completion_or_no_show";
}

export interface ServicePromotionConfig {
  enabled: boolean;
  linkedCouponCode?: string | null;
  badgeLabel?: string | null;
  headline?: string | null;
  audience: "all" | "new_registered" | "existing_students" | "segments";
  segmentTags: string[];
  requireEmailVerified: boolean;
  firstPurchaseOnly: boolean;
  registrationWindowDays?: number | null;
  validFrom?: string | null;
  validUntil?: string | null;
  maxRedemptionsPerStudent: number;
  applicableCurrencies: ("INR" | "USD")[];
  applicationMode: "automatic" | "manual";
  allowStacking: boolean;
  restoreOnRefund: boolean;
}

export interface ServiceWelcomeOffer {
  heading: string;
  serviceCode: string;
  serviceName: string;
  description: string;
  deliverables: string[];
  ctaLabel: string;
  sessionDurationMinutes: number;
  sessionsCount: number;
  platform: string;
  validityDays: number;
  billingCountryCode: string;
  currency: "INR" | "USD";
  originalAmountMinorUnits: number;
  finalAmountMinorUnits: number;
  savingsMinorUnits: number;
  taxRateBps: number;
  taxInclusive: boolean;
  taxMinorUnits: number;
  totalPayableMinorUnits: number;
  promoApplied: boolean;
  promoCode: string | null;
  promoBadgeLabel: string | null;
  promoExpiresAt: string | null;
  promoIneligibleReason: string | null;
  paidConsultationDisclaimer: string;
}

export interface ServicePricingPreviewPersona {
  key: "new_verified_india" | "existing_india" | "international_usd";
  label: string;
  available: boolean;
  error?: string;
  quote?: {
    billingCountryCode: string;
    currency: "INR" | "USD";
    originalUnitMinorUnits: number;
    promoUnitMinorUnits: number;
    unitSavingsMinorUnits: number;
    taxRateBps: number;
    taxInclusive: boolean;
    taxMinorUnits: number;
    totalMinorUnits: number;
    promoApplied: boolean;
    promoCode: string | null;
    promoBadgeLabel: string | null;
    promoExpiresAt: string | null;
    promoIneligibleReason: string | null;
  };
}

export interface MasterServiceRecord {
  _id?: string;
  code: string;
  name: string;
  category: string;
  countryCode: string | null;
  authorityCode: string | null;
  examCategory: string | null;
  applicableGoals: StudentGoal[];
  description: string;
  deliverables: string[];
  exclusions: string[];
  validityDays: number;
  validityModel: string;
  validityStartTrigger: string;
  serviceDeliveryDurationDays: number;
  usageLimit: number;
  minQuantity: number;
  maxQuantity: number;
  allowRenewal: boolean;
  allowExtension: boolean;
  eligibleForIndividualPurchase: boolean;
  eligibleForCustomPackage: boolean;
  eligibleForPredefinedPackage: boolean;
  prerequisites: string[];
  incompatibleServiceCodes: string[];
  requiredDocuments: string[];
  portalFeatures: PortalFeatureKey[];
  deliveryWorkflowType: string;
  assignedDepartment?: string;
  prices: ServiceRegionalPrice[];
  countryOverrides?: ServiceCountryPriceOverride[];
  consultationConfig?: ServiceConsultationConfig;
  promotionalOffer?: ServicePromotionConfig;
  version: number;
  versionHistory?: {
    version: number;
    updatedAt: string;
    summary: string;
    prices: ServiceRegionalPrice[];
    validityDays: number;
  }[];
  status: "draft" | "published" | "inactive" | "archived";
}

export interface CustomPackageLineSnapshot {
  serviceCode: string;
  serviceName: string;
  serviceVersion: number;
  category: string;
  examCategory: string | null;
  quantity: number;
  unitAmountMinorUnits: number;
  taxRateBps: number;
  validityDays: number;
  deliveryDurationDays: number;
  validityModel: string;
  validityStartTrigger: string;
  usageLimit: number;
  portalFeatures: PortalFeatureKey[];
  deliveryWorkflowType: string;
}

export interface DependencyPromptItem {
  serviceCode: string;
  missingPrerequisiteCode: string;
  missingPrerequisiteName: string;
  message: string;
}

export interface PredefinedComparisonItem {
  code: string;
  name: string;
  tier: string;
  examCategory: string | null;
  validityDays: number;
  mockCredits: number;
  deliverables: string[];
  includedServiceCodes: string[];
  prices: { currency: "INR" | "USD"; amountMinorUnits: number; taxRateBps: number }[];
}

export interface CustomPackageCalculation {
  currency: "INR" | "USD";
  countryCode: string | null;
  authorityCode: string | null;
  items: CustomPackageLineSnapshot[];
  subtotalMinorUnits: number;
  bundleDiscountPercent: number;
  bundleDiscountMinorUnits: number;
  appliedDiscountRule?: {
    id: string;
    name: string;
    discountType: "percentage" | "fixed_minor_units";
    discountValue: number;
    allowCouponStacking: boolean;
  } | null;
  taxMinorUnits: number;
  totalMinorUnits: number;
  dependencyPrompts: DependencyPromptItem[];
  predefinedComparison: PredefinedComparisonItem[];
}

export interface CustomPackageRecord {
  _id?: string;
  packageCode: string;
  studentId: string;
  name: string;
  countryCode: string | null;
  authorityCode: string | null;
  currency: "INR" | "USD";
  items: CustomPackageLineSnapshot[];
  subtotalMinorUnits: number;
  bundleDiscountPercent: number;
  bundleDiscountMinorUnits: number;
  taxMinorUnits: number;
  totalMinorUnits: number;
  dependencyPrompts: DependencyPromptItem[];
  status: "draft" | "checkout_pending" | "purchased" | "cancelled";
  orderNumber: string | null;
  assignedEmployeeId?: string | null;
  adminNotes?: string;
  createdAt: string;
}

export interface StudentEntitlementRecord {
  _id: string;
  studentId?: string;
  sourceItemCode: string;
  serviceCode: string | null;
  serviceName: string | null;
  serviceVersion: number;
  sourcePackageCode: string | null;
  sourceCustomPackageId?: string | null;
  purchasePriceMinorUnits: number;
  purchaseCurrency: "INR" | "USD" | null;
  entitlementType: string;
  examCategory: string | null;
  totalCredits: number;
  usedCredits: number;
  remainingCredits: number;
  purchasedQuantity: number;
  reservedQuantity: number;
  validityModel: string;
  validityStartTrigger: string;
  validityDays: number;
  activatedAt: string | null;
  validFrom: string;
  validUntil: string;
  deliveryDeadlineAt: string | null;
  portalFeatures: PortalFeatureKey[];
  deliveryWorkflowType: string | null;
  deliveryStatus: string;
  assignedEmployeeId?: string | null;
  status: string;
}
