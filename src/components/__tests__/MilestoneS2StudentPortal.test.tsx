import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  StudentDashboardView,
  type StudentDashboardSummaryPayload,
} from "@/components/student/StudentDashboardView";
import { TopicPracticeView } from "@/components/student/TopicPracticeView";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";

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
      email: "aarav@physiosphere.test",
      accountType: "student",
      roleKeys: [],
      emailVerified: true,
    },
    studentProfile: {
      id: "sp-1",
      studentId: "PS-2026-000042",
      fullName: "Aarav Sharma",
      destinationDecision: "decided",
      targetCountryCode: "US",
      targetAuthorityCode: "NPTE",
      targetExamCode: "NPTE",
      qrVerificationCode: "QR-TEST-123",
    },
    adminProfile: null,
    permissions: [],
    refreshProfile: vi.fn(),
    logout: vi.fn(),
  }),
}));

const DECIDED_SUMMARY: StudentDashboardSummaryPayload = {
  student: {
    studentId: "PS-2026-000042",
    fullName: "Aarav Sharma",
    firstName: "Aarav",
    email: "aarav@physiosphere.test",
    emailVerified: true,
    avatarDataUrl: null,
    destinationDecision: "decided",
    targetCountryCode: "US",
    targetAuthorityCode: "NPTE",
    targetExamCode: "NPTE",
    targetState: "New York",
    targetExamDate: null,
    daysToTargetExam: 42,
    shortlistedCountries: ["US"],
    bookmarkedQuestionCount: 2,
    profileVerificationStatus: "verified",
    academicVerificationStatus: "pending",
    registrationVerificationStatus: "pending",
    profileCompletionPercent: 83,
    memberSince: "2026-01-10T00:00:00.000Z",
    qrVerificationCode: "QR-TEST-123",
  },
  pathway: {
    name: "USA NPTE Licensure Track",
    countryCode: "US",
    authorityCode: "NPTE",
    completionPercent: 65,
    completedStagesCount: 2,
    totalApplicableStages: 4,
    currentStage: {
      stageKey: "fccpt_eval",
      name: "Credential Evaluation Assistance",
      order: 2,
      stageStatus: "In Progress",
      paymentStatus: "paid",
      estimatedDuration: "6-10 weeks",
      studentVisibleNotes: "",
    },
    stages: [
      {
        stageKey: "elig",
        name: "Eligibility Review",
        order: 1,
        category: "eligibility",
        stageStatus: "Completed",
        paymentStatus: "paid",
        serviceStatus: "completed",
        regulatoryOutcomeStatus: "not_applicable",
      },
    ],
  },
  documents: {
    totalUploaded: 4,
    approvedCount: 2,
    pendingReviewCount: 2,
    correctionRequiredCount: 0,
    missingRequiredCategories: [],
  },
  commerce: {
    activeEntitlementsCount: 1,
    remainingMockCredits: 3,
    activePackages: [],
    pendingOrdersCount: 0,
    paidOrdersCount: 1,
  },
  examinations: {
    inProgressCount: 0,
    inProgressAttempts: [],
    completedAttemptsCount: 1,
    latestScorePercent: 78,
    latestExamTitle: "NPTE Mock Paper 1",
    averageScorePercent: 78,
    readiness: {
      classification: "approaching_readiness",
      compositeIndex: 76,
      weakTopics: ["Cardiopulmonary Endurance"],
      strongTopics: ["Musculoskeletal"],
      disclaimer: "Internal indicator only.",
      evaluatedAt: "2026-12-01T00:00:00.000Z",
    },
  },
  studyAndCoaching: {
    hasActiveStudyPlan: true,
    pendingStudyTasksCount: 3,
    nextStudyTask: {
      title: "Revise ABG Interpretation",
      topic: "Cardiopulmonary",
      dueDate: "2026-12-20T00:00:00.000Z",
      priority: "high",
    },
    upcomingAppointmentsCount: 0,
    upcomingAppointments: [],
    upcomingCoachingSessions: [],
    latestGuidance: null,
    assignedMentor: null,
    consultationsCount: 0,
    latestConsultationStatus: null,
  },
  operations: {
    unreadNotificationsCount: 2,
    openSupportTicketsCount: 0,
  },
  nextRecommendedAction: {
    type: "attempt_mock_exam",
    title: "Attempt Your Available Mock Examination (3 credits)",
    description: "Calibrate your internal readiness under timed mode.",
    ctaLabel: "Launch Exam Centre",
    ctaHref: "/student/exams/",
    priority: "high",
  },
};

describe("Milestone S2 Luxury Student Portal Components", () => {
  it("renders StudentPortalLayout with grouped luxury navigation and conditional country visibility", () => {
    render(
      <StudentPortalLayout title="My Dashboard" subtitle="Global Career Shell">
        <div>Workspace Ready</div>
      </StudentPortalLayout>
    );

    expect(screen.getByLabelText("Student Portal Navigation")).toBeInTheDocument();
    expect(screen.getByText("PS-2026-000042")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Topic Practice/i })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/student\/topics\/?$/)
    );
    expect(screen.getByRole("link", { name: /My Services/i })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/student\/my-services\/?$/)
    );
    expect(screen.getByRole("link", { name: /Build Custom Package/i })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/student\/custom-package\/?$/)
    );
    expect(screen.getByRole("link", { name: /My Purchases/i })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/student\/payments\/?$/)
    );
    expect(screen.getByRole("link", { name: /Settings/i })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/student\/settings\/?$/)
    );
    // US student should not see UK/IE conditional regulatory workspaces
    expect(screen.queryByText("HCPC SOP Mapping")).not.toBeInTheDocument();
    expect(screen.queryByText("CORU Assistance")).not.toBeInTheDocument();
  });

  it("renders Decided Student Dashboard with genuine backend metrics and non-probability readiness disclaimer", () => {
    render(
      <StudentDashboardView
        initialSummary={DECIDED_SUMMARY}
        initialCard={{
          studentId: "PS-2026-000042",
          fullName: "Aarav Sharma",
          avatarDataUrl: null,
          destinationLabel: "United States (NPTE)",
          targetExamination: "NPTE",
          memberSince: "Jan 2026",
          accountVerificationStatus: "Email Verified",
          qrVerificationCode: "QR-TEST-123",
          verificationUrl: "https://physiosphere.in/verify-id/?code=QR-TEST-123",
          supportEmail: "support@physiosphere.in",
          website: "https://physiosphere.in",
          disclaimer: "Educational membership card only — not a professional licence.",
        }}
      />
    );

    expect(
      screen.getByText(/Welcome, Aarav\. Your Global Physiotherapy Journey Starts Here\./i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Attempt Your Available Mock Examination/i)).toBeInTheDocument();
    expect(screen.getByText("65%")).toBeInTheDocument();
    expect(screen.getByText("78%")).toBeInTheDocument();
    expect(screen.getByText(/not an official pass guarantee/i)).toBeInTheDocument();
  });

  it("renders Undecided Student Dashboard with Country Discovery cards and regulatory disclaimer", () => {
    const undecidedSummary: StudentDashboardSummaryPayload = {
      ...DECIDED_SUMMARY,
      student: {
        ...DECIDED_SUMMARY.student,
        destinationDecision: "not_decided",
        targetCountryCode: null,
        targetAuthorityCode: null,
        targetExamCode: null,
        shortlistedCountries: ["UK"],
      },
      pathway: null,
      nextRecommendedAction: {
        type: "book_consultation",
        title: "Book Country Selection Guidance or Compare Destinations",
        description: "Compare licensing regulators side-by-side.",
        ctaLabel: "Explore Countries",
        ctaHref: "/student/countries/",
        priority: "high",
      },
    };

    render(
      <StudentDashboardView
        initialSummary={undecidedSummary}
        initialCountries={[
          {
            code: "UK",
            name: "United Kingdom",
            region: "UK & Europe",
            summary: "Direct HCPC international registration pathway.",
            authorities: [
              {
                code: "HCPC",
                name: "Health and Care Professions Council",
                examName: null,
                estimatedTimeline: "3-6 months",
                serviceScopeNote: "Course Information Form, Experience Letter & SOP Mapping.",
              },
            ],
          },
        ]}
      />
    );

    expect(
      screen.getByText(/Discover the Right Country for Your Physiotherapy Career\./i)
    ).toBeInTheDocument();
    expect(screen.getByText("United Kingdom")).toBeInTheDocument();
    expect(screen.getByText("Shortlisted")).toBeInTheDocument();
    expect(screen.getByText(/Regulatory Disclaimer:/i)).toBeInTheDocument();
  });

  it("renders TopicPracticeView without revealing answer keys prior to Check Answer", () => {
    const { container } = render(
      <TopicPracticeView
        initialTopics={[
          {
            subject: "Musculoskeletal",
            topic: "Shoulder Impingement",
            clinicalSystem: "Musculoskeletal",
            questionCount: 5,
            difficulties: { easy: 2, moderate: 2, hard: 1 },
            examCategories: ["NPTE"],
          },
        ]}
        initialQuestions={[
          {
            questionCode: "NPTE-MSK-001",
            examCategories: ["NPTE"],
            countryCode: "US",
            subject: "Musculoskeletal",
            topic: "Shoulder Impingement",
            clinicalSystem: "Musculoskeletal",
            difficulty: "moderate",
            questionText: "Which test compresses the supraspinatus tendon under the acromion?",
            options: [
              { key: "A", text: "Hawkins-Kennedy test" },
              { key: "B", text: "Lachman test" },
            ],
          },
        ]}
      />
    );

    expect(screen.getByRole("button", { name: "Check Answer" })).toBeInTheDocument();
    expect(container.textContent).not.toContain("Correct Answer");
    expect(container.textContent).not.toContain("correctOptionKey");
  });
});
