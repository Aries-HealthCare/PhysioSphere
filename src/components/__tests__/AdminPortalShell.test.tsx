import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdminShellFrame } from "@/components/admin/AdminPortalShell";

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
  it("renders the enterprise Admin top header, global search, and all 6 categorized CRM sidebar groups", () => {
    render(
      <AdminShellFrame title="Overview Dashboard" subtitle="Live Enterprise Telemetry">
        <div>CRM Overview Workspace</div>
      </AdminShellFrame>
    );

    expect(screen.getByLabelText("Global student search")).toBeInTheDocument();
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
    expect(screen.getByText("Student CRM")).toBeInTheDocument();
    expect(screen.getByText("Roles & Permissions")).toBeInTheDocument();
    expect(screen.getByText("CRM Overview Workspace")).toBeInTheDocument();
  });
});
