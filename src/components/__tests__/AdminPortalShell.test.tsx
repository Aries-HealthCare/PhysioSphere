import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdminShellFrame, ADMIN_NAV_GROUPS } from "@/components/admin/AdminPortalShell";
import {
  AreaTrendChart,
  ComboRevenueChart,
  DonutDistributionChart,
} from "@/components/admin/ui/EnterpriseCharts";
import { KpiCard } from "@/components/admin/ui/KpiCard";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { ThemeProvider } from "@/context/ThemeContext";
import AdminDashboardPage from "@/app/admin/page";

vi.mock("@/lib/apiClient", () => ({
  apiClient: {
    get: vi.fn().mockResolvedValue({}),
    post: vi.fn().mockResolvedValue({}),
  },
}));

const mockUsePathname = vi.fn(() => "/admin/");
vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({
    user: {
      id: "admin-1",
      email: "superadmin@physiosphere.in",
      accountType: "admin",
      roleKeys: ["super_admin"],
    },
    adminProfile: {
      fullName: "Dr. Khyati M. Shah",
      designation: "Founder & Super Administrator",
      department: "Executive",
    },
    studentProfile: null,
    permissions: ["*"],
    loading: false,
    isAuthenticated: true,
    logout: vi.fn(),
  }),
}));

describe("Module 02 — AdminPortalShell & Design System", () => {
  it("renders the exact Section 7 4-group 20-item Super Admin sidebar, light/dark/system theme controls, and global header", () => {
    expect(ADMIN_NAV_GROUPS).toHaveLength(4);
    const totalItems = ADMIN_NAV_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
    expect(totalItems).toBe(20);

    const { container } = render(
      <ThemeProvider>
        <AdminShellFrame title="Dashboard" subtitle="Executive Telemetry">
          <div>Redesigned Admin Workspace</div>
        </AdminShellFrame>
      </ThemeProvider>
    );

    expect(screen.getByLabelText("Global student search")).toBeInTheDocument();
    expect(screen.getByLabelText("Open command palette")).toBeInTheDocument();
    expect(screen.getByLabelText("Quick create menu")).toBeInTheDocument();
    expect(screen.getByLabelText("Notification centre")).toBeInTheDocument();
    expect(screen.getByLabelText("Toggle workspace theme")).toBeInTheDocument();
    expect(screen.getByLabelText("Admin CRM Navigation")).toBeInTheDocument();
    expect(screen.getByText("Dr. Khyati M. Shah")).toBeInTheDocument();

    // 4 Section 7 Sidebar Groups
    expect(screen.getByText("Executive Workspace")).toBeInTheDocument();
    expect(screen.getByText("Commerce & Examinations")).toBeInTheDocument();
    expect(screen.getByText("Business Operations")).toBeInTheDocument();
    expect(screen.getByText("Administration")).toBeInTheDocument();

    // Key Section 7 primary routes
    expect(screen.getByText("Lead Management")).toBeInTheDocument();
    expect(screen.getByText("Student Management")).toBeInTheDocument();
    expect(screen.getByText("Paths & Steps")).toBeInTheDocument();
    expect(screen.getByText("Packages & Services")).toBeInTheDocument();
    expect(screen.getByText("Mock Tests")).toBeInTheDocument();
    expect(screen.getByText("Exam Configurations")).toBeInTheDocument();
    expect(screen.getByText("Payments & Pricing")).toBeInTheDocument();
    expect(screen.getByText("Invoices")).toBeInTheDocument();
    expect(screen.getByText("Refunds & Reconciliation")).toBeInTheDocument();
    expect(screen.getByText("Professors & Mentorship")).toBeInTheDocument();
    expect(screen.getByText("Reports & Analytics")).toBeInTheDocument();
    expect(screen.getByText("Communications")).toBeInTheDocument();
    expect(screen.getByText("Support Tickets")).toBeInTheDocument();
    expect(screen.getByText("Admin Management")).toBeInTheDocument();
    expect(screen.getByText("Role Management")).toBeInTheDocument();
    expect(screen.getByText("Website Content")).toBeInTheDocument();
    expect(screen.getByText("System Health")).toBeInTheDocument();
    expect(screen.getByText("System Settings")).toBeInTheDocument();
    expect(screen.getByText("Audit Logs")).toBeInTheDocument();

    // Default Light Mode -> Toggle to Dark Mode
    const portalRoot = container.querySelector(".ps-portal");
    expect(portalRoot).toHaveAttribute("data-theme", "light");
    fireEvent.click(screen.getByLabelText("Toggle workspace theme"));
    expect(portalRoot).toHaveAttribute("data-theme", "dark");
  });

  it("renders redesigned Executive Dashboard without raw Security & Audit Events logs", async () => {
    render(
      <ThemeProvider>
        <AdminDashboardPage />
      </ThemeProvider>
    );

    expect(await screen.findByText("Super Admin Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Total Students")).toBeInTheDocument();
    expect(screen.getByText("Active Enrolments")).toBeInTheDocument();
    expect(screen.getByText("Total Revenue (INR Eq.)")).toBeInTheDocument();
    expect(screen.getByText("Mock Tests & Attempts")).toBeInTheDocument();
    expect(screen.getByText("Quick Actions")).toBeInTheDocument();
    expect(screen.getByText("Operational Priorities")).toBeInTheDocument();
    expect(screen.queryByText(/Recent Security & Audit Events/i)).not.toBeInTheDocument();
  });

  it("renders StatusBadge, sparkline KpiCard, and theme-aware EnterpriseCharts cleanly", () => {
    render(
      <div>
        <StatusBadge status="correction_required" />
        <StatusBadge status="operational" />
        <KpiCard
          label="Gross Collections"
          value="₹10,00,000"
          delta="+12.4%"
          deltaDirection="up"
          sparkline={[10, 15, 13, 22, 30]}
        />
        <AreaTrendChart data={[]} emptyText="No real transactions yet." />
        <ComboRevenueChart data={[]} emptyText="No combo data yet." />
        <DonutDistributionChart
          items={[{ label: "Canada", value: 4 }]}
          centerValue={4}
          centerLabel="Students"
        />
      </div>
    );

    expect(screen.getByText("Correction Required")).toBeInTheDocument();
    expect(screen.getByText("Operational")).toBeInTheDocument();
    expect(screen.getByText("Gross Collections")).toBeInTheDocument();
    expect(screen.getByText("₹10,00,000")).toBeInTheDocument();
    expect(screen.getByText("No real transactions yet.")).toBeInTheDocument();
    expect(screen.getByText("No combo data yet.")).toBeInTheDocument();
    expect(screen.getByText("Canada")).toBeInTheDocument();
  });

  it("Module 03 — renders role-specific sidebar from /admin/me/workspace and blocks unauthorized URLs with HTTP 403", async () => {
    const { apiClient } = await import("@/lib/apiClient");
    vi.mocked(apiClient.get).mockImplementation((url: string) => {
      if (url === "/admin/me/workspace") {
        return Promise.resolve({
          workspaceType: "professor",
          workspaceTitle: "Professor Academic Panel",
          workspaceSubtitle: "Courses, Evaluations & Student Performance",
          workspaceBadge: "Professor",
          roleKeys: ["professor"],
          permissions: ["students:read_assigned", "exams:read", "analytics:read"],
          assignedCountryCodes: ["CA", "AU"],
          navigationGroups: [
            {
              groupTitle: "Faculty Workspace",
              items: [
                { label: "Dashboard", href: "/admin/", matchPaths: ["/admin/"], iconKey: "dashboard" },
                { label: "My Students", href: "/admin/students/", matchPaths: ["/admin/students/"], iconKey: "students" },
                { label: "My Classes", href: "/admin/coaching/", matchPaths: ["/admin/coaching/"], iconKey: "planner" },
              ],
            },
          ],
          allowedPaths: ["/admin/", "/admin/students/", "/admin/coaching/"],
          kpis: { assignedStudentsCount: 2 },
          summaryList: [],
        });
      }
      return Promise.resolve({});
    });

    mockUsePathname.mockReturnValue("/admin/settings/");

    render(
      <ThemeProvider>
        <AdminShellFrame title="System Settings">
          <div>Sensitive Platform Configuration</div>
        </AdminShellFrame>
      </ThemeProvider>
    );

    expect((await screen.findAllByText("Professor Academic Panel")).length).toBeGreaterThan(0);
    expect(screen.getAllByText("My Students").length).toBeGreaterThan(0);
    expect(screen.getAllByText("My Classes").length).toBeGreaterThan(0);
    expect(screen.queryByText("Role Management")).not.toBeInTheDocument();
    expect(screen.getByTestId("admin-route-forbidden")).toBeInTheDocument();
    expect(screen.getByText(/Module Not Authorised for Your Role/i)).toBeInTheDocument();

    mockUsePathname.mockReturnValue("/admin/");
  });
});
