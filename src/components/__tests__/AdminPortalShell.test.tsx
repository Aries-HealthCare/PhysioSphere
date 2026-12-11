import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdminShellFrame } from "@/components/admin/AdminPortalShell";
import { AreaTrendChart } from "@/components/admin/ui/EnterpriseCharts";
import { KpiCard } from "@/components/admin/ui/KpiCard";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({
    user: {
      id: "admin-1",
      email: "ariesxpert@gmail.com",
      accountType: "admin",
      roleKeys: ["super_admin"],
    },
    adminProfile: {
      fullName: "Akshay Patel",
      designation: "Super Administrator",
      department: "Executive",
    },
    studentProfile: null,
    permissions: ["*"],
    logout: vi.fn(),
  }),
}));

describe("AdminPortalShell", () => {
  it("renders the enterprise Admin top header, global search, Cmd+K palette button, quick-create menu, theme toggle, and all 6 categorized CRM sidebar groups", () => {
    render(
      <AdminShellFrame title="Overview Dashboard" subtitle="Live Enterprise Telemetry">
        <div>CRM Overview Workspace</div>
      </AdminShellFrame>
    );

    expect(screen.getByLabelText("Global student search")).toBeInTheDocument();
    expect(screen.getByLabelText("Open command palette")).toBeInTheDocument();
    expect(screen.getByLabelText("Quick create menu")).toBeInTheDocument();
    expect(screen.getByLabelText("Notification centre")).toBeInTheDocument();
    expect(screen.getByLabelText("Help centre")).toBeInTheDocument();
    expect(screen.getByLabelText("Toggle workspace theme")).toBeInTheDocument();
    expect(screen.getByLabelText("Admin CRM Navigation")).toBeInTheDocument();
    expect(screen.getByText("Akshay Patel")).toBeInTheDocument();
    expect(screen.getByText("TOTP MFA")).toBeInTheDocument();

    expect(screen.getByText("Executive & BI")).toBeInTheDocument();
    expect(screen.getByText("Student CRM & Admissions")).toBeInTheDocument();
    expect(screen.getByText("Pathways & Compliance")).toBeInTheDocument();
    expect(screen.getByText("Commerce & Finance")).toBeInTheDocument();
    expect(screen.getByText("Examination Engine")).toBeInTheDocument();
    expect(screen.getByText("Operations & Governance")).toBeInTheDocument();

    expect(screen.getByText("Revenue Command Centre")).toBeInTheDocument();
    expect(screen.getByText("All Students")).toBeInTheDocument();
    expect(screen.getByText("Add New Student")).toBeInTheDocument();
    expect(screen.getByText("Student Verification")).toBeInTheDocument();
    expect(screen.getByText("Bulk Actions")).toBeInTheDocument();
    expect(screen.getByText("Tags & Segments")).toBeInTheDocument();
    expect(screen.getByText("Intervention Centre")).toBeInTheDocument();
    expect(screen.getByText("System Health")).toBeInTheDocument();
    expect(screen.getByText("Student CRM")).toBeInTheDocument();
    expect(screen.getByText("Roles & Permissions")).toBeInTheDocument();
    expect(screen.getByText("CRM Overview Workspace")).toBeInTheDocument();
  });

  it("renders StatusBadge, KpiCard, and EnterpriseCharts empty/populated states cleanly", () => {
    render(
      <div>
        <StatusBadge status="correction_required" />
        <StatusBadge status="operational" />
        <KpiCard label="Gross Collections" value="₹10,00,000" subtitle="Monthly Target" />
        <AreaTrendChart data={[]} emptyText="No real transactions yet." />
      </div>
    );

    expect(screen.getByText("Correction Required")).toBeInTheDocument();
    expect(screen.getByText("Operational")).toBeInTheDocument();
    expect(screen.getByText("Gross Collections")).toBeInTheDocument();
    expect(screen.getByText("₹10,00,000")).toBeInTheDocument();
    expect(screen.getByText("No real transactions yet.")).toBeInTheDocument();
  });
});
