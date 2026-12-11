"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  CreditCard,
  ExternalLink,
  FileCheck2,
  FileText,
  FolderLock,
  Globe2,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Route,
  Search,
  Settings,
  ShieldCheck,
  TrendingUp,
  User,
  Users,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/apiClient";

export const COUNTRY_META: Record<
  string,
  { flag: string; label: string; defaultExam: string }
> = {
  US: { flag: "🇺🇸", label: "United States", defaultExam: "NPTE" },
  CA: { flag: "🇨🇦", label: "Canada", defaultExam: "CPTE Written" },
  AU: { flag: "🇦🇺", label: "Australia", defaultExam: "APC Written" },
  UK: { flag: "🇬🇧", label: "United Kingdom", defaultExam: "HCPC" },
  IE: { flag: "🇮🇪", label: "Ireland", defaultExam: "CORU" },
  AE: { flag: "🇦🇪", label: "United Arab Emirates", defaultExam: "DHA / DOH / MOHAP" },
};

interface SidebarItem {
  label: string;
  href: string;
  matchPath: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  countBadge?: number;
  show?: boolean;
}

interface SidebarGroup {
  groupTitle: string;
  items: SidebarItem[];
}

interface LayoutSummarySlice {
  student?: {
    profileCompletionPercent?: number;
    daysToTargetExam?: number | null;
    targetExamDate?: string | null;
  };
  commerce?: {
    activeEntitlementsCount?: number;
    remainingMockCredits?: number;
  };
  operations?: {
    unreadNotificationsCount?: number;
    openSupportTicketsCount?: number;
  };
}

const PATH_TITLES: { prefix: string; title: string }[] = [
  { prefix: "/student/profile/", title: "My Profile & Verification" },
  { prefix: "/student/id-card/", title: "Digital Student ID Card" },
  { prefix: "/student/journey/", title: "My Career Journey" },
  { prefix: "/student/countries/", title: "Explore & Compare Countries" },
  { prefix: "/student/consultation/", title: "Country Selection Guidance" },
  { prefix: "/student/documents/", title: "Secure Document Vault" },
  { prefix: "/student/hcpc-sop/", title: "HCPC SOP Mapping" },
  { prefix: "/student/coru/", title: "CORU Recognition & Registration" },
  { prefix: "/student/exams/results/", title: "Examination Results & Review" },
  { prefix: "/student/exams/", title: "Examination Centre" },
  { prefix: "/student/topics/", title: "Topic-wise Preparation" },
  { prefix: "/student/performance/", title: "My Performance & Readiness" },
  { prefix: "/student/study-planner/", title: "Study Planner" },
  { prefix: "/student/coaching/", title: "My Coaching Programme" },
  { prefix: "/student/guidance/", title: "Mentor Guidance" },
  { prefix: "/student/appointments/", title: "Appointments & Consultations" },
  { prefix: "/student/packages/", title: "Services & Packages" },
  { prefix: "/student/payments/", title: "Payments, Orders & Invoices" },
  { prefix: "/student/notifications/", title: "Notifications" },
  { prefix: "/student/support/", title: "Help & Support" },
  { prefix: "/student/settings/", title: "Account Settings & Security" },
  { prefix: "/student/", title: "My Dashboard" },
];

export function StudentPortalLayout({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}) {
  const pathname = usePathname() || "/student/";
  const router = useRouter();
  const { studentProfile, user, logout } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "Overview & Identity": true,
    "Licensing & Pathways": true,
    "Examinations & Prep": true,
    "Mentorship & Commerce": true,
    "Account & Support": true,
  });
  const [summarySlice, setSummarySlice] = useState<LayoutSummarySlice | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ps_student_sidebar_collapsed");
      if (saved === "true") setCollapsed(true);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (!apiClient || typeof apiClient.get !== "function") return;
    apiClient
      .get<{ summary: LayoutSummarySlice }>("/students/me/dashboard-summary")
      .then((res) => {
        if (active && res?.summary) {
          setSummarySlice(res.summary);
        }
      })
      .catch(() => {
        // Non-blocking enrichment
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("ps_student_sidebar_collapsed", String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const isUndecided = studentProfile?.destinationDecision === "not_decided";
  const isUkHcpc =
    studentProfile?.targetCountryCode === "UK" ||
    studentProfile?.targetAuthorityCode === "HCPC";
  const isIeCoru =
    studentProfile?.targetCountryCode === "IE" ||
    studentProfile?.targetAuthorityCode === "CORU";

  const countryMeta = studentProfile?.targetCountryCode
    ? COUNTRY_META[studentProfile.targetCountryCode]
    : null;

  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const pageTitle =
    title ||
    PATH_TITLES.find((p) => normalizedPath.startsWith(p.prefix))?.title ||
    "Student Portal";

  const unreadCount = summarySlice?.operations?.unreadNotificationsCount ?? 0;
  const mockCredits = summarySlice?.commerce?.remainingMockCredits ?? 0;
  const activePackages = summarySlice?.commerce?.activeEntitlementsCount ?? 0;
  const completionPercent = summarySlice?.student?.profileCompletionPercent ?? null;
  const daysToExam = summarySlice?.student?.daysToTargetExam ?? null;

  const navGroups: SidebarGroup[] = useMemo(
    () => [
      {
        groupTitle: "Overview & Identity",
        items: [
          {
            label: "My Dashboard",
            href: "/student/",
            matchPath: "/student/",
            icon: LayoutDashboard,
          },
          {
            label: "My Profile",
            href: "/student/profile/",
            matchPath: "/student/profile/",
            icon: User,
          },
          {
            label: "My Digital Student ID",
            href: "/student/id-card/",
            matchPath: "/student/id-card/",
            icon: ShieldCheck,
          },
        ],
      },
      {
        groupTitle: "Licensing & Pathways",
        items: [
          {
            label: "My Career Journey",
            href: "/student/journey/",
            matchPath: "/student/journey/",
            icon: Route,
          },
          {
            label: "Explore Countries",
            href: "/student/countries/",
            matchPath: "/student/countries/",
            icon: Globe2,
          },
          {
            label: "Country Selection Guidance",
            href: "/student/consultation/",
            matchPath: "/student/consultation/",
            icon: Compass,
            badge: isUndecided ? "Recommended" : undefined,
          },
          {
            label: "My Documents",
            href: "/student/documents/",
            matchPath: "/student/documents/",
            icon: FolderLock,
          },
          {
            label: "HCPC SOP Mapping",
            href: "/student/hcpc-sop/",
            matchPath: "/student/hcpc-sop/",
            icon: FileCheck2,
            show: isUkHcpc || isUndecided,
            badge: isUkHcpc ? "UK" : undefined,
          },
          {
            label: "CORU Assistance",
            href: "/student/coru/",
            matchPath: "/student/coru/",
            icon: FileText,
            show: isIeCoru || isUndecided,
            badge: isIeCoru ? "IE" : undefined,
          },
        ],
      },
      {
        groupTitle: "Examinations & Prep",
        items: [
          {
            label: "Examination Centre",
            href: "/student/exams/",
            matchPath: "/student/exams/",
            icon: GraduationCap,
          },
          {
            label: "My Mock Tests",
            href: "/student/exams/?tab=purchased",
            matchPath: "/student/exams/?tab=purchased",
            icon: Award,
            countBadge: mockCredits > 0 ? mockCredits : undefined,
          },
          {
            label: "Topic-wise Preparation",
            href: "/student/topics/",
            matchPath: "/student/topics/",
            icon: BookOpen,
          },
          {
            label: "My Performance",
            href: "/student/performance/",
            matchPath: "/student/performance/",
            icon: TrendingUp,
          },
          {
            label: "Study Planner",
            href: "/student/study-planner/",
            matchPath: "/student/study-planner/",
            icon: Calendar,
          },
        ],
      },
      {
        groupTitle: "Mentorship & Commerce",
        items: [
          {
            label: "My Coaching Programme",
            href: "/student/coaching/",
            matchPath: "/student/coaching/",
            icon: Users,
          },
          {
            label: "Mentor Guidance",
            href: "/student/guidance/",
            matchPath: "/student/guidance/",
            icon: MessageSquare,
          },
          {
            label: "Appointments",
            href: "/student/appointments/",
            matchPath: "/student/appointments/",
            icon: Clock,
          },
          {
            label: "Services & Packages",
            href: "/student/packages/",
            matchPath: "/student/packages/",
            icon: Package,
          },
          {
            label: "Payments & Invoices",
            href: "/student/payments/",
            matchPath: "/student/payments/",
            icon: CreditCard,
          },
        ],
      },
      {
        groupTitle: "Account & Support",
        items: [
          {
            label: "Notifications",
            href: "/student/notifications/",
            matchPath: "/student/notifications/",
            icon: Bell,
            countBadge: unreadCount > 0 ? unreadCount : undefined,
          },
          {
            label: "Help & Support",
            href: "/student/support/",
            matchPath: "/student/support/",
            icon: HelpCircle,
          },
          {
            label: "Account Settings",
            href: "/student/settings/",
            matchPath: "/student/settings/",
            icon: Settings,
          },
        ],
      },
    ],
    [isUkHcpc, isIeCoru, isUndecided, mockCredits, unreadCount]
  );

  const initials = (studentProfile?.fullName || user?.email || "PS")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleQuickJump = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    const allItems = navGroups.flatMap((g) => g.items).filter((i) => i.show !== false);
    const match = allItems.find((i) => i.label.toLowerCase().includes(q));
    if (match) {
      router.push(match.href);
      setSearchQuery("");
    }
  };

  const renderNavGroups = (onNavigate?: () => void, isCollapsed = false) => (
    <nav aria-label="Student Portal Navigation" className="space-y-4">
      {navGroups.map((group) => {
        const visibleItems = group.items.filter((i) => i.show !== false);
        if (visibleItems.length === 0) return null;
        const isGroupOpen = openGroups[group.groupTitle] ?? true;

        return (
          <div key={group.groupTitle}>
            {!isCollapsed && (
              <button
                type="button"
                onClick={() =>
                  setOpenGroups((prev) => ({
                    ...prev,
                    [group.groupTitle]: !isGroupOpen,
                  }))
                }
                className="mb-1.5 flex w-full items-center justify-between px-2.5 text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase hover:text-[#D4AF37]"
              >
                <span>{group.groupTitle}</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform ${
                    isGroupOpen ? "rotate-0" : "-rotate-90"
                  }`}
                />
              </button>
            )}

            {(isCollapsed || isGroupOpen) && (
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const cleanMatch = item.matchPath.split("?")[0];
                  const isActive =
                    item.href.includes("?")
                      ? false
                      : normalizedPath === cleanMatch;

                  return (
                    <Link
                      key={`${item.label}-${item.href}`}
                      href={item.href}
                      title={isCollapsed ? item.label : undefined}
                      onClick={onNavigate}
                      className={`group flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-all ${
                        isActive
                          ? "border border-[#D4AF37]/60 bg-gradient-to-r from-[#D4AF37]/20 to-[#163D73]/40 text-[#FFE5A0] shadow-sm"
                          : "border border-transparent text-slate-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span
                        className={`flex items-center gap-2.5 truncate ${
                          isCollapsed ? "mx-auto justify-center" : ""
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive
                              ? "text-[#D4AF37]"
                              : "text-[#38BDF8] group-hover:text-[#7DD3FC]"
                          }`}
                        />
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                      </span>

                      {!isCollapsed && item.countBadge !== undefined && (
                        <span className="ml-2 rounded-full bg-[#38BDF8]/20 px-2 py-0.5 text-[10px] font-bold text-[#7DD3FC]">
                          {item.countBadge}
                        </span>
                      )}
                      {!isCollapsed && item.countBadge === undefined && item.badge && (
                        <span className="ml-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-semibold text-[#FFE5A0]">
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
  );

  return (
    <div className="flex min-h-screen bg-[#06101F] text-[#FAFAFC]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-white/10 bg-gradient-to-b from-[#071426] via-[#09182E] to-[#071426] transition-all duration-200 lg:flex ${
          collapsed ? "w-[76px]" : "w-[276px]"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-3.5">
          <Link href="/student/" className="flex items-center gap-2 overflow-hidden">
            {collapsed ? (
              <GraduationCap className="h-6 w-6 text-[#D4AF37]" />
            ) : (
              <div className="flex flex-col items-start gap-0.5">
                <BrandMark size="sm" />
                <span className="inline-block rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/15 px-1.5 py-0.2 text-[9px] font-bold tracking-[0.14em] text-[#FFE5A0] uppercase">
                  Student Portal
                </span>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:border-[#38BDF8]/50 hover:text-white"
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Identity & Destination Card */}
        {!collapsed ? (
          <div className="border-b border-white/10 px-4 py-3.5">
            <div className="flex items-center gap-3">
              {studentProfile?.avatarDataUrl ? (
                <img
                  src={studentProfile.avatarDataUrl}
                  alt={studentProfile.fullName}
                  className="h-10 w-10 rounded-full border border-[#D4AF37]/60 object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#102B50] text-xs font-bold text-[#FFE5A0]">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {studentProfile?.fullName || user?.email}
                </p>
                <p className="font-mono text-[11px] font-semibold text-[#38BDF8]">
                  {studentProfile?.studentId || "Scholar"}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px]">
              {isUndecided ? (
                <span className="rounded-full border border-amber-400/40 bg-amber-950/40 px-2 py-0.5 font-semibold text-amber-200">
                  Destination Undecided
                </span>
              ) : (
                <span className="rounded-full border border-[#38BDF8]/35 bg-[#102B50] px-2 py-0.5 font-semibold text-[#7DD3FC]">
                  {countryMeta?.flag || "🌍"}{" "}
                  {studentProfile?.targetAuthorityCode || countryMeta?.label || "Assigned"}
                  {studentProfile?.targetExamCode ? ` · ${studentProfile.targetExamCode}` : ""}
                </span>
              )}
              {activePackages > 0 && (
                <span className="rounded-full border border-emerald-400/35 bg-emerald-950/40 px-2 py-0.5 font-semibold text-emerald-300">
                  {activePackages} Active Pkg
                </span>
              )}
            </div>

            {completionPercent !== null && (
              <div className="mt-2.5">
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>Profile Completion</span>
                  <span className="font-semibold text-[#D4AF37]">{completionPercent}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#D4AF37]"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex justify-center border-b border-white/10 py-3">
            <div
              title={studentProfile?.fullName || user?.email || "Student"}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#102B50] text-xs font-bold text-[#FFE5A0]"
            >
              {initials}
            </div>
          </div>
        )}

        {/* Scrollable Nav */}
        <div className="flex-1 overflow-y-auto px-3 py-4">
          {renderNavGroups(undefined, collapsed)}
        </div>

        {/* Footer Actions */}
        <div className="space-y-1.5 border-t border-white/10 p-3">
          <Link
            href="/"
            title="Public Website"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
            {!collapsed && <span>Public Website</span>}
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            title="Sign Out"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/20 bg-rose-950/20 px-3 py-2 text-xs font-medium text-rose-200 hover:bg-rose-950/40"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Global Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/10 bg-[#071426]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle student menu"
              className="inline-flex items-center justify-center rounded-xl border border-[#D4AF37]/40 p-2 text-[#FFE5A0] lg:hidden"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Link href="/student/" className="text-[#D4AF37] hover:underline">
                  Student Portal
                </Link>
                <span>/</span>
                <span className="truncate text-slate-200">{pageTitle}</span>
              </div>
              {subtitle && (
                <p className="hidden truncate text-[11px] text-slate-400 sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Quick Jump Search */}
          <form onSubmit={handleQuickJump} className="relative hidden max-w-xs flex-1 md:block">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Jump to portal module (e.g. topics, mock)..."
              aria-label="Quick portal navigation search"
              className="w-full rounded-xl border border-white/15 bg-[#0B1C35] py-1.5 pr-3 pl-9 text-xs text-white placeholder:text-slate-400 focus:border-[#38BDF8] focus:outline-none"
            />
          </form>

          {/* Header Right Pills */}
          <div className="flex items-center gap-2">
            {daysToExam !== null ? (
              <Link
                href="/student/study-planner/"
                className="hidden items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/10 px-3 py-1 text-[11px] font-semibold text-[#FFE5A0] sm:inline-flex"
              >
                <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>
                  {daysToExam}d to {studentProfile?.targetExamCode || "Exam"}
                </span>
              </Link>
            ) : (
              <Link
                href="/student/profile/"
                className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#0B1C35] px-3 py-1 text-[11px] font-medium text-slate-300 hover:border-[#38BDF8]/50 sm:inline-flex"
              >
                <Calendar className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>Set Target Exam Date</span>
              </Link>
            )}

            <Link
              href="/student/notifications/"
              aria-label="Notifications"
              className="relative rounded-xl border border-white/15 bg-[#0B1C35] p-2 text-slate-300 hover:border-[#38BDF8]/50 hover:text-white"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D4AF37] px-1 text-[10px] font-bold text-[#071426]">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              href="/student/support/"
              aria-label="Help Centre"
              className="hidden rounded-xl border border-white/15 bg-[#0B1C35] p-2 text-slate-300 hover:border-[#38BDF8]/50 hover:text-white sm:inline-flex"
            >
              <HelpCircle className="h-4 w-4" />
            </Link>

            <Link
              href="/student/profile/"
              className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#0B1C35] px-2.5 py-1.5 text-xs hover:border-[#D4AF37]/50"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#163D73] text-[10px] font-bold text-[#FFE5A0]">
                {initials}
              </span>
              <span className="hidden max-w-[110px] truncate font-medium text-white sm:inline">
                {studentProfile?.fullName?.split(" ")[0] || "Account"}
              </span>
            </Link>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="border-b border-[#D4AF37]/30 bg-[#071426] p-4 lg:hidden">
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="text-xs font-semibold text-white">
                  {studentProfile?.fullName || user?.email}
                </p>
                <p className="font-mono text-[11px] text-[#38BDF8]">
                  {studentProfile?.studentId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void logout()}
                className="rounded-lg border border-rose-400/30 px-2.5 py-1 text-[11px] text-rose-200"
              >
                Sign Out
              </button>
            </div>
            {renderNavGroups(() => setMobileNavOpen(false), false)}
          </div>
        )}

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
