"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Command,
  CreditCard,
  Crown,
  ExternalLink,
  FileText,
  Globe2,
  GraduationCap,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Monitor,
  Moon,
  Package,
  Plus,
  RefreshCcw,
  Route,
  Search,
  Server,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sun,
  UserCheck,
  UserCog,
  Users,
  Video,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CommandPalette } from "@/components/admin/ui/CommandPalette";
import { ThemeSwitcherPill } from "@/components/admin/ui/PortalPrimitives";
import { SlideOverDrawer } from "@/components/admin/ui/SlideOverDrawer";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { apiClient } from "@/lib/apiClient";

export interface AdminCounters {
  unverifiedStudents: number;
  pendingDocuments: number;
  openTickets: number;
  pendingConsultations: number;
  activeInterventions: number;
  deadLetterJobs: number;
}

export interface AdminNavSubItem {
  label: string;
  href: string;
  requiredPermission?: string;
  counterKey?: keyof AdminCounters;
}

export interface AdminNavItem {
  label: string;
  href: string;
  matchPaths: string[];
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  counterKey?: keyof AdminCounters;
  requiredPermission?: string;
  children?: AdminNavSubItem[];
}

export interface AdminNavGroup {
  groupTitle: string;
  items: AdminNavItem[];
}

export interface WorkspaceNavSubItem {
  label: string;
  href: string;
  counterKey?: keyof AdminCounters;
  requiredPermission?: string;
}

export interface WorkspaceNavItem {
  label: string;
  href: string;
  matchPaths: string[];
  iconKey: string;
  badge?: string;
  counterKey?: keyof AdminCounters;
  requiredPermission?: string;
  children?: WorkspaceNavSubItem[];
}

export interface WorkspaceNavGroup {
  groupTitle: string;
  items: WorkspaceNavItem[];
}

export interface EmployeeWorkspacePayload {
  workspaceType:
    | "super_admin"
    | "professor"
    | "mentor"
    | "counsellor"
    | "finance"
    | "examination"
    | "documentation"
    | "support"
    | "custom";
  workspaceTitle: string;
  workspaceSubtitle: string;
  workspaceBadge: string;
  roleKeys: string[];
  permissions: string[];
  assignedCountryCodes: string[];
  navigationGroups: WorkspaceNavGroup[];
  allowedPaths: string[];
  kpis: Record<string, number | string>;
  summaryList: Array<Record<string, unknown>>;
  secondaryList?: Array<Record<string, unknown>>;
}

const WORKSPACE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  leads: MessageSquare,
  students: Users,
  pathways: Route,
  packages: Package,
  exams: GraduationCap,
  sliders: Sliders,
  payments: CreditCard,
  invoices: FileText,
  refunds: RefreshCcw,
  mentorship: UserCheck,
  analytics: BarChart3,
  communications: Mail,
  support: HelpCircle,
  admin_users: UserCog,
  roles: Lock,
  content: Globe2,
  health: Server,
  settings: Settings,
  audit: KeyRound,
  calendar: Calendar,
  planner: BookOpen,
  consultations: Video,
};

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    groupTitle: "Executive Workspace",
    items: [
      {
        label: "Dashboard",
        href: "/admin/",
        matchPaths: ["/admin/"],
        icon: LayoutDashboard,
      },
      {
        label: "Lead Management",
        href: "/admin/leads/",
        matchPaths: ["/admin/leads/"],
        icon: MessageSquare,
        counterKey: "pendingConsultations",
        requiredPermission: "leads:read",
        children: [
          { label: "All Leads & Pipeline", href: "/admin/leads/?tab=leads", requiredPermission: "leads:read" },
          { label: "Consultations", href: "/admin/leads/?tab=consultations", requiredPermission: "consultations:read", counterKey: "pendingConsultations" },
          { label: "Conversion Reports", href: "/admin/leads/?tab=reports", requiredPermission: "leads:read" },
        ],
      },
      {
        label: "Student Management",
        href: "/admin/students/",
        matchPaths: [
          "/admin/students/",
          "/admin/students/new/",
          "/admin/students/verification/",
          "/admin/students/bulk-actions/",
          "/admin/students/segments/",
          "/admin/crm/",
        ],
        icon: Users,
        counterKey: "unverifiedStudents",
        requiredPermission: "students:read",
        children: [
          { label: "All Students", href: "/admin/students/", requiredPermission: "students:read" },
          { label: "Add New Student", href: "/admin/students/new/", requiredPermission: "students:write" },
          { label: "Student Verification", href: "/admin/students/verification/", requiredPermission: "students:read", counterKey: "unverifiedStudents" },
          { label: "Bulk Actions", href: "/admin/students/bulk-actions/", requiredPermission: "students:write" },
          { label: "Tags & Segments", href: "/admin/students/segments/", requiredPermission: "students:read" },
          { label: "Student 360 CRM", href: "/admin/crm/", requiredPermission: "students:read" },
        ],
      },
      {
        label: "Paths & Steps",
        href: "/admin/pathways/",
        matchPaths: ["/admin/pathways/", "/admin/compliance/"],
        icon: Route,
        counterKey: "pendingDocuments",
        requiredPermission: "pathways:read",
        children: [
          { label: "Countries & Authorities", href: "/admin/pathways/?tab=countries", requiredPermission: "pathways:read" },
          { label: "Pathway Builder", href: "/admin/pathways/", requiredPermission: "pathways:read" },
          { label: "Student Pathways", href: "/admin/pathways/?tab=student-pathways", requiredPermission: "pathways:read" },
          { label: "Document Reviews", href: "/admin/compliance/?tab=documents", requiredPermission: "documents:review", counterKey: "pendingDocuments" },
          { label: "HCPC SOP Mapping", href: "/admin/compliance/?tab=hcpc", requiredPermission: "hcpc:review" },
          { label: "CORU Assistance", href: "/admin/compliance/?tab=coru", requiredPermission: "documents:review" },
        ],
      },
    ],
  },
  {
    groupTitle: "Commerce & Examinations",
    items: [
      {
        label: "Packages & Services",
        href: "/admin/commerce/?tab=services",
        matchPaths: ["/admin/commerce/"],
        icon: Package,
        requiredPermission: "pricing:read",
        children: [
          { label: "Service Catalogue", href: "/admin/commerce/?tab=services", requiredPermission: "pricing:read" },
          { label: "Predefined Packages", href: "/admin/commerce/?tab=predefined_packages", requiredPermission: "pricing:read" },
          { label: "Student Custom Packages", href: "/admin/commerce/?tab=custom_packages", requiredPermission: "pricing:read" },
          { label: "Coupons & Promotions", href: "/admin/commerce/?tab=coupons", requiredPermission: "pricing:read" },
        ],
      },
      {
        label: "Mock Tests",
        href: "/admin/exams/",
        matchPaths: ["/admin/exams/"],
        icon: GraduationCap,
        requiredPermission: "exams:read",
        children: [
          { label: "Question Bank", href: "/admin/exams/?tab=questions", requiredPermission: "questions:read" },
          { label: "Clinical Case Bank", href: "/admin/exams/?tab=cases", requiredPermission: "clinical_cases:read" },
          { label: "Examination Builder", href: "/admin/exams/?tab=builder", requiredPermission: "exams:read" },
          { label: "XML Import Centre", href: "/admin/exams/?tab=imports", requiredPermission: "questions:write" },
        ],
      },
      {
        label: "Exam Configurations",
        href: "/admin/exam-configurations/",
        matchPaths: ["/admin/exam-configurations/"],
        icon: Sliders,
        requiredPermission: "exams:read",
      },
      {
        label: "Payments & Pricing",
        href: "/admin/revenue/",
        matchPaths: ["/admin/revenue/"],
        icon: CreditCard,
        badge: "₹10L",
        requiredPermission: "analytics:revenue",
        children: [
          { label: "Revenue Command", href: "/admin/revenue/", requiredPermission: "analytics:revenue" },
          { label: "Orders & Payments", href: "/admin/commerce/?tab=payments", requiredPermission: "finance:read" },
          { label: "Regional Pricing Matrix", href: "/admin/commerce/?tab=pricing", requiredPermission: "pricing:read" },
        ],
      },
      {
        label: "Invoices",
        href: "/admin/invoices/",
        matchPaths: ["/admin/invoices/"],
        icon: FileText,
        requiredPermission: "finance:read",
      },
      {
        label: "Refunds & Reconciliation",
        href: "/admin/refunds/",
        matchPaths: ["/admin/refunds/"],
        icon: RefreshCcw,
        requiredPermission: "finance:read",
      },
    ],
  },
  {
    groupTitle: "Business Operations",
    items: [
      {
        label: "Professors & Mentorship",
        href: "/admin/mentorship/",
        matchPaths: ["/admin/mentorship/"],
        icon: UserCheck,
        requiredPermission: "students:read",
        children: [
          { label: "Mentors & Professors", href: "/admin/mentorship/?tab=mentors", requiredPermission: "students:read" },
          { label: "Coaching Programs", href: "/admin/mentorship/?tab=coaching", requiredPermission: "students:read" },
          { label: "Study Planner", href: "/admin/mentorship/?tab=planner", requiredPermission: "students:read" },
          { label: "Appointments", href: "/admin/mentorship/?tab=appointments", requiredPermission: "students:read" },
        ],
      },
      {
        label: "Reports & Analytics",
        href: "/admin/analytics/",
        matchPaths: ["/admin/analytics/"],
        icon: BarChart3,
        counterKey: "activeInterventions",
        requiredPermission: "analytics:read",
        children: [
          { label: "Business Intelligence", href: "/admin/analytics/?tab=bi", requiredPermission: "analytics:read" },
          { label: "Readiness Analytics", href: "/admin/analytics/?tab=readiness", requiredPermission: "analytics:read" },
          { label: "Intervention Centre", href: "/admin/analytics/?tab=interventions", requiredPermission: "analytics:read", counterKey: "activeInterventions" },
          { label: "Attempts & Results", href: "/admin/analytics/?tab=attempts", requiredPermission: "analytics:read" },
        ],
      },
      {
        label: "Communications",
        href: "/admin/communications/",
        matchPaths: ["/admin/communications/"],
        icon: Mail,
        requiredPermission: "support:read",
      },
      {
        label: "Support Tickets",
        href: "/admin/support/",
        matchPaths: ["/admin/support/"],
        icon: HelpCircle,
        counterKey: "openTickets",
        requiredPermission: "support:read",
      },
    ],
  },
  {
    groupTitle: "Administration",
    items: [
      {
        label: "Admin Management",
        href: "/admin/admin-management/",
        matchPaths: ["/admin/admin-management/"],
        icon: UserCog,
        requiredPermission: "users:read",
      },
      {
        label: "Role Management",
        href: "/admin/roles/",
        matchPaths: ["/admin/roles/"],
        icon: Lock,
        requiredPermission: "roles:read",
      },
      {
        label: "Website Content",
        href: "/admin/content/",
        matchPaths: ["/admin/content/"],
        icon: Globe2,
        requiredPermission: "roles:read",
      },
      {
        label: "System Health",
        href: "/admin/system-health/",
        matchPaths: ["/admin/system-health/"],
        icon: Server,
        counterKey: "deadLetterJobs",
        requiredPermission: "audit:read",
      },
      {
        label: "System Settings",
        href: "/admin/settings/",
        matchPaths: ["/admin/settings/", "/admin/operations/"],
        icon: Settings,
        requiredPermission: "audit:read",
      },
      {
        label: "Audit Logs",
        href: "/admin/audit-logs/",
        matchPaths: ["/admin/audit-logs/", "/admin/governance/"],
        icon: KeyRound,
        requiredPermission: "audit:read",
      },
    ],
  },
];

function hasAdminPermission(granted: string[], required?: string): boolean {
  if (!required) return true;
  if (granted.includes("*")) return true;
  if (granted.includes(required)) return true;
  const [resource] = required.split(":");
  return Boolean(resource && granted.includes(`${resource}:*`));
}

function getInitials(name?: string | null, email?: string | null): string {
  const src = (name || email || "AD").trim();
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

export function AdminShellFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "/admin/";
  const router = useRouter();
  const { user, adminProfile, permissions, logout } = useAuth();
  const { themePreference, resolvedTheme, cycleTheme } = useTheme();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moduleFilter, setModuleFilter] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const [counters, setCounters] = useState<AdminCounters | null>(null);
  const [workspace, setWorkspace] = useState<EmployeeWorkspacePayload | null>(null);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [notifications, setNotifications] = useState<
    Array<{
      _id: string;
      eventType: string;
      title: string;
      body: string;
      actionUrl: string | null;
      deliveryStatus: string;
      createdAt: string;
    }>
  >([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;

  useEffect(() => {
    try {
      const savedCollapse = localStorage.getItem("physiosphere_admin_sidebar_collapsed");
      if (savedCollapse === "true") setCollapsed(true);
    } catch {
      // Ignore storage access errors in SSR/tests
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiClient
      .get<AdminCounters>("/dashboard/admin/counters")
      .then((res) => {
        if (active && res && typeof res.unverifiedStudents === "number") {
          setCounters(res);
        }
      })
      .catch(() => {
        // Ignore gracefully when unauthenticated or in unit tests
      });
    apiClient
      .get<EmployeeWorkspacePayload>("/admin/me/workspace")
      .then((res) => {
        if (active && res && res.workspaceType && Array.isArray(res.navigationGroups)) {
          setWorkspace(res);
        }
      })
      .catch(() => {
        // Fallback gracefully to permission-filtered ADMIN_NAV_GROUPS
      });
    const fetchNotifs = () => {
      apiClient
        .get<{
          notifications?: Array<{
            _id: string;
            eventType: string;
            title: string;
            body: string;
            actionUrl: string | null;
            deliveryStatus: string;
            createdAt: string;
          }>;
          unreadCount?: number;
        }>("/notifications/me")
        .then((res) => {
          if (active && res && Array.isArray(res.notifications)) {
            setNotifications(res.notifications.slice(0, 8));
            setUnreadNotifCount(res.unreadCount ?? 0);
          }
        })
        .catch(() => {
          // Ignore when unauthenticated or in unit tests
        });
    };
    fetchNotifs();
    const timer = setInterval(fetchNotifs, 30_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [normalizedPath]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("physiosphere_admin_sidebar_collapsed", String(next));
      } catch {}
      return next;
    });
  };

  const effectivePermissions = useMemo(
    () =>
      workspace && Array.isArray(workspace.permissions) && workspace.permissions.length > 0
        ? workspace.permissions
        : permissions,
    [workspace, permissions]
  );

  const visibleGroups = useMemo(() => {
    const q = moduleFilter.trim().toLowerCase();
    const baseGroups: AdminNavGroup[] =
      workspace && workspace.navigationGroups.length > 0
        ? workspace.navigationGroups.map((group) => ({
            groupTitle: group.groupTitle,
            items: group.items.map((item) => ({
              label: item.label,
              href: item.href,
              matchPaths: item.matchPaths,
              icon: WORKSPACE_ICON_MAP[item.iconKey] ?? LayoutDashboard,
              badge: item.badge,
              counterKey: item.counterKey,
              requiredPermission: item.requiredPermission,
              children: item.children,
            })),
          }))
        : ADMIN_NAV_GROUPS;

    return baseGroups
      .map((group) => ({
        ...group,
        items: group.items
          .filter((item) => hasAdminPermission(effectivePermissions, item.requiredPermission))
          .map((item) => ({
            ...item,
            children: item.children?.filter((c) =>
              hasAdminPermission(effectivePermissions, c.requiredPermission)
            ),
          }))
          .filter((item) => {
            if (!q) return true;
            const matchesItem =
              item.label.toLowerCase().includes(q) ||
              group.groupTitle.toLowerCase().includes(q);
            const matchesChild = item.children?.some((c) => c.label.toLowerCase().includes(q));
            return matchesItem || Boolean(matchesChild);
          }),
      }))
      .filter((g) => g.items.length > 0);
  }, [moduleFilter, effectivePermissions, workspace]);

  const isRouteAllowed = useMemo(() => {
    if (!workspace || workspace.workspaceType === "super_admin") return true;
    const allowed = workspace.allowedPaths || [];
    if (allowed.includes("*")) return true;
    const cleanCurrent = normalizedPath.split("?")[0] || "/admin/";
    if (allowed.includes(cleanCurrent)) return true;
    if (allowed.includes("/admin/students/") && cleanCurrent.startsWith("/admin/students/")) {
      return true;
    }
    if (allowed.includes("/admin/crm/") && cleanCurrent.startsWith("/admin/crm/")) {
      return true;
    }
    return false;
  }, [workspace, normalizedPath]);

  const quickCreateActions = useMemo(
    () =>
      [
        {
          label: "+ Add New Student",
          href: "/admin/students/new/",
          requiredPermission: "students:write",
        },
        {
          label: "+ Add Enquiry / Lead",
          href: "/admin/leads/",
          requiredPermission: "leads:write",
        },
        {
          label: "+ Create Service / Package",
          href: "/admin/commerce/?tab=services",
          requiredPermission: "pricing:read",
        },
        {
          label: "+ Import XML Mock Test",
          href: "/admin/exams/?tab=imports",
          requiredPermission: "questions:write",
        },
        {
          label: "+ Create Mock Exam",
          href: "/admin/exams/?tab=builder",
          requiredPermission: "exams:read",
        },
        {
          label: "+ Provision Employee",
          href: "/admin/admin-management/",
          requiredPermission: "users:read",
        },
      ].filter((a) => hasAdminPermission(effectivePermissions, a.requiredPermission)),
    [effectivePermissions]
  );

  const toggleGroup = (groupTitle: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupTitle]: !prev[groupTitle] }));
  };

  const toggleItemExpand = (label: string) => {
    setExpandedItems((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim();
    router.push(q ? `/admin/students/?search=${encodeURIComponent(q)}` : "/admin/students/");
  };

  const totalAlerts =
    (counters
      ? counters.unverifiedStudents +
        counters.pendingDocuments +
        counters.openTickets +
        counters.activeInterventions +
        counters.deadLetterJobs
      : 0) + unreadNotifCount;

  const initials = getInitials(adminProfile?.fullName, user?.email);
  const roleLabel = (user?.roleKeys[0] || "super_admin").replace(/_/g, " ");
  const displayName = adminProfile?.fullName || user?.email || "Administrator";
  const designation = adminProfile?.designation || "Platform Control";

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="ps-preserve-white flex h-full flex-col">
      {/* Brand Lockup */}
      <div
        className="flex items-center justify-between border-b px-4 py-3.5"
        style={{ borderColor: "var(--ps-sidebar-border)" }}
      >
        <Link href="/admin/" className="flex items-center gap-2.5 overflow-hidden">
          <BrandMark size="sm" />
        </Link>
        <button
          type="button"
          onClick={toggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden rounded-lg border border-white/15 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:inline-flex"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Signed-in Workspace Identification Card */}
      {!collapsed && (
        <div
          className="border-b px-3.5 py-3"
          style={{ borderColor: "var(--ps-sidebar-border)" }}
        >
          <div
            className="flex items-center gap-2.5 rounded-xl border px-3 py-2.5"
            style={{
              backgroundColor: "var(--ps-sidebar-elevated)",
              borderColor: "rgba(255, 255, 255, 0.10)",
            }}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C7A75E]/20 text-[#E9CF8E]">
              <Crown className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-xs font-bold text-white">
                {workspace?.workspaceTitle || roleLabel}
              </p>
              <p className="truncate text-[10px] text-slate-300">
                {workspace?.workspaceSubtitle || designation}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar Search */}
      {!collapsed && (
        <div
          className="border-b px-3 py-2.5"
          style={{ borderColor: "var(--ps-sidebar-border)" }}
        >
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              name="admin-sidebar-filter"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              placeholder="Filter navigation..."
              aria-label="Filter navigation modules"
              className="w-full rounded-xl border border-white/15 bg-white/5 py-1.5 pr-2.5 pl-8 text-xs text-white placeholder:text-slate-400 focus:border-[#C7A75E] focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Categorized Collapsible Navigation Groups (Exact Section 7 Architecture) */}
      <nav
        aria-label="Admin CRM Navigation"
        className="flex-1 space-y-4 overflow-y-auto px-3 py-3.5"
      >
        {visibleGroups.map((group) => {
          const isGroupCollapsed = Boolean(collapsedGroups[group.groupTitle]) && !collapsed;
          return (
            <div key={group.groupTitle} className="space-y-1">
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.groupTitle)}
                  className="flex w-full items-center justify-between px-2 py-1 text-[10px] font-bold tracking-[0.14em] text-[#E2C275]/90 uppercase hover:text-[#FFE9AE]"
                >
                  <span>{group.groupTitle}</span>
                  <ChevronDown
                    className={`h-3 w-3 transition-transform ${
                      isGroupCollapsed ? "-rotate-90" : ""
                    }`}
                  />
                </button>
              )}

              {!isGroupCollapsed && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = item.matchPaths.includes(normalizedPath);
                    const hasChildren = Boolean(item.children && item.children.length > 0);
                    const isSubOpen =
                      expandedItems[item.label] ?? (active && !moduleFilter.trim() ? false : Boolean(moduleFilter.trim()));
                    const counterValue =
                      item.counterKey && counters ? counters[item.counterKey] : 0;

                    return (
                      <div key={item.label}>
                        <div className="flex items-center gap-1">
                          <Link
                            href={item.href}
                            onClick={onNavigate}
                            title={collapsed ? item.label : undefined}
                            className={`flex flex-1 items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-all ${
                              active
                                ? resolvedTheme === "light"
                                  ? "bg-gradient-to-r from-[#C7A75E] to-[#B08E43] text-[#101B2B] font-semibold shadow-sm"
                                  : "border border-[#C7AA68]/45 bg-[#20324B] text-[#F4DDA1] font-semibold shadow-[inset_3px_0_0_#C7AA68]"
                                : "border border-transparent text-slate-300 hover:bg-white/8 hover:text-white"
                            }`}
                          >
                            <span
                              className={`flex min-w-0 items-center gap-2.5 ${
                                collapsed ? "mx-auto justify-center" : ""
                              }`}
                            >
                              <Icon
                                className={`h-4 w-4 shrink-0 ${
                                  active
                                    ? resolvedTheme === "light"
                                      ? "text-[#101B2B]"
                                      : "text-[#C7AA68]"
                                    : "text-slate-300"
                                }`}
                              />
                              {!collapsed && <span className="truncate">{item.label}</span>}
                            </span>

                            {!collapsed && item.badge && (
                              <span
                                className={`ml-2 shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                  active && resolvedTheme === "light"
                                    ? "bg-[#142D4C]/20 text-[#101B2B]"
                                    : "bg-[#C7A75E]/20 text-[#E9CF8E]"
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}

                            {!collapsed && !item.badge && counterValue > 0 && (
                              <span
                                className={`ml-2 shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                  active && resolvedTheme === "light"
                                    ? "bg-[#142D4C] text-white"
                                    : "bg-sky-400/20 text-sky-200"
                                }`}
                              >
                                {counterValue}
                              </span>
                            )}
                          </Link>

                          {!collapsed && hasChildren && (
                            <button
                              type="button"
                              aria-label={`Toggle ${item.label} submenu`}
                              onClick={() => toggleItemExpand(item.label)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                            >
                              <ChevronDown
                                className={`h-3.5 w-3.5 transition-transform ${
                                  isSubOpen ? "rotate-0" : "-rotate-90"
                                }`}
                              />
                            </button>
                          )}
                        </div>

                        {!collapsed && hasChildren && isSubOpen && (
                          <div className="mt-1 ml-4 space-y-0.5 border-l border-white/12 pl-3">
                            {item.children!.map((sub) => {
                              const subCounter =
                                sub.counterKey && counters ? counters[sub.counterKey] : 0;
                              return (
                                <Link
                                  key={sub.label}
                                  href={sub.href}
                                  onClick={onNavigate}
                                  className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px] text-slate-300 hover:bg-white/8 hover:text-white"
                                >
                                  <span className="truncate">{sub.label}</span>
                                  {subCounter > 0 && (
                                    <span className="ml-2 rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold text-sky-200">
                                      {subCounter}
                                    </span>
                                  )}
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Sidebar Bottom Controls */}
      <div
        className="space-y-2.5 border-t p-3"
        style={{ borderColor: "var(--ps-sidebar-border)" }}
      >
        {!collapsed && (
          <div className="flex items-center justify-between gap-2">
            <ThemeSwitcherPill />
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
              <ShieldCheck className="h-3 w-3" />
              <span>RBAC</span>
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-1.5">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#C7A75E]" />
            {!collapsed && <span>Public Website</span>}
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-950/30 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-950/50"
          >
            <LogOut className="h-3.5 w-3.5" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    </div>
  );

  const ThemeIcon =
    themePreference === "dark" ? Moon : themePreference === "light" ? Sun : Monitor;

  return (
    <div
      className="ps-portal min-h-screen"
      data-theme={resolvedTheme}
      style={{ backgroundColor: "var(--ps-bg)", color: "var(--ps-text-primary)" }}
    >
      {/* Desktop Fixed Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r transition-all duration-200 lg:block ${
          collapsed ? "w-[76px]" : "w-[268px]"
        }`}
        style={{
          backgroundColor: "var(--ps-sidebar-bg)",
          borderColor: "var(--ps-sidebar-border)",
        }}
      >
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="relative z-10 flex h-full w-72 flex-col border-r"
            style={{
              backgroundColor: "var(--ps-sidebar-bg)",
              borderColor: "var(--ps-sidebar-border)",
            }}
          >
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close CRM navigation"
              className="absolute top-3.5 right-3 rounded-lg p-1 text-slate-300 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
            {renderSidebarContent(() => setMobileOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Region */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          collapsed ? "lg:pl-[76px]" : "lg:pl-[268px]"
        }`}
      >
        {/* Crisp Theme-Aware Global Top Header (White in Light Mode, Deep Slate in Dark Mode) */}
        <header
          className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b px-4 sm:px-6"
          style={{
            backgroundColor: "var(--ps-header-bg)",
            borderColor: "var(--ps-border)",
          }}
        >
          <div className="flex min-w-0 max-w-[260px] shrink items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open CRM navigation"
              className="ps-btn-secondary rounded-xl p-2 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <div
                className="flex items-center gap-1.5 text-[11px] font-medium"
                style={{ color: "var(--ps-text-secondary)" }}
              >
                <Link
                  href="/admin/"
                  className="font-semibold hover:underline"
                  style={{ color: "var(--ps-accent)" }}
                >
                  Admin Workspace
                </Link>
                <span>/</span>
                <span className="truncate font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                  {title}
                </span>
              </div>
              {subtitle && (
                <p
                  className="hidden truncate text-[11px] sm:block"
                  style={{ color: "var(--ps-text-secondary)" }}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Centered Global Search + Command Palette Trigger */}
          <div className="hidden min-w-[220px] max-w-md flex-1 items-center gap-2 md:flex">
            <form onSubmit={handleGlobalSearch} className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5"
                style={{ color: "var(--ps-text-muted)" }}
              />
              <input
                type="search"
                name="global-student-search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search students, leads, packages, exams..."
                aria-label="Global student search"
                className="ps-input w-full rounded-xl py-1.5 pr-3 pl-9 text-xs"
              />
            </form>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="ps-btn-secondary inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold"
            >
              <Command className="h-3 w-3" style={{ color: "var(--ps-accent)" }} />
              <span>K</span>
            </button>
          </div>

          {/* Right Header Actions */}
          <div className="relative flex items-center gap-2">
            {/* Permission-Filtered Quick Action Menu */}
            {quickCreateActions.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setQuickCreateOpen((v) => !v);
                    setNotifOpen(false);
                    setProfileMenuOpen(false);
                  }}
                  aria-label="Quick create menu"
                  className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Quick Action</span>
                  <ChevronDown className="h-3 w-3 opacity-80" />
                </button>
                {quickCreateOpen && (
                  <div
                    className="ps-card absolute right-0 mt-2 w-60 rounded-2xl p-2 text-xs shadow-xl"
                    style={{ backgroundColor: "var(--ps-surface)" }}
                  >
                    {quickCreateActions.map((act) => (
                      <Link
                        key={act.href}
                        href={act.href}
                        onClick={() => setQuickCreateOpen(false)}
                        className="block rounded-xl px-3 py-2 font-medium transition-colors hover:bg-slate-500/10"
                        style={{ color: "var(--ps-text-primary)" }}
                      >
                        {act.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setQuickCreateOpen(false);
                  setProfileMenuOpen(false);
                }}
                aria-label="Notification centre"
                className="ps-btn-secondary relative rounded-xl p-2"
              >
                <Bell className="h-4 w-4" />
                {totalAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[9px] font-bold text-white">
                    {totalAlerts > 99 ? "99+" : totalAlerts}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div
                  className="ps-card absolute right-0 mt-2 w-80 max-h-[75vh] overflow-y-auto space-y-2.5 rounded-2xl p-3 text-xs shadow-xl"
                  style={{ backgroundColor: "var(--ps-surface)" }}
                >
                  {notifications.length > 0 && (
                    <div className="space-y-1.5 border-b pb-2.5" style={{ borderColor: "var(--ps-border)" }}>
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold" style={{ color: "var(--ps-text-primary)" }}>
                          Recent Enquiry &amp; System Alerts
                        </p>
                        {unreadNotifCount > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              apiClient
                                .patch("/notifications/read-all", {})
                                .then(() => {
                                  setUnreadNotifCount(0);
                                  setNotifications((prev) =>
                                    prev.map((n) => ({ ...n, deliveryStatus: "read" }))
                                  );
                                })
                                .catch(() => {});
                            }}
                            className="text-[10px] font-semibold hover:underline"
                            style={{ color: "var(--ps-blue)" }}
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      {notifications.slice(0, 5).map((n) => (
                        <Link
                          key={n._id}
                          href={n.actionUrl || "/admin/leads/"}
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.deliveryStatus !== "read") {
                              apiClient
                                .patch(`/notifications/${n._id}/read`, {})
                                .then(() => {
                                  setUnreadNotifCount((c) => Math.max(0, c - 1));
                                  setNotifications((prev) =>
                                    prev.map((x) =>
                                      x._id === n._id ? { ...x, deliveryStatus: "read" } : x
                                    )
                                  );
                                })
                                .catch(() => {});
                            }
                          }}
                          className="block rounded-xl border px-2.5 py-2 transition-colors hover:bg-slate-500/10"
                          style={{
                            borderColor:
                              n.deliveryStatus !== "read" ? "var(--ps-accent)" : "var(--ps-border)",
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                              {n.title}
                            </span>
                            {n.deliveryStatus !== "read" && (
                              <span
                                className="h-2 w-2 shrink-0 rounded-full"
                                style={{ backgroundColor: "var(--ps-accent)" }}
                              />
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                            {n.body}
                          </p>
                          <span className="mt-1 inline-block text-[10px] font-semibold" style={{ color: "var(--ps-blue)" }}>
                            View Lead →
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}

                  <p className="font-bold" style={{ color: "var(--ps-text-primary)" }}>
                    Operational Queue Alerts
                  </p>
                  <Link
                    href="/admin/students/verification/"
                    onClick={() => setNotifOpen(false)}
                    className="flex justify-between rounded-xl px-2.5 py-2 hover:bg-slate-500/10"
                  >
                    <span>Pending Email Verifications</span>
                    <strong>{counters?.unverifiedStudents ?? 0}</strong>
                  </Link>
                  <Link
                    href="/admin/compliance/?tab=documents"
                    onClick={() => setNotifOpen(false)}
                    className="flex justify-between rounded-xl px-2.5 py-2 hover:bg-slate-500/10"
                  >
                    <span>Pending Document Reviews</span>
                    <strong>{counters?.pendingDocuments ?? 0}</strong>
                  </Link>
                  <Link
                    href="/admin/support/"
                    onClick={() => setNotifOpen(false)}
                    className="flex justify-between rounded-xl px-2.5 py-2 hover:bg-slate-500/10"
                  >
                    <span>Open Support Tickets</span>
                    <strong>{counters?.openTickets ?? 0}</strong>
                  </Link>
                  <Link
                    href="/admin/analytics/?tab=interventions"
                    onClick={() => setNotifOpen(false)}
                    className="flex justify-between rounded-xl px-2.5 py-2 hover:bg-slate-500/10"
                  >
                    <span>Active Intervention Tasks</span>
                    <strong>{counters?.activeInterventions ?? 0}</strong>
                  </Link>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Help centre"
              className="ps-btn-secondary hidden rounded-xl p-2 sm:inline-flex"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              aria-label="Toggle workspace theme"
              title={`Theme: ${themePreference} (resolved: ${resolvedTheme}) — click to switch`}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold"
            >
              <ThemeIcon className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
              <span className="hidden xl:inline capitalize">{themePreference}</span>
            </button>

            {/* User Profile Pill + Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setQuickCreateOpen(false);
                  setNotifOpen(false);
                }}
                aria-label="Account menu"
                className="ps-btn-secondary flex items-center gap-2 rounded-2xl px-2.5 py-1.5 text-left"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#142D4C] to-[#264B7A] text-[11px] font-bold text-[#F4DDA1]">
                  {initials}
                </div>
                <div className="hidden leading-tight sm:block">
                  <p
                    className="max-w-[130px] truncate text-xs font-semibold"
                    style={{ color: "var(--ps-text-primary)" }}
                  >
                    {displayName}
                  </p>
                  <p
                    className="max-w-[130px] truncate text-[10px] capitalize"
                    style={{ color: "var(--ps-text-secondary)" }}
                  >
                    {designation} · {roleLabel}
                  </p>
                </div>
                <ChevronDown className="hidden h-3.5 w-3.5 sm:block opacity-60" />
              </button>

              {profileMenuOpen && (
                <div
                  className="ps-card absolute right-0 mt-2 w-60 space-y-1 rounded-2xl p-2 text-xs shadow-xl"
                  style={{ backgroundColor: "var(--ps-surface)" }}
                >
                  <div
                    className="border-b px-3 py-2"
                    style={{ borderColor: "var(--ps-border)" }}
                  >
                    <p className="font-bold truncate" style={{ color: "var(--ps-text-primary)" }}>
                      {displayName}
                    </p>
                    <p className="text-[11px] truncate" style={{ color: "var(--ps-text-secondary)" }}>
                      {user?.email}
                    </p>
                    <span
                      className="mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: "var(--ps-badge-emerald-bg)",
                        color: "var(--ps-badge-emerald-text)",
                      }}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      <span>TOTP MFA Active</span>
                    </span>
                  </div>
                  <Link
                    href="/admin/settings/"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block rounded-xl px-3 py-2 hover:bg-slate-500/10"
                  >
                    Account &amp; System Settings
                  </Link>
                  <Link
                    href="/admin/audit-logs/"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block rounded-xl px-3 py-2 hover:bg-slate-500/10"
                  >
                    Security &amp; Audit Activity
                  </Link>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left font-semibold text-rose-600 hover:bg-rose-500/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Enterprise Workspace Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7">
          {isRouteAllowed ? (
            children
          ) : (
            <div
              data-testid="admin-route-forbidden"
              className="ps-card mx-auto mt-8 max-w-xl rounded-2xl p-8 text-center"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
                <ShieldAlert className="h-7 w-7" />
              </div>
              <p className="text-xs font-bold tracking-[0.16em] text-rose-500 uppercase">
                HTTP 403 · Access Restricted
              </p>
              <h2
                className="mt-2 text-xl font-bold"
                style={{ color: "var(--ps-text-primary)" }}
              >
                Module Not Authorised for Your Role
              </h2>
              <p className="mt-2 text-sm" style={{ color: "var(--ps-text-secondary)" }}>
                Your active workspace (<strong>{workspace?.workspaceTitle || roleLabel}</strong>) does
                not hold permission for <code>{normalizedPath}</code>. Contact the Super
                Administrator if you require additional RBAC scopes.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/admin/"
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold shadow-sm transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "#142D4C", color: "#FFFFFF" }}
                >
                  Return to My Workspace
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />

      <SlideOverDrawer
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="PhysioSphere Workspace Help Centre"
        subtitle="Keyboard Shortcuts, Theme Modes & Governance Safeguards"
      >
        <div className="space-y-4 text-xs">
          <div className="ps-card-muted rounded-xl p-4 space-y-2">
            <h3 className="font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Keyboard Shortcuts
            </h3>
            <p style={{ color: "var(--ps-text-secondary)" }}>
              <strong>Cmd / Ctrl + K</strong> — Open Global Command Palette (search students,
              leads, orders, exams, or jump directly to any module).
            </p>
            <p style={{ color: "var(--ps-text-secondary)" }}>
              <strong>Escape</strong> — Close open slide-over drawers and search palette.
            </p>
          </div>
          <div className="ps-card-muted rounded-xl p-4 space-y-2">
            <h3 className="font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Enterprise Governance Rules
            </h3>
            <ul className="list-disc pl-4 space-y-1" style={{ color: "var(--ps-text-secondary)" }}>
              <li>Email verification completes exclusively via single-use student inbox links.</li>
              <li>Internal document approvals never substitute official regulatory clearance.</li>
              <li>Paid services activate only after verified backend payment/webhook confirmation.</li>
              <li>Confidential internal notes and audit logs are strictly isolated from students.</li>
            </ul>
          </div>
        </div>
      </SlideOverDrawer>
    </div>
  );
}

export function AdminPortalShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute requiredAccountType="admin">
      <AdminShellFrame title={title} subtitle={subtitle}>
        {children}
      </AdminShellFrame>
    </ProtectedRoute>
  );
}
