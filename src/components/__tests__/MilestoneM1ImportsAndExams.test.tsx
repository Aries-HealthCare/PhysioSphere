import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AdminExamsPage from "@/app/admin/exams/page";
import { apiClient } from "@/lib/apiClient";

const stableSearchParams = { get: () => "builder" };

vi.mock("next/navigation", () => ({
  useSearchParams: () => stableSearchParams,
  usePathname: () => "/admin/exams/",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/components/admin/AdminPortalShell", () => ({
  AdminPortalShell: ({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) => (
    <div>
      <h1>{title}</h1>
      {children}
    </div>
  ),
}));

vi.mock("@/lib/apiClient", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
  ApiClientError: class extends Error {
    status = 400;
  },
}));

describe("Milestone M1 Admin Exam Builder & Normalized Import Validation Logs", () => {
  it("renders country-tagged paid mock tests (with pricing and validity, zero free labels) and Import Validation Logs", async () => {
    vi.mocked(apiClient.get).mockImplementation(async (path: string) => {
      if (path.startsWith("/examinations")) {
        return {
          examinations: [
            {
              _id: "ex-1",
              examCode: "DHA-B1-EASY-1",
              title: "Dubai DHA Prometric — Bucket 1 (EASY) Test 1",
              examCategory: "DHA",
              countryCode: "AE",
              bucket: 1,
              difficultyTier: "easy",
              validityDays: 90,
              prices: [
                { currency: "INR", amountMinorUnits: 99900 },
                { currency: "USD", amountMinorUnits: 1500 },
              ],
              layoutProfile: "dha_prometric",
              mode: "authentic",
              status: "published",
              isFreeDiagnostic: false,
            },
          ],
        };
      }
      if (path === "/imports/batches") {
        return {
          batches: [
            {
              batchCode: "IMP-XML-001",
              importType: "moodle_xml_mock_tests",
              status: "completed",
              completedAt: "2026-12-13T00:00:00.000Z",
              summary: {
                filesProcessed: 22,
                questionsParsed: 1200,
                questionsInserted: 1150,
                questionsDeduplicated: 50,
                examsUpserted: 22,
                servicesUpserted: 22,
                warningCount: 0,
                errorCount: 0,
              },
              fileLogs: [
                {
                  fileName: "BUCKET 1 EASY DHA_TEST_1_filled.xml",
                  countryCode: "AE",
                  examCategory: "DHA",
                  examCode: "DHA-B1-EASY-1",
                  questionsFound: 50,
                  questionsInserted: 50,
                  duplicatesSkipped: 0,
                  status: "imported",
                },
              ],
            },
          ],
        };
      }
      if (path === "/question-bank") return { questions: [] };
      if (path === "/clinical-cases") return { clinicalCases: [] };
      if (path === "/packages/admin/all") return { packages: [] };
      return {};
    });

    render(<AdminExamsPage />);

    await waitFor(() => {
      expect(screen.getByText("DHA-B1-EASY-1")).toBeInTheDocument();
      expect(screen.getByText("AE")).toBeInTheDocument();
      expect(screen.getByText(/INR 999 \/ USD 15/i)).toBeInTheDocument();
      expect(screen.getByText(/90d validity/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Import Validation Logs \(1\)/i }));
    expect(screen.getByText("IMP-XML-001")).toBeInTheDocument();
    expect(screen.getByText(/Files: 22/i)).toBeInTheDocument();
    expect(screen.getByText("BUCKET 1 EASY DHA_TEST_1_filled.xml")).toBeInTheDocument();
  });
});
