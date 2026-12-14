"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  CreditCard,
  ExternalLink,
  Globe2,
  GraduationCap,
  HelpCircle,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Package,
  Route,
  Search,
  Settings,
  Sun,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { ThemeSwitcherPill } from "@/components/admin/ui/PortalPrimitives";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { apiClient } from "@/lib/apiClient";
import type {
  DynamicNavItem,
  PersonalisedStudentExperience,
} from "@/types/personalisation";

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

interface LayoutSummarySlice {
  student?: {
    profileCompletionPercent?: number;
    daysToTargetExam?: number | null;
    targetExamDate?: string | null;
  };
  operations?: {
    unreadNotificationsCount?: number;
    openSupportTicketsCount?: number;
  };
}

const PATH_TITLES: { prefix: string; title: string }[] = [
  { prefix: "/student/my-services/", title: "My Services & Deliverables" },
  { prefix: "/student/custom-package/", title: "Build Custom Package" },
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
  { prefix: "/student/payments/", title: "My Purchases & Invoices" },
  { prefix: "/student/notifications/", title: "Notifications" },
  { prefix: "/student/support/", title: "Help & Support" },
  { prefix: "/student/settings/", title: "Settings" },
  { prefix: "/student/", title: "Dashboard" },
];

const ICON_MAP: Record<
  DynamicNavItem["iconKey"],
  React.ComponentType<{ className?: string }>
> = {
  dashboard: LayoutDashboard,
  countries: Globe2,
  consultation: Compass,
  journey: Route,
  my_services: Layers,
  preparation: GraduationCap,
  performance: TrendingUp,
  packages: Package,
  purchases: CreditCard,
  profile: User,
  support: HelpCircle,
  settings: Settings,
};

function buildFallbackNav(
  destinationDecision?: "decided" | "not_decided",
  countryCode?: string | null,
  authorityCode?: string | null,
  primaryGoal?: string | null
): DynamicNavItem[] {
  const isUndecided = destinationDecision === "not_decided";
  const isUk = countryCode === "UK" || authorityCode === "HCPC";
  const isIe = countryCode === "IE" || authorityCode === "CORU";
  const isExamCountry = ["US", "CA", "AU", "AE"].includes(countryCode || "");

  const items: DynamicNavItem[] = [
    { key: "dashboard", label: "Dashboard", href: "/student/", iconKey: "dashboard" },
  ];

  if (isUndecided || primaryGoal === "country_guidance") {
    items.push(
      {
        key: "countries",
        label: "Explore Countries",
        href: "/student/countries/",
        iconKey: "countries",
      },
      {
        key: "consultation",
        label: "Country Guidance",
        href: "/student/consultation/",
        iconKey: "consultation",
        badge: isUndecided ? "Recommended" : undefined,
      }
    );
  }

  if (
    !isUndecided &&
    primaryGoal !== "mock_exams_only" &&
    primaryGoal !== "topic_preparation"
  ) {
    items.push({
      key: "journey",
      label: "My Journey",
      href: "/student/journey/",
      iconKey: "journey",
      children: [
        { key: "documents", label: "My Documents", href: "/student/documents/" },
        ...(isUk
          ? [{ key: "hcpc_sop", label: "HCPC SOP Mapping", href: "/student/hcpc-sop/", badge: "UK" }]
          : []),
        ...(isIe
          ? [{ key: "coru", label: "CORU Assistance", href: "/student/coru/", badge: "IE" }]
          : []),
      ],
    });
  }

  items.push({
    key: "my_services",
    label: "My Services",
    href: "/student/my-services/",
    iconKey: "my_services",
  });

  if (
    isExamCountry ||
    primaryGoal === "mock_exams_only" ||
    primaryGoal === "exam_coaching" ||
    primaryGoal === "topic_preparation"
  ) {
    items.push({
      key: "preparation",
      label: "My Preparation",
      href: "/student/exams/",
      iconKey: "preparation",
      children: [
        { key: "exam_centre", label: "Examination Centre", href: "/student/exams/" },
        { key: "topics", label: "Topic Practice", href: "/student/topics/" },
      ],
    });
  }

  items.push(
    {
      key: "packages",
      label: "Services & Packages",
      href: "/student/packages/",
      iconKey: "packages",
      children: [
        {
          key: "custom_package",
          label: "Build Custom Package",
          href: "/student/custom-package/",
          badge: "Custom",
        },
      ],
    },
    { key: "purchases", label: "My Purchases", href: "/student/payments/", iconKey: "purchases" },
    {
      key: "profile",
      label: "My Profile",
      href: "/student/profile/",
      iconKey: "profile",
      children: [{ key: "id_card", label: "Digital Student ID", href: "/student/id-card/" }],
    },
    { key: "support", label: "Help & Support", href: "/student/support/", iconKey: "support" },
    { key: "settings", label: "Settings", href: "/student/settings/", iconKey: "settings" }
  );

  return items;
}

export function StudentPortalLayout({
  children,
  title,
  subtitle,
  initialPersonalisation,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  initialPersonalisation?: PersonalisedStudentExperience;
}) {
  const pathname = usePathname() || "/student/";
  const router = useRouter();
  const { studentProfile, user, logout } = useAuth();
  const { themePreference, resolvedTheme, cycleTheme } = useTheme();
  const ThemeIcon =
    themePreference === "dark" ? Moon : themePreference === "light" ? Sun : Monitor;

  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    journey: true,
    preparation: true,
    packages: true,
  });
  const [personalisation, setPersonalisation] =
    useState<PersonalisedStudentExperience | null>(initialPersonalisation ?? null);
  const [summarySlice, setSummarySlice] = useState<LayoutSummarySlice | null>(null);

  useEffect(() => {
    if (initialPersonalisation) {
      setPersonalisation(initialPersonalisation);
    }
  }, [initialPersonalisation]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ps_student_sidebar_collapsed");
      if (saved === "true") setCollapsed(true);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const fetchNavAndCounters = useCallback(() => {
    if (!apiClient || typeof apiClient.get !== "function") return;
    if (!initialPersonalisation) {
      apiClient
        .get<{ personalisation: PersonalisedStudentExperience }>("/students/me/navigation")
        .then((res) => {
          if (res?.personalisation) {
            setPersonalisation(res.personalisation);
          }
        })
        .catch(() => {
          // Use compact fallback silently
        });
    }

    apiClient
      .get<{ summary: LayoutSummarySlice }>("/students/me/dashboard-summary")
      .then((res) => {
        if (res?.summary) {
          setSummarySlice(res.summary);
        }
      })
      .catch(() => {
        // Non-blocking enrichment
      });
  }, [initialPersonalisation]);

  useEffect(() => {
    fetchNavAndCounters();
  }, [fetchNavAndCounters, pathname]);

  useEffect(() => {
    const onUpdated = () => {
      if (!apiClient || typeof apiClient.get !== "function") return;
      apiClient
        .get<{ personalisation: PersonalisedStudentExperience }>("/students/me/navigation")
        .then((res) => {
          if (res?.personalisation) setPersonalisation(res.personalisation);
        })
        .catch(() => {});
    };
    window.addEventListener("ps:personalisation-updated", onUpdated);
    return () => window.removeEventListener("ps:personalisation-updated", onUpdated);
  }, []);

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

  const navItems: DynamicNavItem[] = useMemo(() => {
    if (personalisation?.sidebar && personalisation.sidebar.length > 0) {
      return personalisation.sidebar;
    }
    return buildFallbackNav(
      studentProfile?.destinationDecision,
      studentProfile?.targetCountryCode,
      studentProfile?.targetAuthorityCode,
      studentProfile?.primaryGoal
    );
  }, [personalisation, studentProfile]);

  const effectiveDecision =
    personalisation?.destinationDecision || studentProfile?.destinationDecision;
  const effectiveCountry =
    personalisation?.targetCountryCode || studentProfile?.targetCountryCode;
  const effectiveAuthority =
    personalisation?.targetAuthorityCode || studentProfile?.targetAuthorityCode;
  const effectiveExam = personalisation?.targetExamCode || studentProfile?.targetExamCode;

  const isUndecided = effectiveDecision === "not_decided";
  const isCountryPending = isUndecided || !effectiveCountry;
  const isPreActivation = personalisation?.workspaceMode === "pre_activation";
  const countryMeta = effectiveCountry ? COUNTRY_META[effectiveCountry] : null;
  const preCountryNav = [
    { key: "welcome", label: "Welcome", href: "/student/" },
    { key: "countries", label: "Explore Countries", href: "/student/countries/" },
    { key: "consultation", label: "Country Guidance", href: "/student/consultation/" },
    { key: "id_card", label: "My Profile & ID", href: "/student/id-card/" },
    { key: "support", label: "Help", href: "/student/support/" },
  ];

  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const pageTitle =
    title ||
    PATH_TITLES.find((p) => normalizedPath.startsWith(p.prefix))?.title ||
    "Student Portal";

  const unreadCount = summarySlice?.operations?.unreadNotificationsCount ?? 0;
  const activeServicesCount = personalisation?.activeServices?.length ?? 0;
  const completionPercent = summarySlice?.student?.profileCompletionPercent ?? null;
  const daysToExam = summarySlice?.student?.daysToTargetExam ?? null;

  const initials = (studentProfile?.fullName || user?.email || "PS")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleQuickJump = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    const flatLinks = navItems.flatMap((i) => [
      { label: i.label, href: i.href },
      ...(i.children || []).map((c) => ({ label: c.label, href: c.href })),
    ]);
    const match = flatLinks.find((l) => l.label.toLowerCase().includes(q));
    if (match) {
      router.push(match.href);
      setSearchQuery("");
    }
  };

  const renderNav = (onNavigate?: () => void, isCollapsed = false) => (
    <nav aria-label="Student Portal Navigation" className="space-y-1">
      {navItems.map((item) => {
        const Icon = ICON_MAP[item.iconKey] || LayoutDashboard;
        const cleanHref = item.href.split("?")[0];
        const isDirectActive = normalizedPath === cleanHref;
        const hasChildren = Boolean(item.children && item.children.length > 0);
        const childActive = Boolean(
          item.children?.some((c) => normalizedPath === c.href.split("?")[0])
        );
        const isActive = isDirectActive || childActive;
        const isExpanded = openMenus[item.key] ?? isActive;

        return (
          <div key={item.key}>
            <div className="flex items-center gap-1">
              <Link
                href={item.href}
                title={isCollapsed ? item.label : undefined}
                onClick={onNavigate}
                className={`group flex flex-1 items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-all ${
                  isDirectActive
                    ? "border border-[#D4AF37]/70 bg-linear-to-r from-[#C7AA68] to-[#B89A58] font-semibold text-[#0F172A] shadow-sm"
                    : childActive
                    ? "border border-white/20 bg-white/10 text-white"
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
                      isDirectActive
                        ? "text-[#0F172A]"
                        : isActive
                        ? "text-[#FFE5A0]"
                        : "text-[#38BDF8] group-hover:text-[#7DD3FC]"
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </span>

                {!isCollapsed && item.count !== undefined && (
                  <span className="ml-2 rounded-full bg-[#38BDF8]/20 px-2 py-0.5 text-[10px] font-bold text-[#7DD3FC]">
                    {item.count}
                  </span>
                )}
                {!isCollapsed && item.count === undefined && item.badge && (
                  <span className="ml-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-semibold text-[#FFE5A0]">
                    {item.badge}
                  </span>
                )}
              </Link>

              {!isCollapsed && hasChildren && (
                <button
                  type="button"
                  aria-label={`Toggle ${item.label} submenu`}
                  onClick={() =>
                    setOpenMenus((prev) => ({ ...prev, [item.key]: !isExpanded }))
                  }
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
                >
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      isExpanded ? "rotate-0" : "-rotate-90"
                    }`}
                  />
                </button>
              )}
            </div>

            {!isCollapsed && hasChildren && isExpanded && (
              <div className="mt-0.5 ml-4 space-y-0.5 border-l border-white/10 pl-3">
                {item.children!.map((child) => {
                  const childIsActive = normalizedPath === child.href.split("?")[0];
                  return (
                    <Link
                      key={child.key}
                      href={child.href}
                      onClick={onNavigate}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                        childIsActive
                          ? "bg-[#C7AA68] font-semibold text-[#0F172A] shadow-sm"
                          : "text-slate-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span className="truncate">{child.label}</span>
                      {child.badge && (
                        <span className="ml-2 rounded-full border border-[#38BDF8]/35 bg-[#1A3354] px-1.5 py-0.2 text-[9px] font-semibold text-[#7DD3FC]">
                          {child.badge}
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
    <div
      className="ps-portal flex min-h-screen"
      data-theme={resolvedTheme}
      style={{ backgroundColor: "var(--ps-bg)", color: "var(--ps-text-primary)" }}
    >
      {/* Desktop Collapsible Dynamic Sidebar (Hidden until student selects a country; stays visible once decided) */}
      {!isCountryPending && (
        <aside
          className={`ps-dark-surface ps-preserve-white sticky top-0 hidden h-screen shrink-0 flex-col border-r transition-all duration-200 lg:flex ${
            collapsed ? "w-19" : "w-69"
          }`}
          style={{
            backgroundColor: "var(--ps-sidebar-bg)",
            borderColor: "var(--ps-sidebar-border)",
          }}
        >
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

        {/* Personalised Identity Card */}
        {!collapsed ? (
          <div className="border-b border-white/10 px-4 py-3.5">
            <div className="flex items-center gap-3">
              {studentProfile?.avatarDataUrl ? (
                <Image
                  src={studentProfile.avatarDataUrl}
                  alt={studentProfile.fullName}
                  width={40}
                  height={40}
                  unoptimized
                  className="h-10 w-10 rounded-full border border-[#D4AF37]/60 object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#1A3354] text-xs font-bold text-[#FFE5A0]">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {studentProfile?.fullName || user?.email}
                </p>
                <p className="font-mono text-[11px] font-semibold text-[#38BDF8]">
                  {personalisation?.studentId || studentProfile?.studentId || "Scholar"}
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
                  {effectiveAuthority || countryMeta?.label || "Assigned"}
                  {effectiveExam ? ` · ${effectiveExam}` : ""}
                </span>
              )}
              {activeServicesCount > 0 ? (
                <span className="rounded-full border border-emerald-400/35 bg-emerald-950/40 px-2 py-0.5 font-semibold text-emerald-300">
                  {activeServicesCount} Active Service{activeServicesCount > 1 ? "s" : ""}
                </span>
              ) : isPreActivation ? (
                <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-2 py-0.5 font-semibold text-[#FFE5A0]">
                  Free Member
                </span>
              ) : null}
            </div>

            {completionPercent !== null && (
              <div className="mt-2.5">
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>Profile Completion</span>
                  <span className="font-semibold text-[#D4AF37]">{completionPercent}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-[#38BDF8] to-[#D4AF37]"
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

        <div className="flex-1 overflow-y-auto px-3 py-4">
          {renderNav(undefined, collapsed)}
        </div>

        <div
          className="space-y-2 border-t p-3"
          style={{ borderColor: "var(--ps-sidebar-border)" }}
        >
          {!collapsed && (
            <div className="flex justify-center">
              <ThemeSwitcherPill />
            </div>
          )}
          <Link
            href="/"
            title="Public Website"
            className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#C7A75E]" />
            {!collapsed && <span>Public Website</span>}
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            title="Sign Out"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-950/25 px-3 py-2 text-xs font-medium text-rose-200 hover:bg-rose-950/40"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b px-4 sm:px-6 lg:px-8"
          style={{
            backgroundColor: "var(--ps-header-bg)",
            borderColor: "var(--ps-border)",
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            {isCountryPending && (
              <Link href="/student/" className="mr-2 hidden items-center gap-2 lg:flex">
                <BrandMark size="sm" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle student menu"
              className="ps-btn-secondary inline-flex items-center justify-center rounded-xl p-2 lg:hidden"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <div className="min-w-0">
              <div
                className="flex items-center gap-1.5 text-[11px] font-medium"
                style={{ color: "var(--ps-text-secondary)" }}
              >
                <Link
                  href="/student/"
                  className="font-semibold hover:underline"
                  style={{ color: "var(--ps-accent)" }}
                >
                  Student Portal
                </Link>
                <span>/</span>
                <span className="truncate font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                  {pageTitle}
                </span>
              </div>
              {subtitle && !isCountryPending && (
                <p
                  className="hidden truncate text-[11px] sm:block"
                  style={{ color: "var(--ps-text-secondary)" }}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {isCountryPending ? (
            <nav
              aria-label="Pre-country Top Navigation"
              className="hidden flex-1 items-center justify-center gap-1 lg:flex"
            >
              {preCountryNav.map((navItem) => {
                const active = normalizedPath === navItem.href;
                return (
                  <Link
                    key={navItem.key}
                    href={navItem.href}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "ps-btn-primary"
                        : "text-(--ps-text-secondary) hover:bg-(--ps-surface-muted) hover:text-(--ps-text-primary)"
                    }`}
                  >
                    {navItem.label}
                  </Link>
                );
              })}
            </nav>
          ) : (
            <form onSubmit={handleQuickJump} className="relative hidden max-w-xs flex-1 md:block">
              <Search
                className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5"
                style={{ color: "var(--ps-text-muted)" }}
              />
              <input
                type="search"
                name="student-quick-jump"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to workspace..."
                aria-label="Quick portal navigation search"
                className="ps-input w-full rounded-xl py-1.5 pr-3 pl-9 text-xs"
              />
            </form>
          )}

          <div className="flex items-center gap-2">
            {daysToExam !== null && !isUndecided && (
              <Link
                href="/student/study-planner/"
                className="hidden items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold sm:inline-flex"
                style={{
                  backgroundColor: "var(--ps-accent-soft)",
                  borderColor: "var(--ps-badge-gold-border)",
                  color: "var(--ps-badge-gold-text)",
                }}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>
                  {daysToExam}d to {effectiveExam || "Exam"}
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={cycleTheme}
              aria-label="Toggle student portal theme"
              title={`Theme: ${themePreference} (resolved: ${resolvedTheme})`}
              className="ps-btn-secondary inline-flex items-center gap-1 rounded-xl p-2 text-xs font-semibold"
            >
              <ThemeIcon className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
            </button>

            <Link
              href="/student/notifications/"
              aria-label="Notifications"
              className="ps-btn-secondary relative rounded-xl p-2"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              href="/student/support/"
              aria-label="Help Centre"
              className="ps-btn-secondary hidden rounded-xl p-2 sm:inline-flex"
            >
              <HelpCircle className="h-4 w-4" />
            </Link>

            <Link
              href="/student/profile/"
              className="ps-btn-secondary flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#142D4C] text-[10px] font-bold text-[#F4DDA1]">
                {initials}
              </span>
              <span
                className="hidden max-w-27.5 truncate font-semibold sm:inline"
                style={{ color: "var(--ps-text-primary)" }}
              >
                {studentProfile?.fullName?.split(" ")[0] || "Account"}
              </span>
            </Link>

            {isCountryPending && (
              <button
                type="button"
                onClick={() => void logout()}
                className="ps-btn-secondary hidden items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-rose-600 lg:inline-flex"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </header>

        {mobileNavOpen && (
          <div
            className="ps-dark-surface ps-preserve-white border-b p-4 lg:hidden"
            style={{
              backgroundColor: "var(--ps-sidebar-bg)",
              borderColor: "var(--ps-sidebar-border)",
            }}
          >
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <p className="text-xs font-semibold text-white">
                  {studentProfile?.fullName || user?.email}
                </p>
                <p className="font-mono text-[11px] text-[#38BDF8]">
                  {personalisation?.studentId || studentProfile?.studentId}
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
            {isCountryPending ? (
              <nav aria-label="Mobile Pre-country Navigation" className="space-y-1">
                {preCountryNav.map((navItem) => (
                  <Link
                    key={navItem.key}
                    href={navItem.href}
                    onClick={() => setMobileNavOpen(false)}
                    className={`block rounded-xl px-3 py-2 text-xs font-semibold ${
                      normalizedPath === navItem.href
                        ? "bg-[#C7AA68] text-[#0F172A]"
                        : "text-slate-200 hover:bg-white/5"
                    }`}
                  >
                    {navItem.label}
                  </Link>
                ))}
              </nav>
            ) : (
              renderNav(() => setMobileNavOpen(false), false)
            )}
          </div>
        )}

        <main className="mx-auto w-full max-w-360 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
