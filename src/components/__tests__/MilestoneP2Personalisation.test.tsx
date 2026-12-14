import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import {
  StudentDashboardView,
  type StudentDashboardSummaryPayload,
} from "@/components/student/StudentDashboardView";
import { MyServicesView } from "@/components/student/MyServicesView";
import { CustomPackageBuilderView } from "@/components/student/CustomPackageBuilderView";
import { AdminServiceCataloguePanel } from "@/components/admin/AdminServiceCataloguePanel";
import { AdminPackagesAndFulfillmentPanel } from "@/components/admin/AdminPackagesAndFulfillmentPanel";
import type {
  CustomPackageCalculation,
  MasterServiceRecord,
  PersonalisedStudentExperience,
} from "@/types/personalisation";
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
      fullName: "Meera Nair",
      destinationDecision: "decided",
      targetCountryCode: "AE",
      targetAuthorityCode: "DHA",
      targetExamCode: "DHA",
      primaryGoal: "mock_exams_only",
      secondaryGoals: [],
      qrVerificationCode: "QR-MEERA-101",
    },
    adminProfile: null,
    permissions: [],
    refreshProfile: vi.fn(),
    logout: vi.fn(),
  }),
}));

const DHA_MOCK_EXPERIENCE: PersonalisedStudentExperience = {
  studentId: "PS-2026-000101",
  destinationDecision: "decided",
  targetCountryCode: "AE",
  targetAuthorityCode: "DHA",
  targetExamCode: "DHA",
  primaryGoal: "mock_exams_only",
  secondaryGoals: [],
  dashboardVariant: "mock_exam_prep",
  activeFeatures: ["exam_centre", "topic_practice", "performance_analytics"],
  showExamStats: true,
  showDocumentationChecklist: false,
  showJourney: false,
  sidebar: [
    { key: "dashboard", label: "Dashboard", href: "/student/", iconKey: "dashboard" },
    { key: "my_services", label: "My Services", href: "/student/my-services/", iconKey: "my_services", count: 1 },
    {
      key: "preparation",
      label: "My Preparation",
      href: "/student/exams/",
      iconKey: "preparation",
      children: [
        { key: "exam_centre", label: "Examination Centre", href: "/student/exams/" },
        { key: "topics", label: "Topic Practice", href: "/student/topics/" },
      ],
    },
    { key: "performance", label: "My Performance", href: "/student/analytics/", iconKey: "performance" },
    {
      key: "packages",
      label: "Services & Packages",
      href: "/student/packages/",
      iconKey: "packages",
      children: [{ key: "custom_package", label: "Build Custom Package", href: "/student/custom-package/" }],
    },
    { key: "purchases", label: "My Purchases", href: "/student/payments/", iconKey: "purchases" },
  ],
  activeServices: [
    {
      id: "ent-1",
      sourceItemCode: "DHA-MOCK-5",
      serviceCode: "DHA-MOCK-5",
      serviceName: "DHA 5-Pack CBT Mocks",
      examCategory: "DHA",
      entitlementType: "mock_pack",
      purchasedQuantity: 1,
      totalCredits: 5,
      remainingCredits: 4,
      validFrom: "2026-01-01T00:00:00.000Z",
      validUntil: "2026-06-01T00:00:00.000Z",
      deliveryDeadlineAt: "2026-06-01T00:00:00.000Z",
      deliveryWorkflowType: "mock_exam",
      deliveryStatus: "in_progress",
      portalFeatures: ["exam_centre", "performance_analytics"],
      purchasePriceMinorUnits: 499900,
      purchaseCurrency: "INR",
      status: "active",
    },
  ],
  pendingActivationServices: [],
  expiredServices: [],
};

const UK_DOC_ONLY_EXPERIENCE: PersonalisedStudentExperience = {
  studentId: "PS-2026-000102",
  destinationDecision: "decided",
  targetCountryCode: "UK",
  targetAuthorityCode: "HCPC",
  targetExamCode: "HCPC",
  primaryGoal: "documentation_only",
  secondaryGoals: [],
  dashboardVariant: "documentation_assistance",
  activeFeatures: ["journey_pathway", "document_vault", "hcpc_sop_workspace"],
  showExamStats: false,
  showDocumentationChecklist: true,
  showJourney: true,
  sidebar: [
    { key: "dashboard", label: "Dashboard", href: "/student/", iconKey: "dashboard" },
    {
      key: "journey",
      label: "My Journey",
      href: "/student/journey/",
      iconKey: "journey",
      children: [
        { key: "documents", label: "My Documents", href: "/student/documents/" },
        { key: "hcpc_sop", label: "HCPC SOP Mapping", href: "/student/hcpc-sop/", badge: "UK" },
      ],
    },
    { key: "my_services", label: "My Services", href: "/student/my-services/", iconKey: "my_services", count: 1 },
    { key: "packages", label: "Services & Packages", href: "/student/packages/", iconKey: "packages" },
  ],
  activeServices: [
    {
      id: "ent-2",
      sourceItemCode: "UK-HCPC-SOP",
      serviceCode: "UK-HCPC-SOP",
      serviceName: "HCPC Standards of Proficiency Mapping",
      examCategory: "HCPC",
      entitlementType: "sop_mapping",
      purchasedQuantity: 1,
      totalCredits: 1,
      remainingCredits: 1,
      validFrom: "2026-01-01T00:00:00.000Z",
      validUntil: "2026-07-01T00:00:00.000Z",
      deliveryDeadlineAt: "2026-02-01T00:00:00.000Z",
      deliveryWorkflowType: "sop_mapping",
      deliveryStatus: "awaiting_student",
      portalFeatures: ["hcpc_sop_workspace", "document_vault"],
      purchasePriceMinorUnits: 1499900,
      purchaseCurrency: "INR",
      status: "active",
    },
  ],
  pendingActivationServices: [],
  expiredServices: [],
};

const BASE_SUMMARY: StudentDashboardSummaryPayload = {
  student: {
    studentId: "PS-2026-000101",
    fullName: "Meera Nair",
    firstName: "Meera",
    email: "student@physiosphere.test",
    emailVerified: true,
    avatarDataUrl: null,
    destinationDecision: "decided",
    targetCountryCode: "AE",
    targetAuthorityCode: "DHA",
    targetExamCode: "DHA",
    targetState: null,
    targetExamDate: null,
    daysToTargetExam: null,
    shortlistedCountries: [],
    bookmarkedQuestionCount: 4,
    profileVerificationStatus: "approved",
    academicVerificationStatus: "pending",
    registrationVerificationStatus: "not_submitted",
    profileCompletionPercent: 78,
    memberSince: "Jan 2026",
    qrVerificationCode: "QR-MEERA-101",
  },
  pathway: null,
  documents: {
    totalUploaded: 2,
    approvedCount: 1,
    pendingReviewCount: 1,
    correctionRequiredCount: 0,
    missingRequiredCategories: ["degree_certificate", "transcripts"],
  },
  commerce: {
    activeEntitlementsCount: 1,
    remainingMockCredits: 4,
    activePackages: [],
    pendingOrdersCount: 0,
    paidOrdersCount: 1,
  },
  examinations: {
    inProgressCount: 0,
    inProgressAttempts: [],
    completedAttemptsCount: 2,
    latestScorePercent: 74,
    latestExamTitle: "DHA Mock Set 1",
    averageScorePercent: 71,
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
  personalisation: DHA_MOCK_EXPERIENCE,
  nextRecommendedAction: {
    type: "attempt_mock_exam",
    title: "Attempt DHA Timed Mock",
    description: "You have 4 mock credits ready.",
    ctaLabel: "Launch Exam Centre",
    ctaHref: "/student/exams/",
    priority: "high",
  },
};

const SAMPLE_SERVICES: MasterServiceRecord[] = [
  {
    code: "UK-HCPC-BASE",
    name: "HCPC Full Application Assistance",
    category: "documentation",
    countryCode: "UK",
    authorityCode: "HCPC",
    examCategory: "HCPC",
    applicableGoals: ["documentation_only", "complete_licensing"],
    description: "End-to-end UK HCPC filing assistance.",
    deliverables: ["Application compilation"],
    exclusions: ["HCPC scrutiny fee"],
    validityDays: 180,
    validityModel: "deliverable_based",
    validityStartTrigger: "confirmed_payment",
    serviceDeliveryDurationDays: 30,
    usageLimit: 1,
    minQuantity: 1,
    maxQuantity: 1,
    allowRenewal: true,
    allowExtension: true,
    eligibleForIndividualPurchase: true,
    eligibleForCustomPackage: true,
    eligibleForPredefinedPackage: true,
    prerequisites: [],
    incompatibleServiceCodes: [],
    requiredDocuments: ["Degree Certificate"],
    portalFeatures: ["document_vault", "journey_pathway"],
    deliveryWorkflowType: "documentation",
    prices: [{ currency: "INR", amountMinorUnits: 1999900, taxRateBps: 1800 }],
    version: 1,
    status: "published",
  },
  {
    code: "UK-HCPC-SOP",
    name: "HCPC SOP Mapping Support",
    category: "sop_mapping",
    countryCode: "UK",
    authorityCode: "HCPC",
    examCategory: "HCPC",
    applicableGoals: ["documentation_only"],
    description: "Map clinical experience against HCPC Standards of Proficiency.",
    deliverables: ["SOP evidence matrix"],
    exclusions: ["HCPC approval"],
    validityDays: 90,
    validityModel: "deliverable_based",
    validityStartTrigger: "confirmed_payment",
    serviceDeliveryDurationDays: 15,
    usageLimit: 1,
    minQuantity: 1,
    maxQuantity: 1,
    allowRenewal: true,
    allowExtension: true,
    eligibleForIndividualPurchase: true,
    eligibleForCustomPackage: true,
    eligibleForPredefinedPackage: true,
    prerequisites: ["UK-HCPC-BASE"],
    incompatibleServiceCodes: [],
    requiredDocuments: ["Transcript"],
    portalFeatures: ["hcpc_sop_workspace"],
    deliveryWorkflowType: "sop_mapping",
    prices: [{ currency: "INR", amountMinorUnits: 999900, taxRateBps: 1800 }],
    version: 1,
    status: "published",
  },
];

describe("Milestone P2 Intelligent Student Personalisation & Service Engine", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("isolates dynamic sidebar for DHA mock-only vs UK documentation-only students", () => {
    const { rerender } = render(
      <StudentPortalLayout title="Dashboard" initialPersonalisation={DHA_MOCK_EXPERIENCE}>
        <div>DHA Mock Workspace</div>
      </StudentPortalLayout>
    );

    expect(screen.getByRole("link", { name: /Examination Centre/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Topic Practice/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /My Performance/i })).toBeInTheDocument();
    expect(screen.queryByText("My Journey")).not.toBeInTheDocument();
    expect(screen.queryByText("My Documents")).not.toBeInTheDocument();
    expect(screen.queryByText("HCPC SOP Mapping")).not.toBeInTheDocument();
    expect(screen.queryByText("CORU Assistance")).not.toBeInTheDocument();

    rerender(
      <StudentPortalLayout title="Dashboard" initialPersonalisation={UK_DOC_ONLY_EXPERIENCE}>
        <div>UK Doc Workspace</div>
      </StudentPortalLayout>
    );

    expect(screen.getByRole("link", { name: /My Documents/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /HCPC SOP Mapping/i })).toBeInTheDocument();
    expect(screen.queryByText("Examination Centre")).not.toBeInTheDocument();
    expect(screen.queryByText("CORU Assistance")).not.toBeInTheDocument();
  });

  it("hides exam scores for documentation-only students and hides document checklists for mock-only students", () => {
    const cardData = {
      studentId: "PS-2026-000101",
      fullName: "Meera Nair",
      avatarDataUrl: null,
      destinationLabel: "UAE (DHA)",
      targetExamination: "DHA",
      memberSince: "Jan 2026",
      accountVerificationStatus: "Email Verified",
      qrVerificationCode: "QR-MEERA-101",
      verificationUrl: "https://physiosphere.in/verify-id/?code=QR-MEERA-101",
      supportEmail: "support@physiosphere.in",
      website: "https://physiosphere.in",
      disclaimer: "Educational membership card only — not a professional licence.",
    };

    const { unmount } = render(
      <StudentDashboardView initialSummary={BASE_SUMMARY} initialCard={cardData} />
    );

    // Mock-only student sees readiness/exam score & mock card, does NOT see missing document checklist widget
    expect(screen.getByText(/Preparation & Readiness/i)).toBeInTheDocument();
    expect(screen.getByText(/DHA Mock Examinations/i)).toBeInTheDocument();
    expect(screen.queryByText(/Under Review/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Document Vault/i)).not.toBeInTheDocument();

    unmount();

    const docOnlySummary: StudentDashboardSummaryPayload = {
      ...BASE_SUMMARY,
      personalisation: UK_DOC_ONLY_EXPERIENCE,
    };

    render(<StudentDashboardView initialSummary={docOnlySummary} initialCard={cardData} />);

    expect(screen.queryByText(/Preparation & Readiness/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Under Review/i)).toBeInTheDocument();
    expect(screen.getByText("HCPC Standards of Proficiency Mapping")).toBeInTheDocument();
  });

  it("renders MyServicesView with separate access validity and delivery SLA dates and renewal action", async () => {
    vi.mocked(apiClient.post).mockResolvedValueOnce({
      order: { orderNumber: "ORD-RENEW-1", totalMinorUnits: 499900 },
    });

    render(
      <MyServicesView
        initialData={{
          entitlements: [],
          active: [
            {
              _id: "ent-1",
              sourceItemCode: "DHA-MOCK-5",
              serviceCode: "DHA-MOCK-5",
              serviceName: "DHA 5-Pack CBT Mocks",
              serviceVersion: 1,
              sourcePackageCode: null,
              purchasePriceMinorUnits: 499900,
              purchaseCurrency: "INR",
              entitlementType: "mock_pack",
              examCategory: "DHA",
              totalCredits: 5,
              usedCredits: 1,
              remainingCredits: 4,
              purchasedQuantity: 1,
              reservedQuantity: 0,
              validityModel: "attempt_based",
              validityStartTrigger: "confirmed_payment",
              validityDays: 90,
              activatedAt: "2026-01-01T00:00:00.000Z",
              validFrom: "2026-01-01T00:00:00.000Z",
              validUntil: "2026-06-01T00:00:00.000Z",
              deliveryDeadlineAt: "2026-02-15T00:00:00.000Z",
              portalFeatures: ["exam_centre"],
              deliveryWorkflowType: "mock_exam",
              deliveryStatus: "in_progress",
              status: "active",
            },
          ],
          pendingActivation: [],
          expired: [],
        }}
      />
    );

    expect(screen.getByText("DHA 5-Pack CBT Mocks")).toBeInTheDocument();
    expect(screen.getByText(/Access Valid Until/i)).toBeInTheDocument();
    expect(screen.getByText(/Service Delivery Deadline/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Renew Service/i }));
    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith("/entitlements/me/ent-1/renew", {
        currency: "INR",
      });
    });
  });

  it("renders CustomPackageBuilderView with server-side pricing, explicit prerequisite warning, and predefined comparison", () => {
    const mockCalculation: CustomPackageCalculation = {
      currency: "INR",
      countryCode: "UK",
      authorityCode: "HCPC",
      items: [
        {
          serviceCode: "UK-HCPC-SOP",
          serviceName: "HCPC SOP Mapping Support",
          serviceVersion: 1,
          category: "sop_mapping",
          examCategory: "HCPC",
          quantity: 1,
          unitAmountMinorUnits: 999900,
          taxRateBps: 1800,
          validityDays: 90,
          deliveryDurationDays: 15,
          validityModel: "deliverable_based",
          validityStartTrigger: "confirmed_payment",
          usageLimit: 1,
          portalFeatures: ["hcpc_sop_workspace"],
          deliveryWorkflowType: "sop_mapping",
        },
      ],
      subtotalMinorUnits: 999900,
      bundleDiscountPercent: 0,
      bundleDiscountMinorUnits: 0,
      taxMinorUnits: 179982,
      totalMinorUnits: 1179882,
      dependencyPrompts: [
        {
          serviceCode: "UK-HCPC-SOP",
          missingPrerequisiteCode: "UK-HCPC-BASE",
          missingPrerequisiteName: "HCPC Full Application Assistance",
          message:
            "HCPC SOP Mapping Support recommends or requires HCPC Full Application Assistance. You can add it below or acknowledge before checkout.",
        },
      ],
      predefinedComparison: [
        {
          code: "UK-HCPC-FULL",
          name: "UK Complete HCPC Bundle",
          tier: "Professional",
          examCategory: "HCPC",
          validityDays: 180,
          mockCredits: 0,
          deliverables: ["Full HCPC filing + SOP mapping"],
          includedServiceCodes: ["UK-HCPC-BASE", "UK-HCPC-SOP"],
          prices: [{ currency: "INR", amountMinorUnits: 2499900, taxRateBps: 1800 }],
        },
      ],
    };

    render(
      <CustomPackageBuilderView
        initialServices={SAMPLE_SERVICES}
        initialCalculation={mockCalculation}
        initialDrafts={[]}
      />
    );

    expect(screen.getAllByText("HCPC SOP Mapping Support").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/UK Complete HCPC Bundle/i)).toBeInTheDocument();
    expect(
      screen.getByText(/recommends or requires HCPC Full Application Assistance/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Proceed to Checkout/i }));
    expect(
      screen.getByText(/Please either add the recommended prerequisite service or tick the dependency confirmation checkbox/i)
    ).toBeInTheDocument();
    expect(apiClient.post).not.toHaveBeenCalled();
  });

  it("renders AdminServiceCataloguePanel and triggers status publication & Predefined Package Builder", async () => {
    const refreshMock = vi.fn().mockResolvedValue(undefined);
    vi.mocked(apiClient.patch).mockResolvedValueOnce({ service: SAMPLE_SERVICES[0] });

    render(
      <>
        <AdminServiceCataloguePanel
          services={[
            { ...SAMPLE_SERVICES[0], status: "draft" },
            SAMPLE_SERVICES[1],
          ]}
          onRefresh={refreshMock}
        />
        <AdminPackagesAndFulfillmentPanel
          mode="predefined_packages"
          services={SAMPLE_SERVICES}
          packages={[]}
          customPackages={[]}
          entitlements={[]}
          onRefresh={refreshMock}
        />
      </>
    );

    expect(screen.getByText(/Master Service Catalogue & Feature Engine/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Publish$/i }));

    await waitFor(() => {
      expect(apiClient.patch).toHaveBeenCalledWith("/services/UK-HCPC-BASE/status", {
        status: "published",
      });
    });

    fireEvent.click(screen.getByRole("button", { name: /New Predefined Package/i }));
    expect(screen.getByText(/Assemble Multi-Service Predefined Package/i)).toBeInTheDocument();
  });

  it("hides Student Portal sidebar when country selection is pending and keeps it mounted once decided", async () => {
    vi.mocked(apiClient.get).mockImplementation((path: string) => {
      if (path === "/students/me/navigation") {
        return Promise.resolve({
          personalisation: {
            ...DHA_MOCK_EXPERIENCE,
            destinationDecision: "not_decided",
            targetCountryCode: null,
            targetAuthorityCode: null,
            targetExamCode: null,
            workspaceMode: "pre_activation",
            dashboardVariant: "country_discovery",
            activeServices: [],
            sidebar: [
              { key: "dashboard", label: "Dashboard", href: "/student/", iconKey: "dashboard" },
              {
                key: "countries",
                label: "Explore Countries",
                href: "/student/countries/",
                iconKey: "countries",
              },
            ],
          },
        });
      }
      return Promise.resolve({});
    });

    const { container, rerender } = render(
      <StudentPortalLayout title="Dashboard">
        <div>Undecided Student Home</div>
      </StudentPortalLayout>
    );

    await waitFor(() => {
      expect(screen.getByRole("navigation", { name: "Pre-country Top Navigation" })).toBeInTheDocument();
    });
    expect(container.querySelector("aside")).not.toBeInTheDocument();

    // Once the student has a decided country, sidebar mounts and stays mounted (even in pre_activation)
    vi.mocked(apiClient.get).mockImplementation((path: string) => {
      if (path === "/students/me/navigation") {
        return Promise.resolve({
          personalisation: {
            ...DHA_MOCK_EXPERIENCE,
            destinationDecision: "decided",
            targetCountryCode: "CA",
            targetAuthorityCode: "CAPR",
            targetExamCode: "CPTE_WRITTEN",
            workspaceMode: "pre_activation",
            dashboardVariant: "mock_focused",
            activeServices: [],
            sidebar: [
              { key: "dashboard", label: "Dashboard", href: "/student/", iconKey: "dashboard" },
              {
                key: "packages",
                label: "Services & Packages",
                href: "/student/packages/",
                iconKey: "packages",
              },
              { key: "profile", label: "My Profile", href: "/student/profile/", iconKey: "profile" },
            ],
          },
        });
      }
      return Promise.resolve({});
    });

    rerender(
      <StudentPortalLayout
        title="Dashboard"
        initialPersonalisation={{
          ...DHA_MOCK_EXPERIENCE,
          destinationDecision: "decided",
          targetCountryCode: "CA",
          targetAuthorityCode: "CAPR",
          targetExamCode: "CPTE_WRITTEN",
          workspaceMode: "pre_activation",
          activeServices: [],
          sidebar: [
            { key: "dashboard", label: "Dashboard", href: "/student/", iconKey: "dashboard" },
            {
              key: "packages",
              label: "Services & Packages",
              href: "/student/packages/",
              iconKey: "packages",
            },
            { key: "profile", label: "My Profile", href: "/student/profile/", iconKey: "profile" },
          ],
        }}
      >
        <div>Decided Student Home</div>
      </StudentPortalLayout>
    );

    await waitFor(() => {
      expect(screen.getByText("Free Member")).toBeInTheDocument();
    });

    expect(container.querySelector("aside")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Student Portal Navigation" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Services & Packages/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /My Profile/i })).toBeInTheDocument();
  });
});
