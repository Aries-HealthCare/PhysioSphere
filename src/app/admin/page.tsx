"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  CreditCard,
  FileCheck2,
  FileSpreadsheet,
  Globe2,
  HelpCircle,
  IndianRupee,
  Mail,
  MessageSquare,
  Package,
  Receipt,
  RefreshCcw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import {
  AdminPortalShell,
  type EmployeeWorkspacePayload,
} from "@/components/admin/AdminPortalShell";
import {
  AreaTrendChart,
  BarDistributionChart,
  ComboRevenueChart,
  DonutDistributionChart,
  GlobalCountryDistribution,
  HorizontalFunnelChart,
  PathwayProgressBars,
} from "@/components/admin/ui/EnterpriseCharts";
import { KpiCard } from "@/components/admin/ui/KpiCard";
import {
  DateRangeSelector,
  EmptyState,
  ModalDialog,
  PortalCard,
  SectionHeader,
  TableSkeleton,
} from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { RoleWorkspaceDashboards } from "@/components/admin/workspaces/RoleWorkspaceDashboards";
import { useAuth } from "@/context/AuthContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface BusinessTargetItem {
  key: string;
  label: string;
  unit: "INR" | "count";
  actual: number;
  target: number;
  achievementPercent: number;
  remaining: number;
  requiredDailyPace: number;
}

interface BusinessTargetsConfig {
  monthlyRevenueTargetInr: number;
  weeklyLeadTarget: number;
  monthlyRegistrationTarget: number;
  monthlyConsultationTarget: number;
  monthlyMockExamSalesTarget: number;
  monthlyPackageSalesTarget: number;
  monthlyOperatingExpensesInr: number;
}

interface OverviewResponse {
  generatedAt: string;
  leads?: {
    totalLeads: number;
    totalEnquiries?: number;
    repeatEnquiries?: number;
    googleSearchLeads?: number;
    registeredLeads?: number;
    duplicateConflictsPending?: number;
    newLeads: number;
    qualifiedLeads: number;
    followUpLeads: number;
    convertedLeads: number;
    leadConversionRatePercent: number;
    leadToRegistrationRatePercent?: number;
    leadsBySource: { source: string; count: number }[];
  };
  students: {
    totalRegistrations: number;
    newRegistrationsLast7Days: number;
    verifiedStudents: number;
    unverifiedStudents: number;
    decidedStudents: number;
    undecidedStudents: number;
    payingStudents: number;
    nonPayingStudents?: number;
    activePathways?: number;
    interventionRequired?: number;
    countryDistribution: { countryCode: string; count: number }[];
  };
  geo?: {
    byResidenceCountry: { country: string; count: number }[];
    byDestinationCountry: { countryCode: string; count: number }[];
    revenueByDestination: {
      countryCode: string;
      inrEquivalentMinorUnits: number;
      orderCount: number;
    }[];
    fxMethodology: {
      reportingCurrency: string;
      usdToInrRate: number;
      currencyFilter?: string;
      note: string;
    };
  };
  examinations: {
    attemptsStarted: number;
    attemptsCompleted: number;
    incompleteAttempts: number;
    expiredAttempts: number;
    averageScorePercent: number;
    averageDurationSeconds: number;
    readinessDistribution: { classification: string; count: number }[];
  };
  operations: {
    pendingDocumentReviews: number;
    correctionRequests?: number;
    pendingProfileVerifications?: number;
    pendingAcademicVerifications?: number;
    openSupportTickets: number;
    activeConsultationRequests: number;
    upcomingConsultationsCount?: number;
    activeInterventions?: number;
    abandonedCheckoutsCount?: number;
    expiringServicesCount?: number;
    blockedMilestonesCount?: number;
    deadLetterJobs?: number;
  };
  financial: {
    monthlyTargetInrMinorUnits: number;
    actualGrossCollectionsInrMinorUnits: number;
    actualGrossCollectionsUsdMinorUnits: number;
    combinedInrEquivalentGrossMinorUnits: number;
    netCollectionsInrMinorUnits: number;
    refundsInrMinorUnits: number;
    gatewayChargesInrMinorUnits?: number;
    operatingExpensesInrMinorUnits?: number;
    estimatedOperatingProfitInrMinorUnits?: number;
    pendingPaymentsCount?: number;
    pendingPaymentsMinorUnits?: number;
    abandonedCheckoutsCount?: number;
    mockExamSalesCount?: number;
    packageSalesCount?: number;
    consultationBookingsCount?: number;
    targetAchievementPercent: number;
    averageOrderValueMinorUnits?: number;
    registrationToPurchaseConversionPercent?: number;
  } | null;
  businessTargets?: BusinessTargetItem[];
  businessTargetsConfig?: BusinessTargetsConfig;
  marketingRegistrationKpis?: {
    todayRegistrations: number;
    weeklyRegistrations: number;
    monthlyRegistrations: number;
    organicRegistrations: number;
    verifiedRegistrations: number;
    registrationUniverseCtaClicks: number;
    registrationUniverseRegistrations: number;
    registrationUniverseConversionRatePercent: number;
    dailyTargets: {
      initial: number;
      growth: number;
      advanced: number;
      activeTarget: number;
    };
  };
  charts?: {
    registrationTrend: { date: string; count: number }[];
    revenueTrend: { month: string; grossInrMinorUnits: number; ordersCount?: number }[];
    conversionFunnel: { stage: string; count: number }[];
    pathwayProgressDistribution: { status: string; count: number }[];
    servicePerformance: { itemCode: string; inrMinorUnits: number }[];
    examSalesByCategory?: { category: string; attempts: number; revenueInrMinorUnits: number }[];
    pendingPaymentAgeing?: { bucket: string; count: number; amountMinorUnits: number }[];
    revenueVsExpenses?: { label: string; revenueInr: number; expensesInr: number }[];
  };
}

interface CrmStudentRow {
  studentUserId: string;
  studentId: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  accountStatus: string;
  destinationDecision: "decided" | "not_decided";
  targetCountryCode: string | null;
  targetAuthorityCode: string | null;
  createdAt: string;
}

function formatInr(minor: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(minor / 100));
}

function formatInrMajor(rupees: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(rupees));
}

function getInitials(name: string): string {
  const parts = (name || "PS").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0] || "PS").slice(0, 2).toUpperCase();
}

const DATE_RANGES = [
  ["today", "Today"],
  ["yesterday", "Yesterday"],
  ["7d", "Last 7 Days"],
  ["30d", "Last 30 Days"],
  ["this_month", "This Month"],
  ["prev_month", "Prev Month"],
  ["this_quarter", "This Quarter"],
  ["this_year", "This Year"],
  ["custom", "Custom Range"],
  ["all", "All Time"],
] as const;

const COUNTRY_NAMES: Record<string, string> = {
  US: "United States",
  CA: "Canada",
  AU: "Australia",
  UK: "United Kingdom",
  IE: "Ireland",
  AE: "UAE",
  UNDECIDED: "Undecided",
};

const DEFAULT_TARGET_FORM: BusinessTargetsConfig = {
  monthlyRevenueTargetInr: 1_000_000,
  weeklyLeadTarget: 50,
  monthlyRegistrationTarget: 100,
  monthlyConsultationTarget: 30,
  monthlyMockExamSalesTarget: 40,
  monthlyPackageSalesTarget: 20,
  monthlyOperatingExpensesInr: 0,
};

export default function AdminDashboardPage() {
  const { user, adminProfile } = useAuth();
  const [range, setRange] = useState<string>("30d");
  const [customFrom, setCustomFrom] = useState<string>("");
  const [customTo, setCustomTo] = useState<string>("");
  const [countryFilter, setCountryFilter] = useState<string>("");
  const [residenceFilter, setResidenceFilter] = useState<string>("");
  const [authorityFilter, setAuthorityFilter] = useState<string>("");
  const [examFilter, setExamFilter] = useState<string>("");
  const [leadSourceFilter, setLeadSourceFilter] = useState<string>("");
  const [currencyFilter, setCurrencyFilter] = useState<"ALL" | "INR" | "USD">("ALL");

  const [geoView, setGeoView] = useState<"destination" | "map" | "residence" | "revenue">(
    "destination"
  );
  const [showSecondaryKpis, setShowSecondaryKpis] = useState(false);

  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [recentStudents, setRecentStudents] = useState<CrmStudentRow[]>([]);
  const [workspace, setWorkspace] = useState<EmployeeWorkspacePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [scanningInterventions, setScanningInterventions] = useState(false);
  const [scanFeedback, setScanFeedback] = useState<string | null>(null);
  const [resendingUserId, setResendingUserId] = useState<string | null>(null);
  const [resendFeedback, setResendFeedback] = useState<string | null>(null);

  const [targetsModalOpen, setTargetsModalOpen] = useState(false);
  const [targetForm, setTargetForm] = useState<BusinessTargetsConfig>(DEFAULT_TARGET_FORM);
  const [savingTargets, setSavingTargets] = useState(false);
  const [targetsFeedback, setTargetsFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const ws = await apiClient.get<EmployeeWorkspacePayload>("/admin/me/workspace");
      if (ws && ws.workspaceType) {
        setWorkspace(ws);
        if (ws.workspaceType !== "super_admin") {
          setLoading(false);
          return;
        }
      }
    } catch {
      // Fallback gracefully in unit tests when workspace mock is not registered
    }

    const params = new URLSearchParams({ range });
    if (range === "custom") {
      if (customFrom) params.set("from", customFrom);
      if (customTo) params.set("to", customTo);
    }
    if (countryFilter) params.set("countryCode", countryFilter);
    if (residenceFilter) params.set("residenceCountry", residenceFilter);
    if (authorityFilter) params.set("authorityCode", authorityFilter);
    if (examFilter) params.set("examCategory", examFilter);
    if (leadSourceFilter) params.set("leadSource", leadSourceFilter);
    if (currencyFilter !== "ALL") params.set("currency", currencyFilter);

    const [ovRes, stRes] = await Promise.allSettled([
      apiClient.get<OverviewResponse>(`/dashboard/overview?${params.toString()}`),
      apiClient.get<{ students: CrmStudentRow[] }>("/dashboard/crm/students?limit=6"),
    ]);

    if (ovRes.status === "fulfilled") {
      setOverview(ovRes.value);
      if (ovRes.value?.businessTargetsConfig) {
        setTargetForm(ovRes.value.businessTargetsConfig);
      }
    }
    if (stRes.status === "fulfilled") setRecentStudents(stRes.value.students || []);
    setLoading(false);
  }, [
    range,
    customFrom,
    customTo,
    countryFilter,
    residenceFilter,
    authorityFilter,
    examFilter,
    leadSourceFilter,
    currencyFilter,
  ]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleResetFilters = () => {
    setRange("30d");
    setCustomFrom("");
    setCustomTo("");
    setCountryFilter("");
    setResidenceFilter("");
    setAuthorityFilter("");
    setExamFilter("");
    setLeadSourceFilter("");
    setCurrencyFilter("ALL");
  };

  const handleSaveTargets = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingTargets(true);
    setTargetsFeedback(null);
    try {
      await apiClient.put("/dashboard/business-targets", targetForm);
      setTargetsModalOpen(false);
      setTargetsFeedback("Business targets saved and persisted.");
      await loadData();
    } catch (err) {
      setTargetsFeedback(
        err instanceof ApiClientError ? err.message : "Failed to save business targets."
      );
    } finally {
      setSavingTargets(false);
    }
  };

  const handleRunInterventionScan = async () => {
    setScanningInterventions(true);
    setScanFeedback(null);
    try {
      const res = await apiClient.post<{ scannedCandidates: number; createdCount: number }>(
        "/admin/interventions/scan",
        {}
      );
      setScanFeedback(
        `Scanned ${res.scannedCandidates} risk signal(s) · created ${res.createdCount} new intervention task(s).`
      );
      await loadData();
    } catch {
      setScanFeedback("Intervention scan requires Analytics or Student Write permissions.");
    } finally {
      setScanningInterventions(false);
    }
  };

  const targetMinor = overview?.financial?.monthlyTargetInrMinorUnits ?? 100_000_000;
  const collectedMinor = overview?.financial?.combinedInrEquivalentGrossMinorUnits ?? 0;
  const achievementPct = overview?.financial?.targetAchievementPercent ?? 0;
  const remainingMinor = Math.max(0, targetMinor - collectedMinor);

  const registrationSpark = useMemo(() => {
    const pts = (overview?.charts?.registrationTrend ?? []).slice(-7).map((r) => r.count);
    return pts.length >= 2 ? pts : undefined;
  }, [overview]);

  const revenueSpark = useMemo(() => {
    const pts = (overview?.charts?.revenueTrend ?? [])
      .slice(-6)
      .map((r) => Math.round(r.grossInrMinorUnits / 100));
    return pts.length >= 2 ? pts : undefined;
  }, [overview]);

  const revenueComboData = useMemo(
    () =>
      (overview?.charts?.revenueTrend ?? []).map((r) => ({
        label: r.month,
        barValue: Math.round(r.grossInrMinorUnits / 100),
        lineValue: r.ordersCount ?? (r.grossInrMinorUnits > 0 ? 1 : 0),
      })),
    [overview]
  );

  const countryDonutItems = useMemo(
    () =>
      (overview?.students?.countryDistribution ?? []).map((c) => ({
        label: COUNTRY_NAMES[c.countryCode] || c.countryCode,
        value: c.count,
        secondaryText: `${c.count}`,
      })),
    [overview]
  );

  const residenceBarItems = useMemo(
    () =>
      (overview?.geo?.byResidenceCountry ?? []).map((r) => ({
        label: r.country,
        value: r.count,
        displayValue: `${r.count} students`,
      })),
    [overview]
  );

  const revenueDestDonutItems = useMemo(
    () =>
      (overview?.geo?.revenueByDestination ?? []).map((r) => ({
        label: COUNTRY_NAMES[r.countryCode] || r.countryCode,
        value: Math.round(r.inrEquivalentMinorUnits / 100),
        secondaryText: `${formatInr(r.inrEquivalentMinorUnits)} (${r.orderCount})`,
      })),
    [overview]
  );

  const registrationAreaData = useMemo(
    () =>
      (overview?.charts?.registrationTrend ?? []).map((pt) => ({
        label: pt.date.slice(5),
        value: pt.count,
      })),
    [overview]
  );

  const examSalesBarItems = useMemo(
    () =>
      (overview?.charts?.examSalesByCategory ?? []).map((c) => ({
        label: c.category,
        value: Math.max(c.attempts, Math.round(c.revenueInrMinorUnits / 100)),
        displayValue: `${c.attempts} att · ${formatInr(c.revenueInrMinorUnits)}`,
      })),
    [overview]
  );

  const totalRegs = overview?.students?.totalRegistrations ?? 0;
  const pathwaySteps = useMemo(
    () => [
      { label: "Registration Completed", count: totalRegs, total: Math.max(1, totalRegs) },
      {
        label: "Email Verified",
        count: overview?.students?.verifiedStudents ?? 0,
        total: Math.max(1, totalRegs),
      },
      {
        label: "Destination Selected",
        count: overview?.students?.decidedStudents ?? 0,
        total: Math.max(1, totalRegs),
      },
      {
        label: "Active Licensing Pathways",
        count: overview?.students?.activePathways ?? 0,
        total: Math.max(1, totalRegs),
      },
      {
        label: "Paid Enrolments",
        count: overview?.students?.payingStudents ?? 0,
        total: Math.max(1, totalRegs),
      },
    ],
    [overview, totalRegs]
  );

  const quickActions = [
    {
      label: "Add Lead",
      href: "/admin/leads/",
      icon: MessageSquare,
      bg: "var(--ps-emerald-soft)",
      color: "var(--ps-emerald)",
    },
    {
      label: "Add Student",
      href: "/admin/students/new/",
      icon: UserPlus,
      bg: "var(--ps-blue-soft)",
      color: "var(--ps-blue)",
    },
    {
      label: "Create Service",
      href: "/admin/commerce/?tab=services",
      icon: Package,
      bg: "var(--ps-accent-soft)",
      color: "var(--ps-accent)",
    },
    {
      label: "Import XML",
      href: "/admin/exams/?tab=imports",
      icon: FileSpreadsheet,
      bg: "var(--ps-indigo-soft)",
      color: "var(--ps-indigo)",
    },
    {
      label: "Create Mock Test",
      href: "/admin/exams/?tab=builder",
      icon: Award,
      bg: "var(--ps-amber-soft)",
      color: "var(--ps-amber)",
    },
    {
      label: "Create Invoice",
      href: "/admin/invoices/",
      icon: Receipt,
      bg: "var(--ps-blue-soft)",
      color: "var(--ps-blue)",
    },
    {
      label: "Consultations",
      href: "/admin/coaching/?tab=consultations",
      icon: Calendar,
      bg: "var(--ps-emerald-soft)",
      color: "var(--ps-emerald)",
    },
    {
      label: "Pending Payments",
      href: "/admin/commerce/?tab=orders",
      icon: CreditCard,
      bg: "var(--ps-rose-soft)",
      color: "var(--ps-rose)",
    },
  ];

  const operationalPriorities = [
    {
      label: "Pending email verifications",
      count: overview?.students?.unverifiedStudents ?? 0,
      href: "/admin/students/verification/",
      tone: "amber" as const,
      icon: ShieldCheck,
    },
    {
      label: "Pending document reviews",
      count: overview?.operations?.pendingDocumentReviews ?? 0,
      href: "/admin/compliance/?tab=documents",
      tone: "blue" as const,
      icon: FileCheck2,
    },
    {
      label: "Upcoming consultations",
      count: overview?.operations?.upcomingConsultationsCount ?? overview?.operations?.activeConsultationRequests ?? 0,
      href: "/admin/coaching/?tab=consultations",
      tone: "emerald" as const,
      icon: Globe2,
    },
    {
      label: "Abandoned checkouts",
      count: overview?.operations?.abandonedCheckoutsCount ?? 0,
      href: "/admin/commerce/?tab=orders",
      tone: "amber" as const,
      icon: CreditCard,
    },
    {
      label: "Expiring services (<=7d)",
      count: overview?.operations?.expiringServicesCount ?? 0,
      href: "/admin/commerce/?tab=entitlements",
      tone: "rose" as const,
      icon: Clock,
    },
    {
      label: "Blocked milestones",
      count: overview?.operations?.blockedMilestonesCount ?? 0,
      href: "/admin/pathways/",
      tone: "rose" as const,
      icon: AlertTriangle,
    },
    {
      label: "Open support tickets",
      count: overview?.operations?.openSupportTickets ?? 0,
      href: "/admin/support/",
      tone: "rose" as const,
      icon: HelpCircle,
    },
  ];

  const greetingName = adminProfile?.fullName || user?.email || "Administrator";
  const hasActiveFilters = Boolean(
    countryFilter ||
      residenceFilter ||
      authorityFilter ||
      examFilter ||
      leadSourceFilter ||
      currencyFilter !== "ALL" ||
      range !== "30d"
  );

  if (workspace && workspace.workspaceType !== "super_admin") {
    return (
      <AdminPortalShell
        title={`${workspace.workspaceBadge} Dashboard`}
        subtitle={workspace.workspaceSubtitle}
      >
        <RoleWorkspaceDashboards workspace={workspace} userEmail={user?.email} />
      </AdminPortalShell>
    );
  }

  return (
    <AdminPortalShell
      title="Dashboard"
      subtitle="Executive overview of platform performance, students, revenue and global operations"
    >
      <div className="space-y-6">
        {/* Executive Welcome & Multi-Dimensional Filter Bar */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1
                className="text-xl sm:text-2xl font-bold tracking-tight"
                style={{ color: "var(--ps-text-primary)" }}
              >
                Super Admin Dashboard
              </h1>
              <p className="mt-0.5 text-xs" style={{ color: "var(--ps-text-secondary)" }}>
                Welcome back,{" "}
                <strong style={{ color: "var(--ps-text-primary)" }}>{greetingName}</strong> — live
                international physiotherapy platform telemetry.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <DateRangeSelector value={range} onChange={setRange} options={DATE_RANGES} />
              {range === "custom" && (
                <>
                  <input
                    type="date"
                    aria-label="Custom start date"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                    className="ps-input rounded-xl px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="date"
                    aria-label="Custom end date"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                    className="ps-input rounded-xl px-2.5 py-1.5 text-xs"
                  />
                </>
              )}

              <button
                type="button"
                onClick={() => void loadData()}
                aria-label="Refresh dashboard data"
                className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
              >
                <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Multi-Dimensional Filter Strip */}
          <div
            className="flex flex-wrap items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs"
            style={{
              backgroundColor: "var(--ps-surface)",
              borderColor: "var(--ps-border)",
            }}
          >
            <span
              className="inline-flex items-center gap-1 font-semibold"
              style={{ color: "var(--ps-text-secondary)" }}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Dimensions:</span>
            </span>

            <select
              name="dashboard-country-filter"
              aria-label="Filter by destination country"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="ps-input rounded-xl px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="">All Destinations</option>
              <option value="US">Dest: USA (NPTE)</option>
              <option value="CA">Dest: Canada (CPTE)</option>
              <option value="AU">Dest: Australia (APC)</option>
              <option value="UK">Dest: UK (HCPC)</option>
              <option value="IE">Dest: Ireland (CORU)</option>
              <option value="AE">Dest: UAE (DHA/DOH/MOHAP)</option>
              <option value="UNDECIDED">Destination Undecided</option>
            </select>

            <select
              name="dashboard-residence-filter"
              aria-label="Filter by student residence country"
              value={residenceFilter}
              onChange={(e) => setResidenceFilter(e.target.value)}
              className="ps-input rounded-xl px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="">All Residence Countries</option>
              <option value="India">Residence: India</option>
              <option value="UAE">Residence: UAE</option>
              <option value="United Kingdom">Residence: UK</option>
              <option value="Canada">Residence: Canada</option>
              <option value="Australia">Residence: Australia</option>
            </select>

            <select
              name="dashboard-authority-filter"
              aria-label="Filter by licensing authority"
              value={authorityFilter}
              onChange={(e) => setAuthorityFilter(e.target.value)}
              className="ps-input rounded-xl px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="">All Authorities</option>
              <option value="CAPR">CAPR (Canada)</option>
              <option value="HCPC">HCPC (UK)</option>
              <option value="CORU">CORU (Ireland)</option>
              <option value="NPTE">FSBPT / NPTE (USA)</option>
              <option value="APC">APC (Australia)</option>
              <option value="DHA">DHA (Dubai)</option>
              <option value="DOH">DOH (Abu Dhabi)</option>
              <option value="MOHAP">MOHAP (UAE)</option>
            </select>

            <select
              name="dashboard-exam-filter"
              aria-label="Filter by examination"
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              className="ps-input rounded-xl px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="">All Examinations</option>
              <option value="NPTE">NPTE</option>
              <option value="CPTE_WRITTEN">CPTE Written</option>
              <option value="APC_WRITTEN">APC Written</option>
              <option value="DHA">DHA</option>
              <option value="DOH">DOH</option>
              <option value="MOHAP">MOHAP</option>
            </select>

            <select
              name="dashboard-lead-source-filter"
              aria-label="Filter by lead source"
              value={leadSourceFilter}
              onChange={(e) => setLeadSourceFilter(e.target.value)}
              className="ps-input rounded-xl px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="">All Lead Sources</option>
              <option value="direct_website">Direct Website</option>
              <option value="organic_search">Organic Search</option>
              <option value="paid_ads">Paid Ads</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="referral">Referral</option>
              <option value="social_media">Social Media</option>
            </select>

            <select
              name="dashboard-currency-filter"
              aria-label="Filter by payment currency"
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value as "ALL" | "INR" | "USD")}
              className="ps-input rounded-xl px-2.5 py-1.5 text-xs font-medium"
            >
              <option value="ALL">Currency: All (INR Eq.)</option>
              <option value="INR">Currency: INR Only</option>
              <option value="USD">Currency: USD Only</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold hover:opacity-80"
                style={{ color: "var(--ps-blue)" }}
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Hero Executive KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Total Students"
            value={(overview?.students?.totalRegistrations ?? 0).toLocaleString("en-IN")}
            delta={`${overview?.students?.newRegistrationsLast7Days ?? 0} in window`}
            deltaDirection="up"
            subtitle={`${overview?.students?.verifiedStudents ?? 0} email verified`}
            icon={<Users className="h-4 w-4" />}
            tone="blue"
            sparkline={registrationSpark}
            href="/admin/students/"
          />
          <KpiCard
            label="Active Enrolments"
            value={(overview?.students?.activePathways ?? 0).toLocaleString("en-IN")}
            delta={`${overview?.students?.decidedStudents ?? 0} decided`}
            deltaDirection="up"
            subtitle={`${overview?.students?.undecidedStudents ?? 0} undecided scholars`}
            icon={<TrendingUp className="h-4 w-4" />}
            tone="emerald"
            sparkline={registrationSpark}
            href="/admin/pathways/"
          />
          <KpiCard
            label="Total Revenue (INR Eq.)"
            value={overview?.financial ? formatInr(collectedMinor) : "Restricted"}
            delta={
              overview?.financial
                ? `${achievementPct}% of target`
                : "Finance role required"
            }
            deltaDirection={achievementPct > 0 ? "up" : "neutral"}
            subtitle={
              overview?.financial
                ? `${overview.students?.payingStudents ?? 0} paying · Net ${formatInr(overview.financial.netCollectionsInrMinorUnits)}`
                : "Permission restricted"
            }
            icon={<IndianRupee className="h-4 w-4" />}
            tone="gold"
            sparkline={revenueSpark}
            href="/admin/revenue/"
          />
          <KpiCard
            label="Mock Tests & Attempts"
            value={(overview?.examinations?.attemptsCompleted ?? 0).toLocaleString("en-IN")}
            delta={`Avg ${overview?.examinations?.averageScorePercent ?? 0}%`}
            deltaDirection={(overview?.examinations?.averageScorePercent ?? 0) >= 60 ? "up" : "neutral"}
            subtitle={`${overview?.examinations?.attemptsStarted ?? 0} started · ${overview?.examinations?.expiredAttempts ?? 0} timed out`}
            icon={<BookOpen className="h-4 w-4" />}
            tone="indigo"
            href="/admin/analytics/?tab=attempts"
          />
        </section>

        {/* Expandable Secondary Analytics KPIs (Leads, Profit, Receivables & Sales Mix) */}
        <section
          className="rounded-2xl border px-4 py-3"
          style={{
            backgroundColor: "var(--ps-surface)",
            borderColor: "var(--ps-border)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span style={{ color: "var(--ps-text-secondary)" }}>
                Unique Leads / Enquiries:{" "}
                <strong style={{ color: "var(--ps-text-primary)" }}>
                  {overview?.leads?.totalLeads ?? 0} /{" "}
                  {overview?.leads?.totalEnquiries ?? overview?.leads?.totalLeads ?? 0}
                </strong>{" "}
                ({overview?.leads?.registeredLeads ?? 0} reg. ·{" "}
                {overview?.leads?.leadConversionRatePercent ?? 0}% paid conv.
                {(overview?.leads?.duplicateConflictsPending ?? 0) > 0
                  ? ` · ${overview?.leads?.duplicateConflictsPending} conflicts`
                  : ""}
                )
              </span>
              {overview?.financial && (
                <>
                  <span style={{ color: "var(--ps-text-secondary)" }}>
                    Pending Payments:{" "}
                    <strong style={{ color: "var(--ps-text-primary)" }}>
                      {overview.financial.pendingPaymentsCount ?? 0} (
                      {formatInr(overview.financial.pendingPaymentsMinorUnits ?? 0)})
                    </strong>
                  </span>
                  <span style={{ color: "var(--ps-text-secondary)" }}>
                    Est. Operating Profit:{" "}
                    <strong style={{ color: "var(--ps-emerald)" }}>
                      {formatInr(overview.financial.estimatedOperatingProfitInrMinorUnits ?? 0)}
                    </strong>
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowSecondaryKpis((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
              style={{ color: "var(--ps-blue)" }}
            >
              <span>
                {showSecondaryKpis ? "Hide Secondary KPIs" : "Expand Secondary KPIs"}
              </span>
              {showSecondaryKpis ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {showSecondaryKpis && (
            <div
              className="mt-3 grid grid-cols-2 gap-3 border-t pt-3 sm:grid-cols-4 lg:grid-cols-6 text-xs"
              style={{ borderColor: "var(--ps-border)" }}
            >
              <div>
                <p style={{ color: "var(--ps-text-secondary)" }}>New / Follow-up Leads</p>
                <p className="mt-0.5 font-bold" style={{ color: "var(--ps-text-primary)" }}>
                  {overview?.leads?.newLeads ?? 0} / {overview?.leads?.followUpLeads ?? 0}
                </p>
              </div>
              <div>
                <p style={{ color: "var(--ps-text-secondary)" }}>Converted Leads</p>
                <p className="mt-0.5 font-bold" style={{ color: "var(--ps-emerald)" }}>
                  {overview?.leads?.convertedLeads ?? 0} ({overview?.leads?.leadConversionRatePercent ?? 0}%)
                </p>
              </div>
              <div>
                <p style={{ color: "var(--ps-text-secondary)" }}>Mock Exam Sales</p>
                <p className="mt-0.5 font-bold" style={{ color: "var(--ps-text-primary)" }}>
                  {overview?.financial?.mockExamSalesCount ?? 0}
                </p>
              </div>
              <div>
                <p style={{ color: "var(--ps-text-secondary)" }}>Package Sales</p>
                <p className="mt-0.5 font-bold" style={{ color: "var(--ps-text-primary)" }}>
                  {overview?.financial?.packageSalesCount ?? 0}
                </p>
              </div>
              <div>
                <p style={{ color: "var(--ps-text-secondary)" }}>Refunds Deducted</p>
                <p className="mt-0.5 font-bold" style={{ color: "var(--ps-rose)" }}>
                  {overview?.financial ? formatInr(overview.financial.refundsInrMinorUnits) : "—"}
                </p>
              </div>
              <div>
                <p style={{ color: "var(--ps-text-secondary)" }}>Consultation Bookings</p>
                <p className="mt-0.5 font-bold" style={{ color: "var(--ps-text-primary)" }}>
                  {overview?.financial?.consultationBookingsCount ??
                    overview?.operations?.upcomingConsultationsCount ??
                    0}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Main 12-Column Executive Analytics + Right Operational Rail */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left 9 Columns: Analytics, Targets & Enrolments */}
          <div className="space-y-6 xl:col-span-9">
            {/* Business Targets Command Card */}
            {overview?.financial && (
              <PortalCard className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold"
                      style={{ backgroundColor: "var(--ps-accent-soft)", color: "var(--ps-accent)" }}
                    >
                      ₹
                    </span>
                    <div>
                      <p className="text-xs font-bold" style={{ color: "var(--ps-text-primary)" }}>
                        Monthly Business Revenue Target ({formatInr(targetMinor)})
                      </p>
                      <p className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                        Collected {formatInr(collectedMinor)} · Remaining {formatInr(remainingMinor)} ·
                        Reg-to-Purchase {overview.financial.registrationToPurchaseConversionPercent ?? 0}%
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-bold tabular-nums" style={{ color: "var(--ps-accent)" }}>
                      {achievementPct}% Achieved
                    </span>
                    <button
                      type="button"
                      onClick={() => setTargetsModalOpen(true)}
                      className="font-semibold hover:underline"
                      style={{ color: "var(--ps-blue)" }}
                    >
                      Edit Targets
                    </button>
                  </div>
                </div>
                <div
                  className="h-2.5 overflow-hidden rounded-full"
                  style={{ backgroundColor: "var(--ps-surface-muted)" }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.max(collectedMinor > 0 ? 3 : 0, achievementPct))}%`,
                      background: "linear-gradient(90deg, #2563EB 0%, #B89A58 100%)",
                    }}
                  />
                </div>

                {overview.businessTargets && overview.businessTargets.length > 1 && (
                  <div
                    className="grid grid-cols-1 gap-3 border-t pt-3 sm:grid-cols-2 lg:grid-cols-5"
                    style={{ borderColor: "var(--ps-border)" }}
                  >
                    {overview.businessTargets.slice(1).map((t) => (
                      <div
                        key={t.key}
                        className="rounded-xl border p-2.5 text-xs"
                        style={{
                          backgroundColor: "var(--ps-surface-muted)",
                          borderColor: "var(--ps-border)",
                        }}
                      >
                        <p className="truncate font-semibold" style={{ color: "var(--ps-text-secondary)" }}>
                          {t.label}
                        </p>
                        <p className="mt-1 font-bold tabular-nums" style={{ color: "var(--ps-text-primary)" }}>
                          {t.actual} / {t.target}
                        </p>
                        <p className="mt-0.5 text-[10px]" style={{ color: "var(--ps-text-muted)" }}>
                          {t.achievementPercent}% · Need {t.requiredDailyPace}/day
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {targetsFeedback && (
                  <p className="text-[11px] font-semibold" style={{ color: "var(--ps-emerald)" }}>
                    {targetsFeedback}
                  </p>
                )}

                {overview.marketingRegistrationKpis && (
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-xs"
                    style={{ borderColor: "var(--ps-border)" }}
                  >
                    <div className="flex flex-wrap items-center gap-4">
                      <span>
                        <strong style={{ color: "var(--ps-text-primary)" }}>Today&apos;s Free Regs:</strong>{" "}
                        <span className="font-bold tabular-nums" style={{ color: "var(--ps-blue)" }}>
                          {overview.marketingRegistrationKpis.todayRegistrations} /{" "}
                          {overview.marketingRegistrationKpis.dailyTargets.activeTarget}
                        </span>{" "}
                        <span style={{ color: "var(--ps-text-muted)" }}>
                          (Tiers: {overview.marketingRegistrationKpis.dailyTargets.initial}/
                          {overview.marketingRegistrationKpis.dailyTargets.growth}/
                          {overview.marketingRegistrationKpis.dailyTargets.advanced})
                        </span>
                      </span>
                      <span>
                        <strong style={{ color: "var(--ps-text-primary)" }}>Universe Funnel:</strong>{" "}
                        {overview.marketingRegistrationKpis.registrationUniverseCtaClicks} clicks →{" "}
                        {overview.marketingRegistrationKpis.registrationUniverseRegistrations} regs (
                        {overview.marketingRegistrationKpis.registrationUniverseConversionRatePercent}%)
                      </span>
                    </div>
                    <Link
                      href="/admin/analytics/"
                      className="font-semibold hover:underline"
                      style={{ color: "var(--ps-accent)" }}
                    >
                      Configure Growth Targets →
                    </Link>
                  </div>
                )}
              </PortalCard>
            )}

            {/* Row A: Revenue Trend (Combo Bar+Line) + Worldwide Country Intelligence */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <PortalCard className="space-y-4">
                <SectionHeader
                  title="Revenue Trend"
                  subtitle="6-month gross collections & order activity"
                  action={
                    <Link
                      href="/admin/revenue/"
                      className="text-xs font-semibold hover:underline"
                      style={{ color: "var(--ps-blue)" }}
                    >
                      Details →
                    </Link>
                  }
                />
                <ComboRevenueChart
                  data={revenueComboData}
                  barLabel="Revenue (INR)"
                  lineLabel="Order Activity"
                  emptyText="No captured payment transactions recorded in the last 6 months."
                />
              </PortalCard>

              <PortalCard className="space-y-4">
                <SectionHeader
                  title="Worldwide Country Intelligence"
                  subtitle="Separate tracking of career destination vs student residence"
                  action={
                    <div
                      className="inline-flex rounded-lg border p-0.5 text-[10px]"
                      style={{
                        backgroundColor: "var(--ps-surface-muted)",
                        borderColor: "var(--ps-border)",
                      }}
                    >
                      {(
                        [
                          ["destination", "Destination"],
                          ["residence", "Residence"],
                          ["revenue", "Rev (Dest)"],
                          ["map", "Map"],
                        ] as const
                      ).map(([tabKey, tabLabel]) => (
                        <button
                          key={tabKey}
                          type="button"
                          onClick={() => setGeoView(tabKey)}
                          className="rounded-md px-2 py-1 font-semibold"
                          style={
                            geoView === tabKey
                              ? {
                                  backgroundColor: "var(--ps-surface)",
                                  color: "var(--ps-text-primary)",
                                }
                              : { color: "var(--ps-text-secondary)" }
                          }
                        >
                          {tabLabel}
                        </button>
                      ))}
                    </div>
                  }
                />
                {geoView === "destination" && (
                  <DonutDistributionChart
                    items={countryDonutItems}
                    centerValue={totalRegs}
                    centerLabel="Students"
                    emptyText="No students registered in selected filter."
                  />
                )}
                {geoView === "residence" && (
                  <BarDistributionChart
                    items={residenceBarItems}
                    barColor="#0EA5E9"
                    emptyText="No residence country records in selected filter."
                  />
                )}
                {geoView === "revenue" && (
                  <DonutDistributionChart
                    items={revenueDestDonutItems}
                    centerValue={overview?.financial ? formatInr(collectedMinor) : "—"}
                    centerLabel="INR Eq."
                    valueFormatter={(v) => formatInrMajor(v)}
                    emptyText="No paid destination revenue in selected filter."
                  />
                )}
                {geoView === "map" && (
                  <GlobalCountryDistribution items={overview?.students?.countryDistribution ?? []} />
                )}
                {overview?.geo?.fxMethodology && (
                  <p className="text-[10px]" style={{ color: "var(--ps-text-muted)" }}>
                    {overview.geo.fxMethodology.note}
                  </p>
                )}
              </PortalCard>
            </div>

            {/* Row B: Registration Trend (Area Chart) + Exam Sales & Category Performance */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <PortalCard className="space-y-4">
                <SectionHeader
                  title="Student Registration Trend"
                  subtitle="Daily free registrations inside selected date window"
                  action={
                    <Link
                      href="/admin/students/"
                      className="text-xs font-semibold hover:underline"
                      style={{ color: "var(--ps-blue)" }}
                    >
                      All Students →
                    </Link>
                  }
                />
                <AreaTrendChart
                  data={registrationAreaData}
                  color="#2563EB"
                  fillColor="rgba(37, 99, 235, 0.16)"
                  valueFormatter={(v) => `${v} reg`}
                  emptyText="No student registrations recorded inside this date window."
                />
              </PortalCard>

              <PortalCard className="space-y-4">
                <SectionHeader
                  title="Examination Sales & Attempts by Category"
                  subtitle="Jurisdiction breakdown across NPTE, CPTE, APC, DHA, DOH, MOHAP"
                  action={
                    <Link
                      href="/admin/exams/"
                      className="text-xs font-semibold hover:underline"
                      style={{ color: "var(--ps-blue)" }}
                    >
                      Mock Tests →
                    </Link>
                  }
                />
                <BarDistributionChart
                  items={examSalesBarItems}
                  barColor="#6366F1"
                  emptyText="No mock examination orders or attempts in selected filter."
                />
              </PortalCard>
            </div>

            {/* Row C: Student Pathway Progress + Examination Telemetry & Ageing */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <PortalCard className="space-y-4">
                <SectionHeader
                  title="Student Pathway Progress"
                  subtitle="Journey completion across verified milestones"
                  action={
                    <Link
                      href="/admin/pathways/"
                      className="text-xs font-semibold hover:underline"
                      style={{ color: "var(--ps-blue)" }}
                    >
                      View Pathways →
                    </Link>
                  }
                />
                <PathwayProgressBars steps={pathwaySteps} />
              </PortalCard>

              <PortalCard className="space-y-4">
                <SectionHeader
                  title="Examination Performance & Receivables"
                  subtitle="Authentic exam telemetry & pending checkout ageing"
                  action={
                    <Link
                      href="/admin/analytics/?tab=results"
                      className="text-xs font-semibold hover:underline"
                      style={{ color: "var(--ps-blue)" }}
                    >
                      View Reports →
                    </Link>
                  }
                />

                <div className="grid grid-cols-3 gap-3">
                  <div
                    className="rounded-xl border p-3.5 text-center"
                    style={{
                      backgroundColor: "var(--ps-surface-muted)",
                      borderColor: "var(--ps-border)",
                    }}
                  >
                    <Award className="mx-auto h-4 w-4" style={{ color: "var(--ps-accent)" }} />
                    <p className="mt-2 text-lg font-bold tabular-nums">
                      {overview?.examinations?.averageScorePercent ?? 0}%
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                      Avg. Score
                    </p>
                  </div>
                  <div
                    className="rounded-xl border p-3.5 text-center"
                    style={{
                      backgroundColor: "var(--ps-surface-muted)",
                      borderColor: "var(--ps-border)",
                    }}
                  >
                    <ClipboardCheck className="mx-auto h-4 w-4" style={{ color: "var(--ps-blue)" }} />
                    <p className="mt-2 text-lg font-bold tabular-nums">
                      {overview?.examinations?.attemptsStarted ?? 0}
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                      Attempts
                    </p>
                  </div>
                  <div
                    className="rounded-xl border p-3.5 text-center"
                    style={{
                      backgroundColor: "var(--ps-surface-muted)",
                      borderColor: "var(--ps-border)",
                    }}
                  >
                    <CheckCircle2 className="mx-auto h-4 w-4" style={{ color: "var(--ps-emerald)" }} />
                    <p className="mt-2 text-lg font-bold tabular-nums">
                      {overview?.examinations?.attemptsCompleted ?? 0}
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                      Completed
                    </p>
                  </div>
                </div>

                {overview?.charts?.pendingPaymentAgeing &&
                  overview.charts.pendingPaymentAgeing.length > 0 && (
                    <div
                      className="rounded-xl border p-3 text-xs space-y-2"
                      style={{ borderColor: "var(--ps-border)" }}
                    >
                      <p className="font-semibold" style={{ color: "var(--ps-text-primary)" }}>
                        Pending Payment Ageing
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {overview.charts.pendingPaymentAgeing.map((b) => (
                          <div
                            key={b.bucket}
                            className="rounded-lg px-2.5 py-1.5"
                            style={{ backgroundColor: "var(--ps-surface-muted)" }}
                          >
                            <p className="text-[10px]" style={{ color: "var(--ps-text-secondary)" }}>
                              {b.bucket}
                            </p>
                            <p className="font-bold tabular-nums">
                              {b.count} · {formatInr(b.amountMinorUnits)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </PortalCard>
            </div>

            {/* Row D: Recent Student Enrolments */}
            <PortalCard className="space-y-4">
              <SectionHeader
                title="Recent Student Enrolments"
                subtitle="Latest registrations and destination assignments"
                action={
                  <Link
                    href="/admin/students/"
                    className="text-xs font-semibold hover:underline"
                    style={{ color: "var(--ps-blue)" }}
                  >
                    View All Students →
                  </Link>
                }
              />

              {resendFeedback && (
                <p
                  className="rounded-xl border px-3 py-2 text-xs font-medium"
                  style={{
                    borderColor: "var(--ps-blue)",
                    backgroundColor: "var(--ps-surface-muted)",
                    color: "var(--ps-text)",
                  }}
                >
                  {resendFeedback}
                </p>
              )}

              {loading && recentStudents.length === 0 ? (
                <TableSkeleton rows={5} />
              ) : recentStudents.length === 0 ? (
                <EmptyState
                  title="No students registered yet"
                  description="Newly registered students appear here automatically."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-150 text-left text-xs">
                    <thead>
                      <tr
                        className="border-b text-[11px] uppercase"
                        style={{
                          borderColor: "var(--ps-border)",
                          color: "var(--ps-text-secondary)",
                        }}
                      >
                        <th className="py-2.5 pr-3">Student ID</th>
                        <th className="py-2.5 pr-3">Candidate</th>
                        <th className="py-2.5 pr-3">Destination</th>
                        <th className="py-2.5 pr-3">Verification</th>
                        <th className="py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentStudents.map((s) => (
                        <tr
                          key={s.studentUserId}
                          className="border-b last:border-b-0"
                          style={{ borderColor: "var(--ps-border)" }}
                        >
                          <td
                            className="py-3 pr-3 font-mono font-semibold whitespace-nowrap"
                            style={{ color: "var(--ps-blue)" }}
                          >
                            {s.studentId}
                          </td>
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-2.5">
                              <div
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                                style={{
                                  backgroundColor: "var(--ps-accent-soft)",
                                  color: "var(--ps-accent)",
                                }}
                              >
                                {getInitials(s.fullName)}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-semibold">{s.fullName}</p>
                                <p
                                  className="truncate text-[11px]"
                                  style={{ color: "var(--ps-text-secondary)" }}
                                >
                                  {s.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td
                            className="py-3 pr-3 whitespace-nowrap"
                            style={{ color: "var(--ps-text-secondary)" }}
                          >
                            {s.targetCountryCode
                              ? `${COUNTRY_NAMES[s.targetCountryCode] || s.targetCountryCode}${
                                  s.targetAuthorityCode ? ` · ${s.targetAuthorityCode}` : ""
                                }`
                              : "Undecided"}
                          </td>
                          <td className="py-3 pr-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <StatusBadge status={s.emailVerified ? "verified" : "pending"} />
                              {!s.emailVerified && (
                                <button
                                  type="button"
                                  disabled={resendingUserId === s.studentUserId}
                                  onClick={async () => {
                                    setResendingUserId(s.studentUserId);
                                    setResendFeedback(null);
                                    try {
                                      const res = await apiClient.post<{ message: string }>(
                                        `/admin/students/${s.studentUserId}/resend-verification`,
                                        {}
                                      );
                                      setResendFeedback(
                                        res.message || `Verification link sent to ${s.email}.`
                                      );
                                    } catch (err) {
                                      setResendFeedback(
                                        err instanceof ApiClientError
                                          ? err.message
                                          : `Could not resend verification link to ${s.email}.`
                                      );
                                    } finally {
                                      setResendingUserId(null);
                                    }
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold disabled:opacity-60"
                                  style={{
                                    borderColor: "var(--ps-blue)",
                                    color: "var(--ps-blue)",
                                  }}
                                >
                                  <Mail className="h-3 w-3" />
                                  <span>
                                    {resendingUserId === s.studentUserId
                                      ? "Sending..."
                                      : "Resend Link"}
                                  </span>
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <Link
                              href={`/admin/crm/?search=${encodeURIComponent(s.studentId)}`}
                              className="font-semibold hover:underline"
                              style={{ color: "var(--ps-accent)" }}
                            >
                              360° Profile
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </PortalCard>
          </div>

          {/* Right 3 Columns: Quick Actions, Operational Priorities & Conversion Funnel */}
          <div className="space-y-6 xl:col-span-3">
            {/* Quick Actions Grid */}
            <PortalCard className="space-y-3.5">
              <SectionHeader title="Quick Actions" subtitle="Direct workspace shortcuts" />
              <div className="grid grid-cols-2 gap-2.5">
                {quickActions.map((act) => {
                  const Icon = act.icon;
                  return (
                    <Link
                      key={act.label}
                      href={act.href}
                      className="flex flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center transition-transform hover:-translate-y-0.5"
                      style={{
                        backgroundColor: "var(--ps-surface-muted)",
                        borderColor: "var(--ps-border)",
                      }}
                    >
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-lg"
                        style={{ backgroundColor: act.bg, color: act.color }}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-[11px] font-semibold leading-tight">{act.label}</span>
                    </Link>
                  );
                })}
              </div>
            </PortalCard>

            {/* Operational Priorities (Zero Raw Audit Logs) */}
            <PortalCard className="space-y-3.5">
              <SectionHeader
                title="Operational Priorities"
                subtitle="Live queues requiring team attention"
              />

              <div className="space-y-2 text-xs">
                {operationalPriorities.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors hover:bg-slate-500/5"
                      style={{
                        backgroundColor: "var(--ps-surface-muted)",
                        borderColor: "var(--ps-border)",
                      }}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--ps-accent)" }} />
                        <span className="truncate font-medium">{item.label}</span>
                      </span>
                      <StatusBadge
                        status={item.count > 0 ? "open" : "operational"}
                        customLabel={String(item.count)}
                      />
                    </Link>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={scanningInterventions}
                onClick={() => void handleRunInterventionScan()}
                className="ps-btn-primary w-full rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {scanningInterventions ? "Scanning Risk Signals..." : "Scan Intervention Signals"}
              </button>

              {scanFeedback && (
                <p
                  className="rounded-xl border px-3 py-2 text-[11px]"
                  style={{
                    backgroundColor: "var(--ps-blue-soft)",
                    borderColor: "var(--ps-badge-blue-border)",
                    color: "var(--ps-badge-blue-text)",
                  }}
                >
                  {scanFeedback}
                </p>
              )}
            </PortalCard>

            {/* Lead & Registration Funnel */}
            <PortalCard className="space-y-3.5">
              <SectionHeader title="Conversion Funnel" subtitle="Lead to paid journey" />
              <HorizontalFunnelChart steps={overview?.charts?.conversionFunnel ?? []} />
            </PortalCard>
          </div>
        </div>
      </div>

      {/* Edit Multi-KPI Business Targets Modal */}
      <ModalDialog
        open={targetsModalOpen}
        onClose={() => setTargetsModalOpen(false)}
        title="Configure Business Targets"
        subtitle="Editable executive targets persisted directly to MongoDB SystemSetting"
      >
        <form onSubmit={handleSaveTargets} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Monthly Revenue Target (INR)</label>
              <input
                type="number"
                required
                min={10000}
                value={targetForm.monthlyRevenueTargetInr}
                onChange={(e) =>
                  setTargetForm((p) => ({
                    ...p,
                    monthlyRevenueTargetInr: Number(e.target.value) || 0,
                  }))
                }
                className="ps-input w-full rounded-xl px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Weekly Lead Target</label>
              <input
                type="number"
                required
                min={1}
                value={targetForm.weeklyLeadTarget}
                onChange={(e) =>
                  setTargetForm((p) => ({ ...p, weeklyLeadTarget: Number(e.target.value) || 1 }))
                }
                className="ps-input w-full rounded-xl px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Monthly Registration Target</label>
              <input
                type="number"
                required
                min={1}
                value={targetForm.monthlyRegistrationTarget}
                onChange={(e) =>
                  setTargetForm((p) => ({
                    ...p,
                    monthlyRegistrationTarget: Number(e.target.value) || 1,
                  }))
                }
                className="ps-input w-full rounded-xl px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Monthly Consultation Target</label>
              <input
                type="number"
                required
                min={1}
                value={targetForm.monthlyConsultationTarget}
                onChange={(e) =>
                  setTargetForm((p) => ({
                    ...p,
                    monthlyConsultationTarget: Number(e.target.value) || 1,
                  }))
                }
                className="ps-input w-full rounded-xl px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Mock Exam Sales Target</label>
              <input
                type="number"
                required
                min={1}
                value={targetForm.monthlyMockExamSalesTarget}
                onChange={(e) =>
                  setTargetForm((p) => ({
                    ...p,
                    monthlyMockExamSalesTarget: Number(e.target.value) || 1,
                  }))
                }
                className="ps-input w-full rounded-xl px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Package Sales Target</label>
              <input
                type="number"
                required
                min={1}
                value={targetForm.monthlyPackageSalesTarget}
                onChange={(e) =>
                  setTargetForm((p) => ({
                    ...p,
                    monthlyPackageSalesTarget: Number(e.target.value) || 1,
                  }))
                }
                className="ps-input w-full rounded-xl px-3 py-2 font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block font-semibold">Monthly Operating Expenses (INR)</label>
              <input
                type="number"
                required
                min={0}
                value={targetForm.monthlyOperatingExpensesInr}
                onChange={(e) =>
                  setTargetForm((p) => ({
                    ...p,
                    monthlyOperatingExpensesInr: Number(e.target.value) || 0,
                  }))
                }
                className="ps-input w-full rounded-xl px-3 py-2 font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTargetsModalOpen(false)}
              className="ps-btn-secondary rounded-xl px-4 py-2 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingTargets}
              className="ps-btn-accent rounded-xl px-4 py-2 font-semibold disabled:opacity-50"
            >
              {savingTargets ? "Saving..." : "Save Targets"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </AdminPortalShell>
  );
}
