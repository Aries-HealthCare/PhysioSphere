import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AdminLeadsPage from "@/app/admin/leads/page";
import { apiClient } from "@/lib/apiClient";

const stableSearchParams = { get: () => "leads" };

vi.mock("next/navigation", () => ({
  useSearchParams: () => stableSearchParams,
  usePathname: () => "/admin/leads/",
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

describe("Milestone M3 Lead CRM Workspace", () => {
  it("displays lead KPIs, attribution CRM drawer, stage/note/task workflows, and Stage & Source Reporting", async () => {
    const baseLead = {
      _id: "mongo-lead-1",
      leadId: "PS-M3LEAD1",
      fullName: "Rohan Deshmukh",
      email: "rohan.m3@example.com",
      normalizedPhone: "+919820011223",
      preferredPathway: "USA NPTE",
      leadSource: "paid_ads",
      sourcePage: "/npte-exam-preparation/",
      utmSource: "google_ads",
      utmMedium: "cpc",
      status: "New",
      priority: "high" as const,
      notes: [],
      tasks: [
        {
          _id: "task-1",
          title: "Initial callback on NPTE eligibility",
          taskType: "call",
          dueAt: "2026-12-12T10:00:00.000Z",
          status: "open" as const,
        },
      ],
      stageHistory: [
        {
          fromStage: null,
          toStage: "New",
          changedByName: "Public Website",
          changedAt: "2026-12-12T08:00:00.000Z",
        },
      ],
      createdAt: "2026-12-12T08:00:00.000Z",
    };

    vi.mocked(apiClient.get).mockImplementation(async (path: string) => {
      if (path.startsWith("/leads/reports/summary")) {
        return {
          totalLeads: 4,
          convertedCount: 1,
          conversionRatePercent: 25,
          byStage: [
            { stage: "New", count: 2, sharePercent: 50 },
            { stage: "Contacted", count: 1, sharePercent: 25 },
            { stage: "Converted", count: 1, sharePercent: 25 },
          ],
          bySource: [
            { source: "paid_ads", total: 2, converted: 1, conversionRatePercent: 50 },
            { source: "organic_search", total: 2, converted: 0, conversionRatePercent: 0 },
          ],
          byPathway: [{ pathway: "USA NPTE", count: 2 }],
          followUps: {
            overdueCount: 1,
            dueTodayCount: 1,
            upcoming7DaysCount: 2,
            openTasksCount: 1,
            completedTasksCount: 2,
          },
          overdueLeads: [
            {
              leadId: "PS-M3LEAD1",
              fullName: "Rohan Deshmukh",
              email: "rohan.m3@example.com",
              status: "New",
              leadSource: "paid_ads",
              preferredPathway: "USA NPTE",
              nextFollowUpAt: "2026-12-12T10:00:00.000Z",
              openTaskCount: 1,
              assignedToName: "Meera Counselor",
            },
          ],
        };
      }
      if (path === "/leads/prospects/unconverted") {
        return {
          unconvertedStudents: [
            {
              studentUserId: "stu-unconv-1",
              studentId: "PS-2026-0002",
              fullName: "Priya Sharma",
              email: "student.uk@physiosphere.in",
              emailVerified: true,
              targetCountryCode: "UK",
              destinationDecision: "decided",
              registeredAt: "2026-12-10T08:00:00.000Z",
              linkedLeadId: "PS-M3LEAD1",
              leadStatus: "New",
              nonConversionReason: null,
            },
          ],
          futureProspectsCount: 1,
        };
      }
      if (path === "/leads/PS-M3LEAD1") {
        return { lead: baseLead };
      }
      if (path.startsWith("/leads")) {
        return { leads: [baseLead] };
      }
      if (path === "/consultations/admin/list") {
        return { consultations: [] };
      }
      if (path === "/consultations/config") {
        return { feeMinorUnits: 49900 };
      }
      return {};
    });

    vi.mocked(apiClient.patch)
      .mockResolvedValueOnce({
        lead: {
          ...baseLead,
          status: "Qualified",
        },
      })
      .mockResolvedValueOnce({
        lead: {
          ...baseLead,
          status: "Qualified",
          tasks: [{ ...baseLead.tasks[0], status: "completed" }],
        },
      });
    vi.mocked(apiClient.post).mockResolvedValue({
      lead: {
        ...baseLead,
        notes: [
          {
            _id: "note-1",
            authorName: "Meera Counselor",
            body: "Verified BPT degree details.",
            createdAt: "2026-12-12T09:00:00.000Z",
          },
        ],
      },
    });

    render(<AdminLeadsPage />);

    expect(await screen.findByText("Rohan Deshmukh")).toBeInTheDocument();
    expect(screen.getByText("25%")).toBeInTheDocument();
    expect(screen.getByText(/paid_ads/i)).toBeInTheDocument();

    // Open Lead CRM slide-over drawer
    fireEvent.click(screen.getByRole("button", { name: "Manage CRM" }));
    expect(await screen.findByText(/Contact & Attribution/i)).toBeInTheDocument();

    // Update stage & save
    fireEvent.change(screen.getByLabelText("Drawer lead stage"), {
      target: { value: "Qualified" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Save Stage & Schedule/i }));

    await waitFor(() => {
      expect(apiClient.patch).toHaveBeenCalledWith(
        "/leads/PS-M3LEAD1",
        expect.objectContaining({ status: "Qualified" })
      );
    });

    // Complete task
    fireEvent.click(screen.getByRole("button", { name: "Complete" }));
    await waitFor(() => {
      expect(apiClient.patch).toHaveBeenCalledWith(
        "/leads/PS-M3LEAD1/tasks/task-1",
        expect.objectContaining({ status: "completed" })
      );
    });

    // Add note
    fireEvent.change(
      screen.getByPlaceholderText(/Record counselling notes, objections, or exam timeline/i),
      { target: { value: "Verified BPT degree details." } }
    );
    fireEvent.click(screen.getByRole("button", { name: "Save Note" }));
    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith(
        "/leads/PS-M3LEAD1/notes",
        expect.objectContaining({ body: "Verified BPT degree details." })
      );
    });

    // Close drawer & open Stage & Source Reporting tab
    fireEvent.click(screen.getByLabelText("Close drawer"));
    fireEvent.click(screen.getByRole("button", { name: /Stage & Source Reporting/i }));
    expect(await screen.findByText(/Source Attribution & Conversion Rate/i)).toBeInTheDocument();
    expect(screen.getByText(/Overdue Follow-Ups Queue \(1\)/i)).toBeInTheDocument();

    // Open Future Prospects & Unconverted Students tab
    fireEvent.click(screen.getByRole("button", { name: /Future Prospects & Unconverted/i }));
    expect(await screen.findByText(/Registered Students Without Paid Purchases/i)).toBeInTheDocument();
    expect(screen.getByText("Priya Sharma")).toBeInTheDocument();

    // Open Add New Lead & Import CSV modals
    fireEvent.click(screen.getByRole("button", { name: /\+ Add New Lead/i }));
    expect(screen.getByPlaceholderText(/Ananya Deshmukh/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    fireEvent.click(screen.getByRole("button", { name: /Import CSV/i }));
    expect(screen.getByLabelText("CSV lead data")).toBeInTheDocument();
  });
});
