import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Crm360View } from "@/components/admin/Crm360View";
import { RevenueCommandCentreView } from "@/components/admin/RevenueCommandCentreView";
import { PerformanceReadinessView } from "@/components/student/PerformanceReadinessView";

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "u1", email: "super@physiosphere.in", accountType: "admin", roleKeys: ["super_admin"] },
    adminProfile: { fullName: "Super Admin" },
    studentProfile: null,
    permissions: ["*"],
    logout: vi.fn(),
  }),
}));

describe("Milestone 4 Enterprise Portal Components", () => {
  it("renders PerformanceReadinessView with explainable factors and non-probability disclaimer", () => {
    render(
      <PerformanceReadinessView
        initialAnalytics={{
          summary: {
            totalCompletedResults: 2,
            authenticCompletedCount: 2,
            trainingCompletedCount: 0,
            averageAuthenticPercent: 72,
            averageTrainingPercent: 0,
            overallAverageQuestionTimeSec: 54,
          },
          scoreTrend: [],
          subjectAccuracy: [
            { label: "Musculoskeletal", total: 10, correct: 8, accuracyPercent: 80 },
          ],
          clinicalSystemAccuracy: [],
          difficultyPerformance: [],
          weakTopics: [{ topic: "Cardiopulmonary Contraindications", occurrences: 1 }],
        }}
        initialReadiness={{
          examCategory: "NPTE",
          classification: "approaching_readiness",
          compositeIndex: 74,
          disclaimer:
            "Internal preparation readiness indicator only — not an official pass probability or regulatory licensing prediction.",
          factors: {
            completedAttempts: 2,
            recentAveragePercent: 72,
            blueprintCoveragePercent: 80,
            topicAccuracyScore: 76,
            timeManagementScore: 95,
            completionRatePercent: 100,
            improvementDeltaPercent: 8,
            consistencyScore: 90,
            weakTopics: ["Cardiopulmonary Contraindications"],
            strongTopics: ["Musculoskeletal"],
          },
          factorExplanations: ["Based on 2 completed authentic NPTE attempt(s)."],
          mentorAssessment: {
            mentorName: "Dr. Meera",
            assessmentLabel: "Steady Progress",
            comments: "Keep refining cardiopulmonary case speed.",
            assessedAt: new Date().toISOString(),
          },
        }}
      />
    );

    expect(screen.getByText(/Approaching Readiness/i)).toBeTruthy();
    expect(screen.getByText(/not an official pass probability/i)).toBeTruthy();
    expect(screen.getByText(/Dr. Meera/i)).toBeTruthy();
  });

  it("keeps collected revenue separate from Scenario Calculator projections and badges CRM confidential notes", () => {
    render(
      <RevenueCommandCentreView
        initialData={{
          isProjection: false,
          month: "2026-12",
          usdToInrReferenceRate: 84,
          monthlyTargetInrMinorUnits: 100_000_000,
          actualGrossCollectionsInrMinorUnits: 25_000_000,
          actualGrossCollectionsUsdMinorUnits: 0,
          combinedInrEquivalentGrossMinorUnits: 25_000_000,
          refundsInrMinorUnits: 0,
          netCollectionsInrMinorUnits: 25_000_000,
          taxCollectedInrMinorUnits: 0,
          gatewayChargesInrMinorUnits: 0,
          targetAchievementPercent: 25,
          revenueRemainingMinorUnits: 75_000_000,
          dailyAverageMinorUnits: 2_272_727,
          requiredRemainingDailyMinorUnits: 3_750_000,
          paidStudentCount: 40,
          ordersCount: 40,
          averageOrderValueMinorUnits: 625_000,
          registrationToPurchaseConversionPercent: 18,
          revenueByCountry: [],
          revenueByExam: [],
          revenueByPackage: [],
        }}
        initialScenario={{
          isProjection: true,
          disclaimer:
            "Projected scenario only — never counted as collected revenue in financial records.",
          targetInr: 1_000_000,
          totalProjectedGrossInr: 1_200_000,
          varianceFromTargetInr: 200_000,
          projectedAchievementPercent: 120,
          projectedDailyVelocityInr: 40_000,
          lineProjections: [],
        }}
      />
    );

    expect(screen.getByText(/Actual Collected Revenue Ledger/i)).toBeTruthy();
    expect(screen.getByText(/Projection Only — Separate from Collected Revenue/i)).toBeTruthy();
    expect(
      screen.getByText(/Projected scenario only — never counted as collected revenue/i)
    ).toBeTruthy();

    render(
      <Crm360View
        initialDetail={{
          overview: {
            studentUserId: "s1",
            studentId: "PS-2026-000010",
            fullName: "Ananya Verma",
            email: "ananya@example.com",
            destinationDecision: "decided",
            targetCountryCode: "UK",
            targetAuthorityCode: "HCPC",
          },
          documentsRestricted: false,
          documents: [],
          orders: [],
          examResults: [],
          studentGuidance: [],
          internalNotes: [
            {
              _id: "n1",
              authorName: "Ops Admin",
              confidentialityLevel: "internal_staff",
              body: "Private escalation context.",
              createdAt: new Date().toISOString(),
            },
          ],
          timeline: [],
        }}
      />
    );

    expect(screen.getByText(/Staff Only · Hidden From Student/i)).toBeTruthy();
    expect(screen.getByText(/Private escalation context/i)).toBeTruthy();
  });
});
