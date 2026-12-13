"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileSpreadsheet,
  Globe2,
  HelpCircle,
  IndianRupee,
  MessageSquare,
  Package,
  RefreshCcw,
  Settings,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import {
  AdminPortalShell,
  type EmployeeWorkspacePayload,
} from "@/components/admin/AdminPortalShell";
import { RoleWorkspaceDashboards } from "@/components/admin/workspaces/RoleWorkspaceDashboards";
import {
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
  PortalCard,
  SectionHeader,
  TableSkeleton,
} from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/apiClient";

interface OverviewResponse {
  generatedAt: string;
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
    activeInterventions?: number;
    deadLetterJobs?: number;
  };
  financial: {
    monthlyTargetInrMinorUnits: number;
    actualGrossCollectionsInrMinorUnits: number;
    actualGrossCollectionsUsdMinorUnits: number;
    combinedInrEquivalentGrossMinorUnits: number;
    netCollectionsInrMinorUnits: number;
    refundsInrMinorUnits: number;
    targetAchievementPercent: number;
    averageOrderValueMinorUnits?: number;
    registrationToPurchaseConversionPercent?: number;
  } | null;
  charts?: {
    registrationTrend: { date: string; count: number }[];
    revenueTrend: { month: string; grossInrMinorUnits: number; ordersCount?: number }[];
    conversionFunnel: { stage: string; count: number }[];
    pathwayProgressDistribution: { status: string; count: number }[];
    servicePerformance: { itemCode: string; inrMinorUnits: number }[];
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

export default function AdminDashboardPage() {
  const { user, adminProfile } = useAuth();
  const [range, setRange] = useState<string>("30d");
  const [countryFilter, setCountryFilter] = useState<string>("");
  const [examFilter, setExamFilter] = useState<string>("");
  const [geoView, setGeoView] = useState<"map" | "donut">("donut");

  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [recentStudents, setRecentStudents] = useState<CrmStudentRow[]>([]);
  const [workspace, setWorkspace] = useState<EmployeeWorkspacePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [scanningInterventions, setScanningInterventions] = useState(false);
  const [scanFeedback, setScanFeedback] = useState<string | null>(null);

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
      // Fallback to overview if workspace endpoint unavailable in isolated tests
    }

    const params = new URLSearchParams({ range });
    if (countryFilter) params.set("countryCode", countryFilter);
    if (examFilter) params.set("examCategory", examFilter);

    const [ovRes, stRes] = await Promise.allSettled([
      apiClient.get<OverviewResponse>(`/dashboard/overview?${params.toString()}`),
      apiClient.get<{ students: CrmStudentRow[] }>("/dashboard/crm/students?limit=6"),
    ]);

    if (ovRes.status === "fulfilled") setOverview(ovRes.value);
    if (stRes.status === "fulfilled") setRecentStudents(stRes.value.students || []);
    setLoading(false);
  }, [range, countryFilter, examFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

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
      label: "Add Student",
      href: "/admin/students/new/",
      icon: UserPlus,
      bg: "var(--ps-blue-soft)",
      color: "var(--ps-blue)",
    },
    {
      label: "Add Lead",
      href: "/admin/leads/",
      icon: MessageSquare,
      bg: "var(--ps-emerald-soft)",
      color: "var(--ps-emerald)",
    },
    {
      label: "Build Package",
      href: "/admin/commerce/?tab=predefined_packages",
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
      label: "System Settings",
      href: "/admin/settings/",
      icon: Settings,
      bg: "var(--ps-surface-muted)",
      color: "var(--ps-text-primary)",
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
      label: "Active consultations",
      count: overview?.operations?.activeConsultationRequests ?? 0,
      href: "/admin/leads/?tab=consultations",
      tone: "gold" as const,
      icon: Globe2,
    },
    {
      label: "Open support tickets",
      count: overview?.operations?.openSupportTickets ?? 0,
      href: "/admin/support/",
      tone: "rose" as const,
      icon: HelpCircle,
    },
    {
      label: "Active student interventions",
      count: overview?.operations?.activeInterventions ?? 0,
      href: "/admin/analytics/?tab=interventions",
      tone: "amber" as const,
      icon: AlertTriangle,
    },
  ];

  const greetingName = adminProfile?.fullName || user?.email || "Administrator";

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
        {/* Executive Welcome & Global Filters Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1
              className="text-xl sm:text-2xl font-bold tracking-tight"
              style={{ color: "var(--ps-text-primary)" }}
            >
              Super Admin Dashboard
            </h1>
            <p className="mt-0.5 text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Welcome back, <strong style={{ color: "var(--ps-text-primary)" }}>{greetingName}</strong> — live international physiotherapy platform telemetry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <DateRangeSelector value={range} onChange={setRange} options={DATE_RANGES} />

            <select
              name="dashboard-country-filter"
              aria-label="Filter by destination country"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="ps-input rounded-xl px-3 py-2 text-xs font-medium"
            >
              <option value="">All Destinations</option>
              <option value="US">USA (NPTE)</option>
              <option value="CA">Canada (CPTE)</option>
              <option value="AU">Australia (APC)</option>
              <option value="UK">UK (HCPC)</option>
              <option value="IE">Ireland (CORU)</option>
              <option value="AE">UAE (DHA/DOH/MOHAP)</option>
              <option value="UNDECIDED">Destination Undecided</option>
            </select>

            <select
              name="dashboard-exam-filter"
              aria-label="Filter by examination"
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              className="ps-input rounded-xl px-3 py-2 text-xs font-medium"
            >
              <option value="">All Examinations</option>
              <option value="NPTE">NPTE</option>
              <option value="CPTE_WRITTEN">CPTE Written</option>
              <option value="APC_WRITTEN">APC Written</option>
              <option value="DHA">DHA</option>
              <option value="DOH">DOH</option>
              <option value="MOHAP">MOHAP</option>
            </select>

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

        {/* Main 12-Column Executive Analytics + Right Operational Rail */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left 9 Columns: Analytics & Enrolments */}
          <div className="space-y-6 xl:col-span-9">
            {/* Monthly Revenue Target Strip */}
            {overview?.financial && (
              <PortalCard className="space-y-3">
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
                        Collected {formatInr(collectedMinor)} · Remaining {formatInr(remainingMinor)} · Conversion{" "}
                        {overview.financial.registrationToPurchaseConversionPercent ?? 0}%
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-bold tabular-nums" style={{ color: "var(--ps-accent)" }}>
                      {achievementPct}% Achieved
                    </span>
                    <Link
                      href="/admin/revenue/"
                      className="font-semibold hover:underline"
                      style={{ color: "var(--ps-blue)" }}
                    >
                      Edit Target →
                    </Link>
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
              </PortalCard>
            )}

            {/* Row A: Revenue Trend (Combo Bar+Line) + Students by Destination (Donut / World Map) */}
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
                  title="Students by Destination"
                  subtitle="Target licensing countries & undecided pipeline"
                  action={
                    <div
                      className="inline-flex rounded-lg border p-0.5 text-[11px]"
                      style={{
                        backgroundColor: "var(--ps-surface-muted)",
                        borderColor: "var(--ps-border)",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setGeoView("donut")}
                        className="rounded-md px-2 py-1 font-semibold"
                        style={
                          geoView === "donut"
                            ? { backgroundColor: "var(--ps-surface)", color: "var(--ps-text-primary)" }
                            : { color: "var(--ps-text-secondary)" }
                        }
                      >
                        Donut
                      </button>
                      <button
                        type="button"
                        onClick={() => setGeoView("map")}
                        className="rounded-md px-2 py-1 font-semibold"
                        style={
                          geoView === "map"
                            ? { backgroundColor: "var(--ps-surface)", color: "var(--ps-text-primary)" }
                            : { color: "var(--ps-text-secondary)" }
                        }
                      >
                        World Map
                      </button>
                    </div>
                  }
                />
                {geoView === "donut" ? (
                  <DonutDistributionChart
                    items={countryDonutItems}
                    centerValue={totalRegs}
                    centerLabel="Students"
                    emptyText="No students registered in selected filter."
                  />
                ) : (
                  <GlobalCountryDistribution items={overview?.students?.countryDistribution ?? []} />
                )}
              </PortalCard>
            </div>

            {/* Row B: Student Pathway Progress + Examination Performance */}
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
                  title="Examination Performance"
                  subtitle="Authentic mock examination telemetry"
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

                <div
                  className="rounded-xl border p-3 text-xs"
                  style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-secondary)" }}
                >
                  {(overview?.examinations?.readinessDistribution ?? []).length > 0 ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span>Readiness Breakdown:</span>
                      <div className="flex flex-wrap gap-2">
                        {overview!.examinations.readinessDistribution.map((r) => (
                          <span key={r.classification} className="font-semibold capitalize" style={{ color: "var(--ps-text-primary)" }}>
                            {r.classification.replace(/_/g, " ")}: {r.count}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <span>
                      Avg. attempt duration:{" "}
                      <strong style={{ color: "var(--ps-text-primary)" }}>
                        {Math.round((overview?.examinations?.averageDurationSeconds ?? 0) / 60)} min
                      </strong>{" "}
                      · Incomplete: {overview?.examinations?.incompleteAttempts ?? 0}
                    </span>
                  )}
                </div>
              </PortalCard>
            </div>

            {/* Row C: Recent Student Enrolments */}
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

              {loading && recentStudents.length === 0 ? (
                <TableSkeleton rows={5} />
              ) : recentStudents.length === 0 ? (
                <EmptyState
                  title="No students registered yet"
                  description="Newly registered students appear here automatically."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-xs">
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
                          <td className="py-3 pr-3 whitespace-nowrap" style={{ color: "var(--ps-text-secondary)" }}>
                            {s.targetCountryCode
                              ? `${COUNTRY_NAMES[s.targetCountryCode] || s.targetCountryCode}${
                                  s.targetAuthorityCode ? ` · ${s.targetAuthorityCode}` : ""
                                }`
                              : "Undecided"}
                          </td>
                          <td className="py-3 pr-3">
                            <StatusBadge status={s.emailVerified ? "verified" : "pending"} />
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

            {/* Operational Priorities (Replaces Raw Security/Audit Logs!) */}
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
                      <span className="flex items-center gap-2 min-w-0">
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
              <SectionHeader title="Conversion Funnel" subtitle="Registration to paid journey" />
              <HorizontalFunnelChart steps={overview?.charts?.conversionFunnel ?? []} />
            </PortalCard>
          </div>
        </div>
      </div>
    </AdminPortalShell>
  );
}
