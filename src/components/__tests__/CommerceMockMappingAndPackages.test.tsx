import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminServiceCataloguePanel } from "@/components/admin/AdminServiceCataloguePanel";
import { AdminPackagesAndFulfillmentPanel } from "@/components/admin/AdminPackagesAndFulfillmentPanel";
import { CustomPackageBuilderView } from "@/components/student/CustomPackageBuilderView";
import { apiClient } from "@/lib/apiClient";
import type {
  ContentCatalogPayload,
  CustomPackageCalculation,
  CustomPackageRecord,
  MasterServiceRecord,
} from "@/types/personalisation";

vi.mock("next/navigation", () => ({
  usePathname: () => "/student/custom-package/",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/lib/apiClient", () => ({
  apiClient: {
    get: vi.fn().mockResolvedValue({}),
    post: vi.fn().mockResolvedValue({}),
    patch: vi.fn().mockResolvedValue({}),
    put: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({}),
  },
  ApiClientError: class extends Error {
    status = 400;
  },
}));

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({
    user: {
      id: "stu-ca-1",
      email: "diya.kapoor@physiosphere.test",
      accountType: "student",
      roleKeys: [],
      emailVerified: true,
    },
    studentProfile: {
      id: "sp-ca-1",
      studentId: "PS-2026-000222",
      fullName: "Diya Kapoor",
      residentialCountry: "India",
      billingCountry: "IN",
      destinationDecision: "decided",
      targetCountryCode: "CA",
      targetAuthorityCode: "CAPR",
      targetExamCode: "CPTE_WRITTEN",
      primaryGoal: "mock_exams_only",
      secondaryGoals: [],
    },
    adminProfile: null,
    permissions: ["pricing:read", "pricing:write"],
    refreshProfile: vi.fn(),
  }),
}));

const MOCK_CATALOG: ContentCatalogPayload = {
  mockTests: [1, 2, 3, 4, 5, 6].map((n) => ({
    _id: `exam-id-${n}`,
    examCode: `CPTE-MOCK-0${n}`,
    title: `Canada CPTE Full-Length Mock ${n}`,
    examCategory: "CPTE_WRITTEN",
    countryCode: "CA",
    bucket: n,
    difficultyTier: "moderate",
    durationMinutes: 180,
    questionCount: 200,
    version: 1,
    status: "published",
    mode: "authentic",
    isFreeDiagnostic: false,
    attemptCount: n * 3,
    associatedServiceCodes: [],
    sectionCount: 4,
  })),
  coachingProgrammes: [
    {
      _id: "coach-1",
      code: "CA-CAPR-COACH",
      title: "CAPR Intensive Live Cohort",
      examCategory: "CPTE_WRITTEN",
      status: "active",
      scheduleSummary: "Sat/Sun Live",
    },
  ],
  studyMaterials: [
    {
      _id: "sm-1",
      title: "CAPR Musculoskeletal Playbook",
      slug: "capr-msk-playbook",
      contentType: "article",
      category: "Musculoskeletal",
      targetCountries: ["CA"],
      status: "published",
    },
  ],
  questionTopics: [],
  counsellors: [],
};

const CA_SERVICE_1: MasterServiceRecord = {
  code: "CA-CPTE-5MOCK-2ATT",
  name: "Canada CPTE 5-Mock Pack",
  category: "Mock Examination Package",
  countryCode: "CA",
  applicableCountries: ["CA"],
  authorityCode: "CAPR",
  examCategory: "CPTE_WRITTEN",
  applicableGoals: ["mock_exams_only"],
  description: "5 mapped CPTE mocks with 2 attempts each.",
  deliverables: ["5 full-length mocks"],
  exclusions: [],
  validityDays: 180,
  validityModel: "hybrid",
  validityStartTrigger: "confirmed_payment",
  serviceDeliveryDurationDays: 180,
  usageLimit: 10,
  minQuantity: 1,
  maxQuantity: 3,
  allowRenewal: true,
  allowExtension: true,
  allowUpgrade: true,
  eligibleForIndividualPurchase: true,
  eligibleForCustomPackage: true,
  eligibleForPredefinedPackage: true,
  prerequisites: [],
  incompatibleServiceCodes: [],
  requiredDocuments: [],
  portalFeatures: ["exam_centre", "performance_analytics"],
  deliveryWorkflowType: "mock_exam",
  prices: [
    { currency: "INR", amountMinorUnits: 1_500_000, taxRateBps: 1800, taxInclusive: true },
    { currency: "USD", amountMinorUnits: 29900, taxRateBps: 0, taxInclusive: true },
  ],
  countryOverrides: [
    {
      countryCode: "GB",
      currency: "GBP",
      amountMinorUnits: 22900,
      taxRateBps: 0,
      taxInclusive: true,
      isActive: true,
    },
  ],
  mockTestConfig: {
    accessModel: "specific_exams",
    mappedExamIds: ["exam-id-1", "exam-id-2", "exam-id-3", "exam-id-4", "exam-id-5"],
    mappedExamCodes: ["CPTE-MOCK-01", "CPTE-MOCK-02", "CPTE-MOCK-03", "CPTE-MOCK-04", "CPTE-MOCK-05"],
    includeFuturePublishedExams: false,
    attemptsPerExam: 2,
    pooledCredits: 10,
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
  },
  activeStudentCount: 42,
  mappedExamCount: 5,
  version: 1,
  status: "published",
};

const CA_SERVICE_2: MasterServiceRecord = {
  ...CA_SERVICE_1,
  code: "CA-CAPR-COACHING",
  name: "CAPR Clinical Reasoning Live Coaching",
  category: "Examination Coaching Programme",
  usageLimit: 12,
  mockTestConfig: {
    ...CA_SERVICE_1.mockTestConfig!,
    accessModel: "none",
    mappedExamIds: [],
    mappedExamCodes: [],
  },
  prices: [
    { currency: "INR", amountMinorUnits: 2_000_000, taxRateBps: 1800, taxInclusive: true },
    { currency: "USD", amountMinorUnits: 34900, taxRateBps: 0, taxInclusive: true },
  ],
  activeStudentCount: 19,
  mappedExamCount: 0,
};

describe("Phase 2 Commerce UI — Mock Mapping, Multi-Currency, Predefined & Custom Package Progress", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(apiClient.get).mockImplementation(async (url: string) => {
      if (url.includes("/services/admin/content-catalog")) {
        return { catalog: MOCK_CATALOG };
      }
      if (url.includes("/packages/admin/analytics")) {
        return {
          analytics: {
            revenueByModelAndCurrency: [
              {
                purchaseModel: "predefined_package",
                currency: "INR",
                orders: 14,
                grossMinorUnits: 4_200_000,
                discountMinorUnits: 350_000,
              },
            ],
            customPackageFunnel: [{ status: "quoted", count: 2 }],
            topPredefinedPackages: [],
          },
        };
      }
      if (url.includes("/entitlements/me")) {
        return { entitlements: [{ serviceCode: "CA-CAPR-COACHING", status: "active" }] };
      }
      return {};
    });
  });

  it("loads live mock catalog in Service Creation Wizard, computes 5×2=10 attempts, adds multi-currency override & inspects content inline", async () => {
    render(
      <AdminServiceCataloguePanel
        services={[CA_SERVICE_1]}
        onRefresh={vi.fn().mockResolvedValue(undefined)}
      />
    );

    // Inline catalogue shows active students, mapped mocks & expandable inspector
    expect(screen.getByText(/42 Active Students/i)).toBeInTheDocument();
    expect(screen.getByText(/5 Mapped Mocks/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Inspect Content/i }));
    expect(
      screen.getByText(/CPTE-MOCK-01, CPTE-MOCK-02, CPTE-MOCK-03, CPTE-MOCK-04, CPTE-MOCK-05/i)
    ).toBeInTheDocument();

    // Open Create Service Wizard and pick Mock Examination Package
    fireEvent.click(screen.getByRole("button", { name: /Create Service/i }));
    fireEvent.click(screen.getByRole("button", { name: /Mock Examination Package/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Select mock CPTE-MOCK-01/i)).toBeInTheDocument();
    });

    // Check 5 mocks and set attempts per exam = 2 -> Live formula shows 5 × 2 = 10 attempts
    for (let i = 1; i <= 5; i++) {
      fireEvent.click(screen.getByLabelText(`Select mock CPTE-MOCK-0${i}`));
    }
    const attemptsInput = screen.getByLabelText(/Attempts Per Mapped Exam/i);
    fireEvent.change(attemptsInput, { target: { value: "2" } });

    expect(
      screen.getByText(
        /5 selected mock tests × 2 attempt\(s\) each = 10 permitted examination attempts/i
      )
    ).toBeInTheDocument();

    // Add multi-currency override row
    fireEvent.click(screen.getByRole("button", { name: /\+ Add Country Override/i }));
    const curSelects = screen.getAllByLabelText("Override currency");
    fireEvent.change(curSelects[0], { target: { value: "GBP" } });
    expect((curSelects[0] as HTMLSelectElement).value).toBe("GBP");
  });

  it("renders Predefined Package Builder auto value & pricing models + Custom Quote workflow", async () => {
    render(
      <AdminPackagesAndFulfillmentPanel
        mode="predefined_packages"
        services={[CA_SERVICE_1, CA_SERVICE_2]}
        packages={[]}
        customPackages={[]}
        entitlements={[]}
        onRefresh={vi.fn().mockResolvedValue(undefined)}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/14 orders/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /New Predefined Package/i }));
    fireEvent.click(screen.getByRole("checkbox", { name: /CA-CPTE-5MOCK-2ATT/i }));
    fireEvent.click(screen.getByRole("checkbox", { name: /CA-CAPR-COACHING/i }));

    // Combined individual value = 15,000 + 20,000 = 35,000
    expect(screen.getByText(/₹35,000/i)).toBeInTheDocument();

    // Switch pricing model to percentage_discount = 10% -> package sells for ₹31,500, saves ₹3,500
    fireEvent.change(screen.getByLabelText(/Pricing Model/i), {
      target: { value: "percentage_discount" },
    });
    fireEvent.change(screen.getByLabelText(/Discount %/i), { target: { value: "10" } });
    expect(screen.getByText(/Student Saves ₹3,500 \(10%\)/i)).toBeInTheDocument();
  });

  it("renders Student Custom Package Builder with category groups, Already Active badge, Admin Quote & animated Discount Progress Indicator", () => {
    const calcPreUnlock: CustomPackageCalculation = {
      currency: "INR",
      billingCountry: "IN",
      countryCode: "CA",
      authorityCode: "CAPR",
      items: [
        {
          serviceCode: CA_SERVICE_1.code,
          serviceName: CA_SERVICE_1.name,
          serviceVersion: 1,
          category: CA_SERVICE_1.category,
          examCategory: "CPTE_WRITTEN",
          quantity: 1,
          unitAmountMinorUnits: 1_500_000,
          taxRateBps: 1800,
          validityDays: 180,
          deliveryDurationDays: 180,
          validityModel: "hybrid",
          validityStartTrigger: "confirmed_payment",
          usageLimit: 10,
          portalFeatures: ["exam_centre"],
          deliveryWorkflowType: "mock_exam",
        },
      ],
      subtotalMinorUnits: 1_500_000,
      bundleDiscountPercent: 0,
      bundleDiscountMinorUnits: 0,
      appliedDiscountRule: null,
      nextMilestone: {
        ruleId: "custom_package_5pct_gt_30k",
        ruleName: "Custom Package 5% Savings",
        discountPercent: 5,
        discountType: "percentage",
        discountValue: 5,
        thresholdMinorUnits: 3_000_000,
        thresholdOperator: "gt",
        currentEligibleSubtotalMinorUnits: 1_500_000,
        additionalAmountNeededMinorUnits: 1_500_000,
        progressPercent: 50,
        unlocked: false,
        message: "Add ₹15,000 more in eligible services to unlock your exclusive 5% package discount.",
      },
      alreadyOwnedServiceCodes: ["CA-CAPR-COACHING"],
      taxMinorUnits: 0,
      totalMinorUnits: 1_500_000,
      dependencyPrompts: [],
      predefinedComparison: [],
    };

    const quoteRecord: CustomPackageRecord = {
      packageCode: "QUO-CAPR-99",
      studentId: "PS-2026-000222",
      name: "Advisor Recommended Canada ₹35K Pack",
      countryCode: "CA",
      authorityCode: "CAPR",
      currency: "INR",
      items: calcPreUnlock.items,
      subtotalMinorUnits: 3_500_000,
      bundleDiscountPercent: 5,
      bundleDiscountMinorUnits: 175_000,
      taxMinorUnits: 0,
      totalMinorUnits: 3_325_000,
      dependencyPrompts: [],
      status: "quoted",
      quoteExpiresAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
      orderNumber: null,
      createdAt: new Date().toISOString(),
    };

    render(
      <CustomPackageBuilderView
        initialServices={[CA_SERVICE_1, CA_SERVICE_2]}
        initialCalculation={calcPreUnlock}
        initialDrafts={[quoteRecord]}
      />
    );

    expect(screen.getByText("Build Your Own Career Package")).toBeInTheDocument();
    expect(screen.getByText("Your Career. Your Choices. Your Personalised Savings.")).toBeInTheDocument();
    expect(screen.getByText("Already Active")).toBeInTheDocument();
    expect(
      screen.getByText(/Add ₹15,000 more in eligible services to unlock your exclusive 5% package discount/i)
    ).toBeInTheDocument();
    expect(
      screen.getAllByText("Advisor Recommended Canada ₹35K Pack").length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("button", { name: /Review & Checkout Quote/i })).toBeInTheDocument();
  });
});
