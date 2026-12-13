import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AdminGovernancePage from "@/app/admin/governance/page";
import { AdminShellFrame } from "@/components/admin/AdminPortalShell";
import { apiClient } from "@/lib/apiClient";

const stableSearchParams = { get: () => "roles" };
const mockUseAuth = vi.fn();

vi.mock("next/navigation", () => ({
  useSearchParams: () => stableSearchParams,
  usePathname: () => "/admin/governance/",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock("@/components/auth/ProtectedRoute", () => ({
  ProtectedRoute: ({ children }: { children: React.ReactNode }) => <>{children}</>,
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

describe("Milestone M2 RBAC & Employee Governance", () => {
  it("renders the 5 Core Employee Roles, updates employee roles, revokes sessions, and filters RBAC denial audit logs", async () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: "admin-super",
        email: "ariesxpert@gmail.com",
        accountType: "admin",
        roleKeys: ["super_admin"],
      },
      adminProfile: {
        fullName: "Akshay Patel",
        designation: "Super Admin",
        department: "Executive",
      },
      studentProfile: null,
      permissions: ["*"],
      logout: vi.fn(),
    });

    vi.mocked(apiClient.get).mockImplementation(async (path: string) => {
      if (path === "/admin/roles") {
        return {
          primaryRoleKeys: ["super_admin", "counselor", "teacher", "accountant", "content_manager"],
          roles: [
            {
              key: "super_admin",
              name: "Super Admin",
              description: "Unrestricted platform governance.",
              requiresMfa: true,
              permissions: ["*"],
            },
            {
              key: "counselor",
              name: "Counselor",
              description: "Consultations, leads, and student onboarding.",
              requiresMfa: true,
              permissions: ["students:read", "leads:read", "consultations:read"],
            },
            {
              key: "teacher",
              name: "Teacher",
              description: "Assigned student mentorship and readiness coaching.",
              requiresMfa: true,
              permissions: ["students:read_assigned", "study_planner:write"],
            },
            {
              key: "accountant",
              name: "Accountant",
              description: "Orders, invoices, refunds, and revenue reconciliation.",
              requiresMfa: true,
              permissions: ["finance:read", "finance:refund", "audit:read"],
            },
            {
              key: "content_manager",
              name: "Content Manager",
              description: "Exam authoring, question bank, and pathways.",
              requiresMfa: true,
              permissions: ["questions:write", "exams:publish", "pathways:write"],
            },
          ],
        };
      }
      if (path.startsWith("/admin/users")) {
        return {
          users: [
            {
              _id: "emp-1",
              email: "meera.counselor@physiosphere.in",
              accountType: "admin",
              roleKeys: ["counselor"],
              emailVerified: true,
              mfaEnabled: true,
              status: "active",
              employeeProfile: {
                fullName: "Meera Nair",
                department: "Admissions",
                designation: "Senior Counselor",
                assignedCountryCodes: ["UK", "AU"],
                isActive: true,
              },
              activeSessionCount: 2,
            },
          ],
        };
      }
      if (path.startsWith("/admin/audit-logs")) {
        return {
          logs: path.includes("RBAC_ACCESS_DENIED")
            ? [
                {
                  _id: "log-rbac-1",
                  action: "RBAC_ACCESS_DENIED",
                  resourceType: "rbac_guard",
                  resourceId: "GET /api/v1/orders/admin/all",
                  createdAt: "2026-12-13T00:10:00.000Z",
                },
              ]
            : [
                {
                  _id: "log-1",
                  action: "ADMIN_ACCOUNT_CREATED",
                  resourceType: "user",
                  resourceId: "emp-1",
                  createdAt: "2026-12-13T00:05:00.000Z",
                },
              ],
        };
      }
      if (path === "/dashboard/admin/counters") {
        return {
          unverifiedStudents: 0,
          pendingDocuments: 0,
          openTickets: 0,
          pendingConsultations: 0,
          activeInterventions: 0,
          deadLetterJobs: 0,
        };
      }
      return {
        checkedAt: "2026-12-13T00:00:00.000Z",
        overallStatus: "operational",
        issues: [],
        api: {
          status: "ok",
          environment: "production",
          apiVersion: "v1",
          nodeVersion: "v22",
          uptimeSeconds: 100,
        },
        database: { connected: true, latencyMs: 12, databaseName: "physiosphere_production" },
        email: {
          provider: "smtp",
          smtpHost: "smtp.hostinger.com",
          smtpPort: 465,
          emailFrom: "noreply@physiosphere.in",
          warnings: [],
        },
        payments: { provider: "razorpay", configured: true, webhookConfigured: true },
        storage: { provider: "s3", configured: true, bucket: "physiosphere" },
        jobs: { pending: 0, leased: 0, completed: 5, deadLetter: 0 },
        examinationEngine: { activeInProgressAttempts: 0, openInterventions: 0 },
      };
    });

    vi.mocked(apiClient.patch).mockResolvedValue({
      userId: "emp-1",
      roleKeys: ["accountant"],
    });
    vi.mocked(apiClient.post).mockResolvedValue({
      userId: "emp-1",
      revokedCount: 2,
    });

    render(<AdminGovernancePage />);

    expect(
      await screen.findByText(/Core Employee Access Roles \(5\)/i)
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Core Role/i)).toHaveLength(5);

    // Switch to Admin & User Accounts tab
    fireEvent.click(screen.getByRole("button", { name: /Admin & User Accounts/i }));
    expect(await screen.findByText("Meera Nair")).toBeInTheDocument();
    expect(screen.getByText(/Sessions: 2/i)).toBeInTheDocument();

    // Update role from counselor -> accountant
    fireEvent.change(screen.getByLabelText("Assign role for meera.counselor@physiosphere.in"), {
      target: { value: "accountant" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Role" }));

    await waitFor(() => {
      expect(apiClient.patch).toHaveBeenCalledWith(
        "/admin/users/emp-1/roles",
        expect.objectContaining({ roleKeys: ["accountant"] })
      );
    });

    // Revoke active sessions
    fireEvent.click(screen.getByRole("button", { name: "Revoke Sessions" }));
    await waitFor(() => {
      expect(apiClient.post).toHaveBeenCalledWith(
        "/admin/users/emp-1/revoke-sessions",
        expect.any(Object)
      );
    });

    // Switch to Audit Logs tab and filter RBAC Denials
    fireEvent.click(screen.getByRole("button", { name: /Audit Logs/i }));
    fireEvent.click(screen.getByRole("button", { name: "RBAC Denials" }));
    expect(await screen.findByText("RBAC_ACCESS_DENIED")).toBeInTheDocument();
  });

  it("hides unauthorized CRM modules in AdminShellFrame for least-privilege Accountant role", async () => {
    mockUseAuth.mockReturnValue({
      user: {
        id: "emp-acc",
        email: "karan.acc@physiosphere.in",
        accountType: "admin",
        roleKeys: ["accountant"],
      },
      adminProfile: {
        fullName: "Karan Accountant",
        designation: "Accountant",
        department: "Finance",
      },
      studentProfile: null,
      permissions: ["finance:read", "analytics:revenue", "audit:read"],
      logout: vi.fn(),
    });

    vi.mocked(apiClient.get).mockResolvedValue({
      unverifiedStudents: 0,
      pendingDocuments: 0,
      openTickets: 0,
      pendingConsultations: 0,
      activeInterventions: 0,
      deadLetterJobs: 0,
    });

    render(
      <AdminShellFrame title="Finance Workspace" subtitle="Accountant Scope">
        <div>Ledger Content</div>
      </AdminShellFrame>
    );

    expect(await screen.findByText("Payments & Pricing")).toBeInTheDocument();
    expect(screen.getByText("Invoices")).toBeInTheDocument();
    expect(screen.getByText("Refunds & Reconciliation")).toBeInTheDocument();
    expect(screen.getByText("Audit Logs")).toBeInTheDocument();
    expect(screen.queryByText("Student Management")).not.toBeInTheDocument();
    expect(screen.queryByText("Mock Tests")).not.toBeInTheDocument();
  });
});
