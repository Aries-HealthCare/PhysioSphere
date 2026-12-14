import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DigitalStudentIdCard } from "@/components/student/DigitalStudentIdCard";
import { PerformanceReadinessView } from "@/components/student/PerformanceReadinessView";
import { getApiBaseUrl } from "@/lib/apiClient";

vi.mock("qrcode", () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue("data:image/png;base64,FAKEQR"),
  },
}));

describe("M5: Frontend API Config, Accessibility (WCAG) & Hardening", () => {
  it("resolves centralized API URL from NEXT_PUBLIC_API_BASE_URL without trailing slash", () => {
    const prev = process.env.NEXT_PUBLIC_API_BASE_URL;
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.physiosphere.in/api/v1/";
    expect(getApiBaseUrl()).toBe("https://api.physiosphere.in/api/v1");
    process.env.NEXT_PUBLIC_API_BASE_URL = prev;
  });

  it("provides accessible controls, disclaimers, and reduced-motion friendly structure on DigitalStudentIdCard & PerformanceReadinessView", () => {
    render(
      <DigitalStudentIdCard
        card={{
          studentId: "PS-2026-000777",
          fullName: "Dr. Rohan Kulkarni",
          avatarDataUrl: null,
          destinationLabel: "United States (NPTE)",
          targetExamination: "NPTE-PT",
          memberSince: "2026-12-01T00:00:00.000Z",
          accountVerificationStatus: "Email Verified",
          qrVerificationCode: "OPAQUE-777",
          verificationUrl: "https://physiosphere.in/verify-id/?code=OPAQUE-777",
          supportEmail: "Physiosphereinc@gmail.com",
          website: "https://physiosphere.in",
          disclaimer: "Educational Membership Card only. Not a professional licence.",
        }}
      />
    );

    expect(screen.getByRole("button", { name: /Flip to Reverse Side/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Print/i })).toBeInTheDocument();

    render(
      <PerformanceReadinessView
        initialAnalytics={{
          summary: {
            totalCompletedResults: 0,
            authenticCompletedCount: 0,
            trainingCompletedCount: 0,
            averageAuthenticPercent: 0,
            averageTrainingPercent: 0,
            overallAverageQuestionTimeSec: 0,
          },
          scoreTrend: [],
          subjectAccuracy: [],
          clinicalSystemAccuracy: [],
          difficultyPerformance: [],
          weakTopics: [],
        }}
        initialReadiness={{
          examCategory: "NPTE",
          classification: "insufficient_data",
          compositeIndex: 0,
          disclaimer:
            "Internal preparation readiness indicator only — not an official pass probability or regulatory licensing prediction.",
          factors: {
            completedAttempts: 0,
            recentAveragePercent: 0,
            blueprintCoveragePercent: 0,
            topicAccuracyScore: 0,
            timeManagementScore: 0,
            completionRatePercent: 0,
            improvementDeltaPercent: 0,
            consistencyScore: 0,
            weakTopics: [],
            strongTopics: [],
          },
          factorExplanations: ["No completed NPTE attempts yet."],
          mentorAssessment: null,
        }}
      />
    );

    const categorySelect = screen.getByLabelText("Filter by Examination Category");
    expect(categorySelect).toBeInTheDocument();
    expect(categorySelect).toHaveAttribute("id", "performance-exam-category");
    expect(categorySelect).toHaveAttribute("name", "examCategory");
    expect(screen.getByRole("note")).toHaveTextContent(/not an official pass probability/i);
  });
});
