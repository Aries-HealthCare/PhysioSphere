import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminServiceCataloguePanel } from "@/components/admin/AdminServiceCataloguePanel";
import {
  StudentDashboardView,
  type StudentDashboardSummaryPayload,
} from "@/components/student/StudentDashboardView";
import type { MasterServiceRecord, ServiceWelcomeOffer } from "@/types/personalisation";
import { apiClient } from "@/lib/apiClient";

vi.mock("next/navigation", () => ({
  usePathname: () => "/student/",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/lib/apiClient", () => ({
  apiClient: {
    get: vi.fn().mockResolvedValue({}),
    post: vi.fn().mockResolvedValue({}),
    patch: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({}),
  },
  ApiClientError: class extends Error {
    status = 400;
  },
}));

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({
    user: {
      id: "stu-1",
      email: "student@physiosphere.test",
      accountType: "student",
      roleKeys: [],
      emailVerified: true,
    },
    studentProfile: {
      id: "sp-1",
      studentId: "PS-2026-000101",
      fullName: "Aarav Patel",
      residentialCountry: "IN",
      billingCountry: "IN",
      destinationDecision: "not_decided",
      targetCountryCode: null,
      targetAuthorityCode: null,
      targetExamCode: null,
      primaryGoal: "country_guidance",
      secondaryGoals: [],
      qrVerificationCode: "QR-AARAV-101",
    },
    adminProfile: null,
    permissions: [],
    refreshProfile: vi.fn(),
  }),
}));

const CONSULTATION_DRAFT_SERVICE: MasterServiceRecord = {
  code: "GLOBAL-1ON1-CONSULT",
  name: "1-on-1 International Career Consultation",
  category: "One-on-One Consultation",
  countryCode: null,
  authorityCode: null,
  examCategory: null,
  applicableGoals: ["country_guidance"],
  description:
    "Focused 30-minute private career consultation via Google Meet to evaluate licensing paths.",
  deliverables: ["30-minute Google Meet consultation"],
  exclusions: ["Regulatory fees"],
  validityDays: 30,
  validityModel: "hybrid",
  validityStartTrigger: "confirmed_payment",
  serviceDeliveryDurationDays: 30,
  usageLimit: 1,
  minQuantity: 1,
  maxQuantity: 5,
  allowRenewal: true,
  allowExtension: true,
  eligibleForIndividualPurchase: true,
  eligibleForCustomPackage: true,
  eligibleForPredefinedPackage: true,
  prerequisites: [],
  incompatibleServiceCodes: [],
  requiredDocuments: [],
  portalFeatures: ["country_consultation", "appointments"],
  deliveryWorkflowType: "consultation_booking",
  assignedDepartment: "counselling",
  prices: [
    {
      currency: "INR",
      amountMinorUnits: 159900,
      promoAmountMinorUnits: 99900,
      discountType: "fixed",
      discountValue: 600,
      taxRateBps: 1800,
      taxInclusive: true,
    },
    {
      currency: "USD",
      amountMinorUnits: 5900,
      promoAmountMinorUnits: null,
      discountType: "none",
      discountValue: 0,
      taxRateBps: 0,
      taxInclusive: true,
    },
  ],
  consultationConfig: {
    sessionDurationMinutes: 30,
    sessionsCount: 1,
    platform: "google_meet",
    creditConsumptionPolicy: "on_completion_or_no_show",
  },
  promotionalOffer: {
    enabled: true,
    linkedCouponCode: "WELCOME-CONSULT-999",
    badgeLabel: "Special Welcome Offer",
    audience: "new_registered",
    segmentTags: [],
    requireEmailVerified: true,
    firstPurchaseOnly: false,
    registrationWindowDays: 30,
    validFrom: null,
    validUntil: null,
    maxRedemptionsPerStudent: 1,
    applicableCurrencies: ["INR"],
    applicationMode: "automatic",
    allowStacking: false,
    restoreOnRefund: false,
  },
  version: 1,
  status: "draft",
};

const UNDECIDED_SUMMARY: StudentDashboardSummaryPayload = {
  student: {
    studentId: "PS-2026-000101",
    fullName: "Aarav Patel",
    firstName: "Aarav",
    email: "aarav@physiosphere.test",
    emailVerified: true,
    avatarDataUrl: null,
    destinationDecision: "not_decided",
    targetCountryCode: null,
    targetAuthorityCode: null,
    targetExamCode: null,
    targetState: null,
    targetExamDate: null,
    daysToTargetExam: null,
    shortlistedCountries: [],
    bookmarkedQuestionCount: 0,
    profileVerificationStatus: "verified",
    academicVerificationStatus: "pending",
    registrationVerificationStatus: "verified",
    profileCompletionPercent: 75,
    memberSince: "Dec 2026",
    qrVerificationCode: "QR-AARAV-101",
  },
  pathway: null,
  documents: {
    totalUploaded: 0,
    approvedCount: 0,
    pendingReviewCount: 0,
    correctionRequiredCount: 0,
    missingRequiredCategories: [],
  },
  commerce: {
    activeEntitlementsCount: 0,
    remainingMockCredits: 0,
    activePackages: [],
    pendingOrdersCount: 0,
    paidOrdersCount: 0,
  },
  examinations: {
    inProgressCount: 0,
    inProgressAttempts: [],
    completedAttemptsCount: 0,
    latestScorePercent: null,
    latestExamTitle: null,
    averageScorePercent: null,
    readiness: null,
  },
  studyAndCoaching: {
    hasActiveStudyPlan: false,
    pendingStudyTasksCount: 0,
    nextStudyTask: null,
    upcomingAppointmentsCount: 0,
    upcomingAppointments: [],
    upcomingCoachingSessions: [],
    latestGuidance: null,
    assignedMentor: null,
    consultationsCount: 0,
    latestConsultationStatus: null,
  },
  operations: {
    unreadNotificationsCount: 0,
    openSupportTicketsCount: 0,
  },
  nextRecommendedAction: {
    type: "book_consultation",
    title: "Choose Country or Book Consultation",
    description: "Compare licensing regulators side-by-side.",
    ctaLabel: "Explore Countries",
    ctaHref: "/student/countries/",
    priority: "high",
  },
};

const INDIA_ELIGIBLE_WELCOME_OFFER: ServiceWelcomeOffer = {
  heading: "Your Global Career Starts Here.",
  serviceCode: "GLOBAL-1ON1-CONSULT",
  serviceName: "1-on-1 International Career Consultation",
  description: "Speak directly with a senior PhysioSphere international licensing advisor.",
  deliverables: ["30-minute private Google Meet consultation"],
  ctaLabel: "Book My Consultation",
  sessionDurationMinutes: 30,
  sessionsCount: 1,
  platform: "google_meet",
  validityDays: 30,
  billingCountryCode: "IN",
  currency: "INR",
  originalAmountMinorUnits: 159900,
  finalAmountMinorUnits: 99900,
  savingsMinorUnits: 60000,
  taxRateBps: 1800,
  taxInclusive: true,
  taxMinorUnits: 15239,
  totalPayableMinorUnits: 99900,
  promoApplied: true,
  promoCode: "WELCOME-CONSULT-999",
  promoBadgeLabel: "Special Welcome Offer",
  promoExpiresAt: "2027-01-13T00:00:00.000Z",
  promoIneligibleReason: null,
  paidConsultationDisclaimer:
    "Paid advisory session. Consultations are not bundled free with student registration.",
};

describe("Master Service Catalogue & Dynamic Welcome Offer UI", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders human-readable prices & promo pills without exposing raw BPS text and supports 9-section category builder", async () => {
    const refreshMock = vi.fn().mockResolvedValue(undefined);
    vi.mocked(apiClient.post).mockResolvedValue({
      service: { ...CONSULTATION_DRAFT_SERVICE, code: "GLOBAL-1ON1-CONSULT-COPY-1" },
    });

    const { container } = render(
      <AdminServiceCataloguePanel
        services={[CONSULTATION_DRAFT_SERVICE]}
        onRefresh={refreshMock}
      />
    );

    expect(screen.getByText("1-on-1 International Career Consultation")).toBeInTheDocument();
    expect(screen.getByText("₹1,599")).toBeInTheDocument();
    expect(screen.getByText("₹999")).toBeInTheDocument();
    expect(screen.getByText(/Save ₹600/i)).toBeInTheDocument();
    expect(screen.getByText("$59 USD")).toBeInTheDocument();
    expect(screen.getByText(/18% GST · Tax Inclusive/i)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\bBPS\b/);

    // Trigger Duplicate button
    fireEvent.click(screen.getByRole("button", { name: /^Duplicate$/i }));
    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith(
        "/services/GLOBAL-1ON1-CONSULT/duplicate",
        {}
      );
    });

    // Open 9-section Category-Driven Creator
    fireEvent.click(screen.getByRole("button", { name: /Create Service/i }));
    expect(screen.getByText(/1\. Basic Service Information/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Regional Pricing/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Promotional Offers & Eligibility/i)).toBeInTheDocument();
    expect(screen.getByText(/5\. Service Validity & Access Lifecycle/i)).toBeInTheDocument();
    expect(screen.getByText(/9\. Live Student-Facing Preview/i)).toBeInTheDocument();

    // Switch category to Mock Tests -> category-specific fields update dynamically
    fireEvent.click(screen.getAllByRole("button", { name: /Mock Tests/i })[0]);
    expect(
      screen.getByText(/Paid-only examination enforcement active automatically/i)
    ).toBeInTheDocument();
  });

  it("renders authoritative Welcome Offer with INR ₹1,599 -> ₹999 (Save ₹600) for new Indian students and $59 USD for international students", () => {
    const { rerender } = render(
      <StudentDashboardView
        initialSummary={UNDECIDED_SUMMARY}
        initialWelcomeOffer={INDIA_ELIGIBLE_WELCOME_OFFER}
        initialCountries={[]}
      />
    );

    expect(screen.getByText("Your Global Career Starts Here.")).toBeInTheDocument();
    expect(screen.getByText("1-on-1 International Career Consultation")).toBeInTheDocument();
    expect(screen.getByText("₹1,599")).toBeInTheDocument();
    expect(screen.getByText("₹999")).toBeInTheDocument();
    expect(screen.getByText(/You Save: ₹600/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Book My Consultation/i })).toBeInTheDocument();

    const intlOffer: ServiceWelcomeOffer = {
      ...INDIA_ELIGIBLE_WELCOME_OFFER,
      billingCountryCode: "AE",
      currency: "USD",
      originalAmountMinorUnits: 5900,
      finalAmountMinorUnits: 5900,
      savingsMinorUnits: 0,
      taxRateBps: 0,
      taxMinorUnits: 0,
      totalPayableMinorUnits: 5900,
      promoApplied: false,
      promoCode: null,
      promoExpiresAt: null,
    };

    rerender(
      <StudentDashboardView
        initialSummary={UNDECIDED_SUMMARY}
        initialWelcomeOffer={intlOffer}
        initialCountries={[]}
      />
    );

    expect(screen.getByText("$59 USD")).toBeInTheDocument();
    expect(screen.getByText(/International billing \(AE\)/i)).toBeInTheDocument();
  });
});
