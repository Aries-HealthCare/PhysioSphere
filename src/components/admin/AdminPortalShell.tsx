"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  CreditCard,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  FolderLock,
  Globe2,
  GraduationCap,
  HelpCircle,
  IndianRupee,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  RefreshCcw,
  Route,
  Search,
  Settings,
  ShieldCheck,
  Tag,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";

interface AdminNavItem {
  label: string;
  href: string;
  matchPath: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  requiredPermission?: string;
}

interface AdminNavGroup {
  groupTitle: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    groupTitle: "Executive & BI",
    items: [
      {
        label: "Overview Dashboard",
        href: "/admin/",
        matchPath: "/admin/",
        icon: LayoutDashboard,
      },
      {
        label: "Revenue Command Centre",
        href: "/admin/revenue/",
        matchPath: "/admin/revenue/",
        icon: IndianRupee,
        badge: "₹10L",
        requiredPermission: "analytics:revenue",
      },
      {
        label: "Business Intelligence",
        href: "/admin/analytics/?tab=bi",
        matchPath: "/admin/analytics/",
        icon: BarChart3,
        requiredPermission: "analytics:read",
      },
      {
        label: "Readiness Analytics",
        href: "/admin/analytics/?tab=readiness",
        matchPath: "/admin/analytics/",
        icon: TrendingUp,
        requiredPermission: "analytics:read",
      },
    ],
  },
  {
    groupTitle: "Student CRM & Admissions",
    items: [
      {
        label: "Student CRM",
        href: "/admin/crm/",
        matchPath: "/admin/crm/",
        icon: Users,
        requiredPermission: "students:read",
      },
      {
        label: "Student Registrations",
        href: "/admin/crm/?tab=registrations",
        matchPath: "/admin/crm/",
        icon: UserPlus,
        requiredPermission: "students:read",
      },
      {
        label: "Lead Management",
        href: "/admin/leads/?tab=leads",
        matchPath: "/admin/leads/",
        icon: MessageSquare,
        requiredPermission: "leads:read",
      },
      {
        label: "Country Selection Consultations",
        href: "/admin/leads/?tab=consultations",
        matchPath: "/admin/leads/",
        icon: Compass,
        requiredPermission: "consultations:read",
      },
      {
        label: "Study Planner",
        href: "/admin/mentorship/?tab=planner",
        matchPath: "/admin/mentorship/",
        icon: CheckSquare,
        requiredPermission: "students:read",
      },
      {
        label: "Coaching Management",
        href: "/admin/mentorship/?tab=coaching",
        matchPath: "/admin/mentorship/",
        icon: GraduationCap,
        requiredPermission: "students:read",
      },
      {
        label: "Mentor Management",
        href: "/admin/mentorship/?tab=mentors",
        matchPath: "/admin/mentorship/",
        icon: UserCheck,
        requiredPermission: "students:read",
      },
      {
        label: "Appointments",
        href: "/admin/mentorship/?tab=appointments",
        matchPath: "/admin/mentorship/",
        icon: Calendar,
        requiredPermission: "students:read",
      },
    ],
  },
  {
    groupTitle: "Pathways & Compliance",
    items: [
      {
        label: "Countries & Authorities",
        href: "/admin/pathways/?tab=countries",
        matchPath: "/admin/pathways/",
        icon: Globe2,
        requiredPermission: "pathways:read",
      },
      {
        label: "Pathway Builder",
        href: "/admin/pathways/",
        matchPath: "/admin/pathways/",
        icon: Route,
        requiredPermission: "pathways:read",
      },
      {
        label: "Student Pathway Management",
        href: "/admin/pathways/?tab=student-pathways",
        matchPath: "/admin/pathways/",
        icon: Briefcase,
        requiredPermission: "pathways:read",
      },
      {
        label: "Document Management",
        href: "/admin/compliance/?tab=documents",
        matchPath: "/admin/compliance/",
        icon: FolderLock,
        requiredPermission: "documents:review",
      },
      {
        label: "HCPC SOP Mapping",
        href: "/admin/compliance/?tab=hcpc",
        matchPath: "/admin/compliance/",
        icon: FileCheck2,
        requiredPermission: "hcpc:review",
      },
      {
        label: "CORU Assistance",
        href: "/admin/compliance/?tab=coru",
        matchPath: "/admin/compliance/",
        icon: Building2,
        requiredPermission: "documents:review",
      },
    ],
  },
  {
    groupTitle: "Commerce & Finance",
    items: [
      {
        label: "Services Management",
        href: "/admin/commerce/?tab=services",
        matchPath: "/admin/commerce/",
        icon: Briefcase,
        requiredPermission: "pricing:read",
      },
      {
        label: "Package Management",
        href: "/admin/exams/?tab=packages",
        matchPath: "/admin/exams/",
        icon: Package,
        requiredPermission: "packages:read",
      },
      {
        label: "Pricing Management",
        href: "/admin/commerce/?tab=pricing",
        matchPath: "/admin/commerce/",
        icon: Tag,
        requiredPermission: "pricing:read",
      },
      {
        label: "Payments & Invoices",
        href: "/admin/commerce/?tab=payments",
        matchPath: "/admin/commerce/",
        icon: CreditCard,
        requiredPermission: "finance:read",
      },
      {
        label: "Refunds & Reconciliation",
        href: "/admin/commerce/?tab=refunds",
        matchPath: "/admin/commerce/",
        icon: RefreshCcw,
        requiredPermission: "finance:read",
      },
      {
        label: "Coupons & Promotions",
        href: "/admin/commerce/?tab=coupons",
        matchPath: "/admin/commerce/",
        icon: Award,
        requiredPermission: "pricing:read",
      },
    ],
  },
  {
    groupTitle: "Examination Engine",
    items: [
      {
        label: "Question Bank",
        href: "/admin/exams/?tab=questions",
        matchPath: "/admin/exams/",
        icon: BookOpen,
        requiredPermission: "questions:read",
      },
      {
        label: "Clinical Case Bank",
        href: "/admin/exams/?tab=cases",
        matchPath: "/admin/exams/",
        icon: FileSpreadsheet,
        requiredPermission: "clinical_cases:read",
      },
      {
        label: "Examination Builder",
        href: "/admin/exams/?tab=builder",
        matchPath: "/admin/exams/",
        icon: Award,
        requiredPermission: "exams:read",
      },
      {
        label: "Examination Attempts",
        href: "/admin/analytics/?tab=attempts",
        matchPath: "/admin/analytics/",
        icon: Activity,
        requiredPermission: "analytics:read",
      },
      {
        label: "Examination Results",
        href: "/admin/analytics/?tab=results",
        matchPath: "/admin/analytics/",
        icon: BarChart3,
        requiredPermission: "analytics:read",
      },
    ],
  },
  {
    groupTitle: "Operations & Governance",
    items: [
      {
        label: "Notifications",
        href: "/admin/operations/?tab=notifications",
        matchPath: "/admin/operations/",
        icon: Bell,
        requiredPermission: "support:read",
      },
      {
        label: "Support Tickets",
        href: "/admin/operations/?tab=tickets",
        matchPath: "/admin/operations/",
        icon: HelpCircle,
        requiredPermission: "support:read",
      },
      {
        label: "Roles & Permissions",
        href: "/admin/governance/?tab=roles",
        matchPath: "/admin/governance/",
        icon: Lock,
        requiredPermission: "roles:read",
      },
      {
        label: "Website Content Management",
        href: "/admin/governance/?tab=content",
        matchPath: "/admin/governance/",
        icon: Globe2,
        requiredPermission: "roles:read",
      },
      {
        label: "Audit Logs",
        href: "/admin/governance/?tab=audit",
        matchPath: "/admin/governance/",
        icon: Activity,
        requiredPermission: "audit:read",
      },
      {
        label: "System Settings",
        href: "/admin/operations/?tab=settings",
        matchPath: "/admin/operations/",
        icon: Settings,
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

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moduleFilter, setModuleFilter] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;

  const visibleGroups = useMemo(() => {
    const q = moduleFilter.trim().toLowerCase();
    return ADMIN_NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          hasAdminPermission(permissions, item.requiredPermission) &&
          (!q || item.label.toLowerCase().includes(q) || group.groupTitle.toLowerCase().includes(q))
      ),
    })).filter((g) => g.items.length > 0);
  }, [moduleFilter, permissions]);

  const toggleGroup = (groupTitle: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupTitle]: !prev[groupTitle] }));
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim();
    router.push(q ? `/admin/crm/?search=${encodeURIComponent(q)}` : "/admin/crm/");
  };

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
        <Link href="/admin/" className="flex items-center gap-2.5 overflow-hidden">
          <BrandMark size="sm" />
          {!collapsed && (
            <span className="rounded-md border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-1.5 py-0.5 text-[9px] font-bold tracking-widest text-[#FFE5A0] uppercase">
              CRM
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:inline-flex"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Sidebar Filter */}
      {!collapsed && (
        <div className="border-b border-white/10 px-3 py-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              placeholder="Filter CRM modules..."
              aria-label="Filter CRM modules"
              className="w-full rounded-xl border border-white/10 bg-[#050D1A] py-1.5 pr-2.5 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#D4AF37]/60 focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Categorized Navigation Groups */}
      <nav
        aria-label="Admin CRM Navigation"
        className="flex-1 space-y-3 overflow-y-auto px-2.5 py-3"
      >
        {visibleGroups.map((group) => {
          const isGroupCollapsed = Boolean(collapsedGroups[group.groupTitle]) && !collapsed;
          return (
            <div key={group.groupTitle} className="space-y-1">
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.groupTitle)}
                  className="flex w-full items-center justify-between px-2 py-1 text-[10px] font-bold tracking-[0.14em] text-[#D4AF37]/90 uppercase hover:text-[#FFE5A0]"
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
                    const active = normalizedPath === item.matchPath;
                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors ${
                          active
                            ? "border border-[#D4AF37]/45 bg-[#102B50]/85 text-[#FFE5A0] shadow-[inset_2px_0_0_#D4AF37]"
                            : "border border-transparent text-slate-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? "text-[#D4AF37]" : "text-[#38BDF8]"
                            }`}
                          />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </span>
                        {!collapsed && item.badge && (
                          <span className="ml-2 shrink-0 rounded-full bg-[#D4AF37]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#FFE5A0]">
                            {item.badge}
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
      </nav>

      {/* Sidebar Bottom Links */}
      <div className="space-y-1.5 border-t border-white/10 p-3">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5 text-[#38BDF8]" />
          {!collapsed && <span>Public Website</span>}
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-950/40"
        >
          <LogOut className="h-3.5 w-3.5" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  const initials = getInitials(adminProfile?.fullName, user?.email);
  const roleLabel = (user?.roleKeys[0] || "administrator").replace(/_/g, " ");

  return (
    <div className="min-h-screen bg-[#050E1D] text-slate-100">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-white/10 bg-[#071426] transition-all duration-200 lg:block ${
          collapsed ? "w-[74px]" : "w-[272px]"
        }`}
      >
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 flex-col border-r border-white/15 bg-[#071426]">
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
          collapsed ? "lg:pl-[74px]" : "lg:pl-[272px]"
        }`}
      >
        {/* Sticky Enterprise CRM Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-white/10 bg-[#071426]/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open CRM navigation"
              className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-200 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Link href="/admin/" className="text-[#D4AF37] hover:underline">
                  Admin CRM
                </Link>
                <span>/</span>
                <span className="truncate text-slate-200">{title}</span>
              </div>
              {subtitle && (
                <p className="hidden truncate text-[11px] text-slate-400 sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          {/* Global Student Search */}
          <form onSubmit={handleGlobalSearch} className="hidden max-w-sm flex-1 md:block">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search students by name or PS ID..."
                aria-label="Global student search"
                className="w-full rounded-xl border border-white/15 bg-[#050E1D] py-1.5 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
          </form>

          {/* Header Status & Profile Actions */}
          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-950/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 xl:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>TOTP MFA</span>
            </span>

            <Link
              href="/admin/revenue/"
              className="hidden items-center gap-1 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#FFE5A0] hover:bg-[#D4AF37]/20 sm:inline-flex"
            >
              <IndianRupee className="h-3.5 w-3.5" />
              <span>₹10L Target</span>
            </Link>

            <Link
              href="/admin/operations/?tab=tickets"
              aria-label="Support Tickets Queue"
              className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <Bell className="h-4 w-4 text-[#38BDF8]" />
            </Link>

            <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-[#050E1D] px-2.5 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#D4AF37] to-[#9E7B1C] text-[11px] font-bold text-[#071426]">
                {initials}
              </div>
              <div className="hidden leading-tight sm:block">
                <p className="max-w-[130px] truncate text-xs font-semibold text-white">
                  {adminProfile?.fullName || user?.email || "Administrator"}
                </p>
                <p className="text-[10px] text-[#38BDF8] capitalize">{roleLabel}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Enterprise Workspace Canvas */}
        <main className="flex-1 bg-[radial-gradient(ellipse_at_top,_rgba(16,43,80,0.45),_#050E1D_65%)] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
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
