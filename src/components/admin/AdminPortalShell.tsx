"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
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
  Command,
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
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Maximize2,
  Menu,
  MessageSquare,
  Minimize2,
  Moon,
  Package,
  Plus,
  RefreshCcw,
  Route,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Sun,
  Tag,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CommandPalette } from "@/components/admin/ui/CommandPalette";
import { SlideOverDrawer } from "@/components/admin/ui/SlideOverDrawer";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/apiClient";

export interface AdminCounters {
  unverifiedStudents: number;
  pendingDocuments: number;
  openTickets: number;
  pendingConsultations: number;
  activeInterventions: number;
  deadLetterJobs: number;
}

interface AdminNavItem {
  label: string;
  href: string;
  matchPath: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  counterKey?: keyof AdminCounters;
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
      {
        label: "Intervention Centre",
        href: "/admin/analytics/?tab=interventions",
        matchPath: "/admin/analytics/",
        icon: AlertTriangle,
        counterKey: "activeInterventions",
        requiredPermission: "analytics:read",
      },
    ],
  },
  {
    groupTitle: "Student CRM & Admissions",
    items: [
      {
        label: "All Students",
        href: "/admin/students/",
        matchPath: "/admin/students/",
        icon: Users,
        requiredPermission: "students:read",
      },
      {
        label: "Add New Student",
        href: "/admin/students/new/",
        matchPath: "/admin/students/new/",
        icon: UserPlus,
        requiredPermission: "students:write",
      },
      {
        label: "Student Verification",
        href: "/admin/students/verification/",
        matchPath: "/admin/students/verification/",
        icon: ShieldCheck,
        counterKey: "unverifiedStudents",
        requiredPermission: "students:read",
      },
      {
        label: "Bulk Actions",
        href: "/admin/students/bulk-actions/",
        matchPath: "/admin/students/bulk-actions/",
        icon: Layers,
        requiredPermission: "students:write",
      },
      {
        label: "Tags & Segments",
        href: "/admin/students/segments/",
        matchPath: "/admin/students/segments/",
        icon: Tag,
        requiredPermission: "students:read",
      },
      {
        label: "Student CRM",
        href: "/admin/crm/",
        matchPath: "/admin/crm/",
        icon: UserCheck,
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
        counterKey: "pendingConsultations",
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
        counterKey: "pendingDocuments",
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
        label: "Predefined Package Builder",
        href: "/admin/commerce/?tab=predefined_packages",
        matchPath: "/admin/commerce/",
        icon: Package,
        requiredPermission: "pricing:read",
      },
      {
        label: "Student Custom Packages",
        href: "/admin/commerce/?tab=custom_packages",
        matchPath: "/admin/commerce/",
        icon: Layers,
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
        counterKey: "openTickets",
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
        label: "System Health",
        href: "/admin/governance/?tab=health",
        matchPath: "/admin/governance/",
        icon: Server,
        counterKey: "deadLetterJobs",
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
  const [theme, setTheme] = useState<"platinum" | "obsidian">("platinum");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moduleFilter, setModuleFilter] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [counters, setCounters] = useState<AdminCounters | null>(null);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;

  useEffect(() => {
    try {
      const savedCollapse = localStorage.getItem("physiosphere_admin_sidebar_collapsed");
      if (savedCollapse === "true") setCollapsed(true);
      const savedTheme = localStorage.getItem("physiosphere_admin_theme");
      if (savedTheme === "obsidian" || savedTheme === "platinum") {
        setTheme(savedTheme);
      }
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
        // Ignore gracefully when unauthenticated or in unit test mocks
      });
    return () => {
      active = false;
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

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "platinum" ? "obsidian" : "platinum";
      try {
        localStorage.setItem("physiosphere_admin_theme", next);
      } catch {}
      return next;
    });
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore fullscreen rejections
    }
  };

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
    router.push(q ? `/admin/students/?search=${encodeURIComponent(q)}` : "/admin/students/");
  };

  const totalAlerts = counters
    ? counters.unverifiedStudents +
      counters.pendingDocuments +
      counters.openTickets +
      counters.activeInterventions +
      counters.deadLetterJobs
    : 0;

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
          onClick={toggleCollapse}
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
                    const counterValue =
                      item.counterKey && counters ? counters[item.counterKey] : 0;

                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors ${
                          active
                            ? "border border-[#D4AF37]/45 bg-[#163D73]/75 text-[#FFE5A0] shadow-[inset_2px_0_0_#D4AF37]"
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
                        {!collapsed && !item.badge && counterValue > 0 && (
                          <span className="ml-2 shrink-0 rounded-full bg-[#38BDF8]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#7DD3FC]">
                            {counterValue}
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

      {/* Sidebar Bottom Status & Links */}
      <div className="space-y-1.5 border-t border-white/10 p-3">
        {!collapsed && (
          <Link
            href="/admin/governance/?tab=health"
            className="flex items-center justify-between rounded-xl border border-white/10 bg-[#050D1A] px-3 py-1.5 text-[11px] text-slate-300 hover:border-[#38BDF8]/40"
          >
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>API &amp; Health</span>
            </span>
            <span className="text-[10px] text-[#38BDF8]">Inspect</span>
          </Link>
        )}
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
    <div className="min-h-screen bg-[#071426]">
      {/* Desktop Fixed Midnight Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-white/10 bg-[#071426] text-slate-100 transition-all duration-200 lg:block ${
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
          <aside className="relative z-10 flex h-full w-72 flex-col border-r border-white/15 bg-[#071426] text-slate-100">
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
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/10 bg-[#071426]/95 px-4 text-slate-100 backdrop-blur-md sm:px-6">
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

          {/* Global Search + Command Palette Trigger */}
          <div className="hidden max-w-md flex-1 items-center gap-2 md:flex">
            <form onSubmit={handleGlobalSearch} className="relative flex-1">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search students by name or PS ID..."
                aria-label="Global student search"
                className="w-full rounded-xl border border-white/15 bg-[#0B1C35] py-1.5 pr-3 pl-9 text-xs text-white placeholder:text-slate-400 focus:border-[#38BDF8] focus:outline-none"
              />
            </form>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-[#0B1C35] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 hover:border-[#38BDF8] hover:text-white"
            >
              <Command className="h-3 w-3 text-[#D4AF37]" />
              <span>K</span>
            </button>
          </div>

          {/* Header Actions */}
          <div className="relative flex items-center gap-2">
            <span className="hidden items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-950/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 xl:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>TOTP MFA</span>
            </span>

            {/* Quick Create Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setQuickCreateOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label="Quick create menu"
                className="btn-gold inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Create</span>
              </button>
              {quickCreateOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-white/15 bg-[#071426] p-2 text-xs shadow-2xl">
                  <Link
                    href="/admin/students/new/"
                    onClick={() => setQuickCreateOpen(false)}
                    className="block rounded-xl px-3 py-2 text-slate-200 hover:bg-white/10"
                  >
                    + Onboard New Student
                  </Link>
                  <Link
                    href="/admin/leads/"
                    onClick={() => setQuickCreateOpen(false)}
                    className="block rounded-xl px-3 py-2 text-slate-200 hover:bg-white/10"
                  >
                    + Add Enquiry / Lead
                  </Link>
                  <Link
                    href="/admin/exams/?tab=questions"
                    onClick={() => setQuickCreateOpen(false)}
                    className="block rounded-xl px-3 py-2 text-slate-200 hover:bg-white/10"
                  >
                    + Author Question
                  </Link>
                  <Link
                    href="/admin/commerce/?tab=services"
                    onClick={() => setQuickCreateOpen(false)}
                    className="block rounded-xl px-3 py-2 text-slate-200 hover:bg-white/10"
                  >
                    + Create Service / Package
                  </Link>
                  <Link
                    href="/admin/governance/?tab=users"
                    onClick={() => setQuickCreateOpen(false)}
                    className="block rounded-xl px-3 py-2 text-slate-200 hover:bg-white/10"
                  >
                    + Provision Admin Account
                  </Link>
                </div>
              )}
            </div>

            {/* Notification Centre */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setQuickCreateOpen(false);
                }}
                aria-label="Notification centre"
                className="relative rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <Bell className="h-4 w-4 text-[#38BDF8]" />
                {totalAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D4AF37] px-1 text-[9px] font-bold text-[#071426]">
                    {totalAlerts > 99 ? "99+" : totalAlerts}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-white/15 bg-[#071426] p-3 text-xs shadow-2xl space-y-2">
                  <p className="font-semibold text-[#FFE5A0]">Operational Queue Alerts</p>
                  <Link
                    href="/admin/students/verification/"
                    onClick={() => setNotifOpen(false)}
                    className="flex justify-between rounded-xl px-2.5 py-2 hover:bg-white/10"
                  >
                    <span>Pending Email Verifications</span>
                    <strong>{counters?.unverifiedStudents ?? 0}</strong>
                  </Link>
                  <Link
                    href="/admin/compliance/?tab=documents"
                    onClick={() => setNotifOpen(false)}
                    className="flex justify-between rounded-xl px-2.5 py-2 hover:bg-white/10"
                  >
                    <span>Pending Document Reviews</span>
                    <strong>{counters?.pendingDocuments ?? 0}</strong>
                  </Link>
                  <Link
                    href="/admin/operations/?tab=tickets"
                    onClick={() => setNotifOpen(false)}
                    className="flex justify-between rounded-xl px-2.5 py-2 hover:bg-white/10"
                  >
                    <span>Open Support Tickets</span>
                    <strong>{counters?.openTickets ?? 0}</strong>
                  </Link>
                  <Link
                    href="/admin/analytics/?tab=interventions"
                    onClick={() => setNotifOpen(false)}
                    className="flex justify-between rounded-xl px-2.5 py-2 hover:bg-white/10"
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
              className="hidden rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white sm:inline-flex"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label="Toggle full screen"
              className="hidden rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white xl:inline-flex"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle workspace theme"
              title={`Switch to ${theme === "platinum" ? "Obsidian Dark" : "Platinum Light"} workspace`}
              className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              {theme === "platinum" ? (
                <Moon className="h-4 w-4 text-[#D4AF37]" />
              ) : (
                <Sun className="h-4 w-4 text-[#FFE5A0]" />
              )}
            </button>

            <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-[#0B1C35] px-2.5 py-1.5">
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

        {/* Enterprise Workspace Canvas (Platinum Light default or Obsidian Dark) */}
        <main
          className={`flex-1 p-4 sm:p-6 lg:p-8 ${
            theme === "platinum"
              ? "admin-theme-platinum"
              : "admin-theme-obsidian bg-[#050E1D] text-slate-100"
          }`}
        >
          {children}
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />

      <SlideOverDrawer
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="PhysioSphere Super Admin Help Centre"
        subtitle="Operational Safeguards, Keyboard Shortcuts & Governance Rules"
      >
        <div className="space-y-4 text-xs text-slate-700">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <h3 className="font-semibold text-[#071426]">Keyboard Shortcuts</h3>
            <p>
              <strong>Cmd / Ctrl + K</strong> — Open Global Command Palette (search students,
              leads, orders, exams, or jump directly to any module).
            </p>
            <p>
              <strong>Escape</strong> — Close open slide-over drawers and search palette.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <h3 className="font-semibold text-[#071426]">Strict Governance Rules</h3>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                Email verification can only be completed via the student’s single-use inbox link.
              </li>
              <li>
                Internal document approvals never represent official regulatory board clearance.
              </li>
              <li>
                Payment capture updates orders/entitlements automatically via verified Razorpay
                webhooks.
              </li>
              <li>
                Confidential internal notes and audit logs are strictly isolated from student APIs.
              </li>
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
