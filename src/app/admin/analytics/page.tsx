"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Globe2,
  Info,
  Printer,
  RefreshCcw,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError, getAccessToken, getApiBaseUrl } from "@/lib/apiClient";

const EXAM_CATEGORIES = ["ALL", "NPTE", "CPTE_WRITTEN", "APC_WRITTEN", "DHA", "DOH", "MOHAP"] as const;

type ReportPeriod = "daily" | "weekly" | "monthly" | "quarterly" | "yearly" | "custom";

interface ExamAnalyticsData {
  publishedExamsCount: number;
  attemptsSummary: {
    started: number;
    submitted: number;
    timedOut: number;
    inProgress: number;
    completionRatePercent: number;
    abandonmentRatePercent: number;
  };
  scoreStats: {
    evaluatedResults: number;
    meanScorePercent: number;
    medianScorePercent: number;
    distribution: {
      under50: number;
      band50to59: number;
      band60to69: number;
      band70to79: number;
      band80plus: number;
    };
  };
  subjectDifficulty: { label: string; total: number; correct: number; accuracyPercent: number }[];
  questionPerformance: {
    questionCode: string;
    subject: string;
    topic: string;
    attempts: number;
    successRatePercent: number;
    unansweredRatePercent: number;
    averageTimeSec: number;
    requiresReview: boolean;
  }[];
}

interface InterventionRow {
  _id: string;
  studentUserId: string;
  studentId: string;
  studentName: string;
  reason: string;
  category: string;
  classification: string;
  priority: "low" | "medium" | "high" | "urgent";
  recommendedAction: string;
  status: "open" | "in_progress" | "resolved" | "dismissed";
  followUps: { _id?: string; authorName: string; note: string; createdAt: string }[];
  createdAt: string;
}

interface TargetBlock {
  actual: number;
  target: number;
  achievementPercent: number;
}

interface EnterpriseReportData {
  generatedAt: string;
  window: { period: ReportPeriod; start: string; end: string; days: number };
  executive: {
    totalLeads: number;
    totalEnquiries?: number;
    repeatEnquiries?: number;
    googleSearchLeads?: number;
    websiteLeads: number;
    convertedLeads: number;
    registeredLeads?: number;
    leadConversionRatePercent: number;
    leadToRegistrationRatePercent?: number;
    studentRegistrations: number;
    emailVerifiedStudents: number;
    paidStudents: number;
    consultationRequests: number;
    appointmentsBooked: number;
    appointmentsCompleted: number;
  };
  leadSources: {
    source: string;
    totalLeads: number;
    convertedLeads: number;
    conversionRatePercent: number;
  }[];
  countries: {
    separationNotice: string;
    byResidenceCountry: {
      country: string;
      registeredStudents: number;
      verifiedStudents: number;
      paidStudents: number;
    }[];
    bySelectedDestination: {
      destinationCode: string;
      students: number;
      paidOrders: number;
      grossRevenueInr: number;
    }[];
  };
  pathways: {
    totalAssigned: number;
    averageCompletionPercent: number;
    byCountry: {
      countryCode: string;
      students: number;
      avgCompletionPercent: number;
      completedMilestones: number;
      overdueMilestones: number;
    }[];
  };
  commerce: {
    totalPaidOrders: number;
    mockExamSalesCount: number;
    predefinedPackageSalesCount: number;
    customPackageSalesCount: number;
    byService: {
      itemCode: string;
      itemName: string;
      itemType: string;
      unitsSold: number;
      grossAmountInr: number;
    }[];
  };
  operations: {
    studentPerformance: {
      evaluatedAttempts: number;
      meanScorePercent: number;
      benchmarkMetCount: number;
      byExamCategory: {
        examCategory: string;
        attempts: number;
        meanScorePercent: number;
      }[];
    };
    professorPerformance: {
      userId: string;
      fullName: string;
      designation: string;
      assignedStudents: number;
      scheduledCalls: number;
      completedCalls: number;
      publishedReports: number;
      totalTeachingMinutes: number;
    }[];
    employeePerformance: {
      userId: string;
      fullName: string;
      designation: string;
      assignedLeads: number;
      convertedLeads: number;
      conversionRatePercent: number;
    }[];
    consultations: {
      requestsTotal: number;
      requestsPaid: number;
      appointmentsScheduled: number;
      appointmentsCompleted: number;
      appointmentsCancelled: number;
    };
  };
  financeRestricted: boolean;
  finance: {
    currency: "INR";
    usdToInrRate: number;
    grossCollectionsInr: number;
    discountsInr: number;
    taxesInr: number;
    refundsInr: number;
    refundCount: number;
    netCollectionsInr: number;
    gatewayFeesInr: number;
    operatingExpensesInr: number;
    estimatedOperatingProfitInr: number;
    outstandingReceivablesInr: number;
    businessTargets: {
      revenue: TargetBlock;
      leads: TargetBlock;
      registrations: TargetBlock;
      consultations: TargetBlock;
      mockExamSales: TargetBlock;
      packageSales: TargetBlock;
    };
  } | null;
  marketingRegistrationKpis?: {
    todayRegistrations: number;
    weeklyRegistrations: number;
    monthlyRegistrations: number;
    organicRegistrations: number;
    verifiedRegistrations: number;
    totalRegistrationsInWindow: number;
    registrationConversionRatePercent: number;
    registrationUniverseViews: number;
    registrationUniverseCtaClicks: number;
    registrationUniverseRegistrations: number;
    registrationUniverseConversionRatePercent: number;
    registrationsByCountryInterest: Array<{ countryCode: string; count: number }>;
    registrationsByOriginatingPage: Array<{ originatingPage: string; count: number }>;
    mostExploredServiceSpheres: Array<{ sphereKey: string; eventCount: number }>;
    newStudentConsultationConversions: number;
    leadToRegistrationRatePercent: number;
    registrationToPaidConversionRatePercent: number;
    dailyTargets: {
      initial: number;
      growth: number;
      advanced: number;
      activeTarget: number;
    };
  };
  metricDefinitions: { metric: string; formula: string; source: string }[];
}

function formatInr(val: number): string {
  return `₹${val.toLocaleString("en-IN")}`;
}

function AnalyticsContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "bi");
  const [period, setPeriod] = useState<ReportPeriod>("monthly");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [category, setCategory] = useState<string>("ALL");

  const [enterprise, setEnterprise] = useState<EnterpriseReportData | null>(null);
  const [report, setReport] = useState<ExamAnalyticsData | null>(null);
  const [interventions, setInterventions] = useState<InterventionRow[]>([]);
  const [intStatusFilter, setIntStatusFilter] = useState<string>("all");
  const [scanResultMsg, setScanResultMsg] = useState<string | null>(null);
  const [exportMsg, setExportMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [showDefinitions, setShowDefinitions] = useState(false);
  const [followUpInputs, setFollowUpInputs] = useState<Record<string, string>>({});
  const [dailyTargetValue, setDailyTargetValue] = useState<number>(50);
  const [savingDailyTarget, setSavingDailyTarget] = useState(false);
  const [dailyTargetStatus, setDailyTargetStatus] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const buildWindowQuery = useCallback(() => {
    const qs = new URLSearchParams({ period });
    if (period === "custom" && customStart && customEnd) {
      qs.set("startDate", customStart);
      qs.set("endDate", customEnd);
    }
    return qs.toString();
  }, [period, customStart, customEnd]);

  const loadEnterprise = useCallback(async () => {
    if (period === "custom" && (!customStart || !customEnd)) return;
    try {
      const data = await apiClient.get<EnterpriseReportData>(
        `/reports/enterprise?${buildWindowQuery()}`
      );
      setEnterprise(data);
      if (data?.marketingRegistrationKpis?.dailyTargets?.activeTarget) {
        setDailyTargetValue(data.marketingRegistrationKpis.dailyTargets.activeTarget);
      }
    } catch {
      setEnterprise(null);
    }
  }, [period, customStart, customEnd, buildWindowQuery]);

  const loadAnalytics = useCallback(async (cat: string) => {
    const qs = cat !== "ALL" ? `?examCategory=${encodeURIComponent(cat)}` : "";
    try {
      const res = await apiClient.get<ExamAnalyticsData>(`/analytics/examinations${qs}`);
      setReport(res);
    } catch {
      setReport(null);
    }
  }, []);

  const loadInterventions = useCallback(async () => {
    const qs = intStatusFilter !== "all" ? `?status=${encodeURIComponent(intStatusFilter)}` : "";
    try {
      const res = await apiClient.get<{ interventions: InterventionRow[] }>(
        `/admin/interventions${qs}`
      );
      setInterventions(res.interventions);
    } catch {
      setInterventions([]);
    }
  }, [intStatusFilter]);

  useEffect(() => {
    void loadEnterprise();
  }, [loadEnterprise]);

  useEffect(() => {
    void loadAnalytics(category);
  }, [category, loadAnalytics]);

  useEffect(() => {
    void loadInterventions();
  }, [loadInterventions]);

  const handleSaveDailyTarget = async (nextTarget: number) => {
    setSavingDailyTarget(true);
    setDailyTargetStatus(null);
    try {
      const current = await apiClient.get<Record<string, number>>("/dashboard/business-targets");
      await apiClient.put("/dashboard/business-targets", {
        monthlyRevenueTargetInr: current.monthlyRevenueTargetInr ?? 1_000_000,
        weeklyLeadTarget: current.weeklyLeadTarget ?? 50,
        monthlyRegistrationTarget: Math.max(
          current.monthlyRegistrationTarget ?? 100,
          nextTarget * 30
        ),
        dailyRegistrationTargetInitial: current.dailyRegistrationTargetInitial ?? 50,
        dailyRegistrationTargetGrowth: current.dailyRegistrationTargetGrowth ?? 100,
        dailyRegistrationTargetAdvanced: current.dailyRegistrationTargetAdvanced ?? 300,
        activeDailyRegistrationTarget: nextTarget,
        monthlyConsultationTarget: current.monthlyConsultationTarget ?? 30,
        monthlyMockExamSalesTarget: current.monthlyMockExamSalesTarget ?? 40,
        monthlyPackageSalesTarget: current.monthlyPackageSalesTarget ?? 20,
        monthlyOperatingExpensesInr: current.monthlyOperatingExpensesInr ?? 0,
      });
      setDailyTargetValue(nextTarget);
      setDailyTargetStatus(`Saved active daily registration target: ${nextTarget}/day`);
      void loadEnterprise();
    } catch (err) {
      setDailyTargetStatus(
        err instanceof ApiClientError ? err.message : "Could not update daily registration target."
      );
    } finally {
      setSavingDailyTarget(false);
    }
  };

  const activeExportType =
    tab === "countries"
      ? "countries"
      : tab === "finance"
      ? "pnl"
      : tab === "operations"
      ? "professors"
      : "executive";

  const handleDownloadExport = async (format: "csv" | "excel") => {
    setExportMsg(null);
    try {
      const qs = new URLSearchParams({
        reportType: activeExportType,
        format,
        period,
      });
      if (period === "custom" && customStart && customEnd) {
        qs.set("startDate", customStart);
        qs.set("endDate", customEnd);
      }
      const token = getAccessToken();
      const response = await fetch(`${getApiBaseUrl()}/reports/export?${qs.toString()}`, {
        method: "GET",
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) {
        const errJson = (await response.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(errJson?.error?.message || `Export blocked (${response.status}).`);
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `physiosphere-${activeExportType}-${period}.${format === "excel" ? "xls" : "csv"}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setExportMsg({
        kind: "ok",
        text: `Downloaded ${activeExportType} (${period}) as ${format.toUpperCase()}.`,
      });
    } catch (err) {
      setExportMsg({
        kind: "err",
        text: err instanceof Error ? err.message : "Could not export report.",
      });
    }
  };

  const handleScanInterventions = async () => {
    setScanResultMsg(null);
    try {
      const res = await apiClient.post<{ scannedCandidates: number; createdCount: number }>(
        "/admin/interventions/scan",
        {}
      );
      setScanResultMsg(
        `Scanned ${res.scannedCandidates} signal(s) · created ${res.createdCount} new intervention task(s).`
      );
      await loadInterventions();
    } catch (err) {
      setExportMsg({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Could not run scan.",
      });
    }
  };

  const handleUpdateIntervention = async (
    id: string,
    updates: { status?: string; followUpNote?: string }
  ) => {
    await apiClient.patch(`/admin/interventions/${id}`, updates);
    if (updates.followUpNote) {
      setFollowUpInputs((prev) => ({ ...prev, [id]: "" }));
    }
    await loadInterventions();
  };

  return (
    <div className="space-y-6">
      {/* Global Filter & Export Toolbar */}
      <div className="ps-card rounded-2xl p-4 text-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["daily", "weekly", "monthly", "quarterly", "yearly", "custom"] as ReportPeriod[]).map(
              (p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-xl px-3 py-1.5 font-semibold capitalize transition-colors ${
                    period === p ? "ps-btn-primary" : "ps-btn-secondary"
                  }`}
                >
                  {p}
                </button>
              )
            )}
            {period === "custom" && (
              <div className="flex flex-wrap items-center gap-2 ml-2">
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="ps-input rounded-lg px-2.5 py-1"
                />
                <span className="text-[var(--ps-text-muted)]">to</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="ps-input rounded-lg px-2.5 py-1"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleDownloadExport("csv")}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-semibold"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadExport("excel")}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-semibold"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" /> Excel (.xls)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-semibold"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
          </div>
        </div>

        {exportMsg && (
          <div
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-medium"
            style={{
              backgroundColor:
                exportMsg.kind === "ok"
                  ? "var(--ps-badge-emerald-bg)"
                  : "var(--ps-badge-rose-bg)",
              color:
                exportMsg.kind === "ok"
                  ? "var(--ps-badge-emerald-text)"
                  : "var(--ps-badge-rose-text)",
            }}
          >
            {exportMsg.kind === "ok" ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" />
            )}
            <span>{exportMsg.text}</span>
          </div>
        )}
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            ["bi", "Executive & Targets"],
            ["countries", "Country Intelligence"],
            ["finance", "Revenue, P&L & Commerce"],
            ["operations", "Pathways, Faculty & Staff"],
            ["attempts", "Exam Funnel & Readiness"],
            ["results", "Item Psychometrics"],
            ["interventions", `Interventions (${interventions.length})`],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-xl px-3.5 py-2 font-semibold transition-colors ${
                tab === k ? "ps-btn-primary" : "ps-btn-secondary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {(tab === "attempts" || tab === "results" || tab === "readiness") && (
          <select
            aria-label="Filter analytics by examination"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="ps-input rounded-xl px-3 py-2 text-xs"
          >
            {EXAM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* TAB 1: EXECUTIVE & TARGETS */}
      {tab === "bi" && enterprise && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
            {[
              [
                "Unique Leads / Enquiries",
                `${enterprise.executive.totalLeads} / ${enterprise.executive.totalEnquiries ?? enterprise.executive.totalLeads}`,
              ],
              [
                "Website / Google Organic",
                `${enterprise.executive.websiteLeads} / ${enterprise.executive.googleSearchLeads ?? 0}`,
              ],
              [
                "Registered From Leads",
                `${enterprise.executive.registeredLeads ?? 0} (${enterprise.executive.leadToRegistrationRatePercent ?? 0}%)`,
              ],
              ["Converted Leads", `${enterprise.executive.convertedLeads} (${enterprise.executive.leadConversionRatePercent}%)`],
              ["Registered / Paid Students", `${enterprise.executive.studentRegistrations} / ${enterprise.executive.paidStudents}`],
            ].map(([label, val]) => (
              <div key={String(label)} className="ps-card rounded-2xl p-4">
                <p className="text-[11px] font-medium text-[var(--ps-text-secondary)] uppercase">
                  {label}
                </p>
                <p className="mt-1.5 font-serif text-2xl font-bold text-[var(--ps-text-primary)]">
                  {val}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Business Targets Progress */}
            <div className="ps-card rounded-2xl p-6 space-y-4 lg:col-span-7">
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                <TrendingUp className="h-5 w-5 text-[var(--ps-accent)]" />
                <span>Business Target Attainment ({enterprise.window.days}d window)</span>
              </h2>
              {enterprise.financeRestricted || !enterprise.finance ? (
                <p className="text-[var(--ps-text-secondary)]">
                  Financial target ratios require Finance or Revenue Analytics permissions.
                </p>
              ) : (
                <div className="space-y-3">
                  {[
                    ["Revenue (INR)", enterprise.finance.businessTargets.revenue, true],
                    ["Lead Acquisition", enterprise.finance.businessTargets.leads, false],
                    ["Student Registrations", enterprise.finance.businessTargets.registrations, false],
                    ["Consultations & Sessions", enterprise.finance.businessTargets.consultations, false],
                    ["Mock Exam Units", enterprise.finance.businessTargets.mockExamSales, false],
                    ["Package Sales", enterprise.finance.businessTargets.packageSales, false],
                  ].map(([title, block, isCurrency]) => {
                    const b = block as TargetBlock;
                    return (
                      <div key={String(title)} className="space-y-1">
                        <div className="flex justify-between text-[var(--ps-text-primary)] font-medium">
                          <span>{String(title)}</span>
                          <span>
                            {isCurrency ? formatInr(b.actual) : b.actual} /{" "}
                            {isCurrency ? formatInr(b.target) : b.target} ({b.achievementPercent}%)
                          </span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-[var(--ps-surface-muted)]">
                          <div
                            className="h-full rounded-full bg-[var(--ps-accent)]"
                            style={{ width: `${Math.min(100, Math.max(2, b.achievementPercent))}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Lead Sources Conversion */}
            <div className="ps-card rounded-2xl p-6 space-y-3 lg:col-span-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                <Users className="h-5 w-5 text-[var(--ps-blue)]" />
                <span>Lead Source Performance</span>
              </h2>
              {enterprise.leadSources.length === 0 ? (
                <p className="text-[var(--ps-text-secondary)]">No leads recorded in this date range.</p>
              ) : (
                <div className="space-y-2">
                  {enterprise.leadSources.map((ls) => (
                    <div
                      key={ls.source}
                      className="ps-card-muted flex items-center justify-between rounded-xl px-3.5 py-2.5"
                    >
                      <span className="font-semibold capitalize text-[var(--ps-text-primary)]">
                        {ls.source.replace(/_/g, " ")}
                      </span>
                      <span className="text-[var(--ps-text-secondary)]">
                        {ls.totalLeads} leads · {ls.convertedLeads} converted ({ls.conversionRatePercent}%)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Free Student Registration & Registration Universe Marketing KPIs */}
          {enterprise.marketingRegistrationKpis && (
            <div className="ps-card rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                    <BarChart3 className="h-5 w-5 text-[var(--ps-accent)]" />
                    <span>Free Student Registration &amp; Registration Universe KPIs</span>
                  </h2>
                  <p className="mt-1 text-xs text-[var(--ps-text-secondary)]">
                    Real-time organic, Registration Universe funnel, and conversion telemetry (targets are editable business objectives: Initial 50, Growth 100, Advanced 300/day).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    ["Initial (50)", enterprise.marketingRegistrationKpis.dailyTargets.initial],
                    ["Growth (100)", enterprise.marketingRegistrationKpis.dailyTargets.growth],
                    ["Advanced (300)", enterprise.marketingRegistrationKpis.dailyTargets.advanced],
                  ].map(([label, targetVal]) => (
                    <button
                      key={String(label)}
                      type="button"
                      disabled={savingDailyTarget}
                      onClick={() => void handleSaveDailyTarget(Number(targetVal))}
                      className={`rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                        dailyTargetValue === Number(targetVal)
                          ? "border-[var(--ps-accent)] bg-[var(--ps-accent-soft)] text-[var(--ps-accent)]"
                          : "border-[var(--ps-border)] text-[var(--ps-text-secondary)] hover:text-[var(--ps-text-primary)]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={1}
                    max={50000}
                    aria-label="Custom daily registration target"
                    value={dailyTargetValue}
                    onChange={(e) => setDailyTargetValue(Math.max(1, Number(e.target.value) || 1))}
                    className="ps-input w-20 rounded-xl px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    disabled={savingDailyTarget}
                    onClick={() => void handleSaveDailyTarget(dailyTargetValue)}
                    className="ps-btn-accent rounded-xl px-3 py-1.5 text-[11px] font-semibold"
                  >
                    {savingDailyTarget ? "Saving..." : "Set Target"}
                  </button>
                </div>
              </div>

              {dailyTargetStatus && (
                <p className="text-[11px] font-semibold text-[var(--ps-emerald)]">
                  {dailyTargetStatus}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {[
                  [
                    "Today's Free Regs",
                    `${enterprise.marketingRegistrationKpis.todayRegistrations} / ${enterprise.marketingRegistrationKpis.dailyTargets.activeTarget}`,
                  ],
                  ["Weekly Registrations", enterprise.marketingRegistrationKpis.weeklyRegistrations],
                  ["Monthly Registrations", enterprise.marketingRegistrationKpis.monthlyRegistrations],
                  ["Organic Registrations", enterprise.marketingRegistrationKpis.organicRegistrations],
                  [
                    "Verified Regs (%)",
                    `${enterprise.marketingRegistrationKpis.verifiedRegistrations} (${enterprise.marketingRegistrationKpis.registrationConversionRatePercent}%)`,
                  ],
                  [
                    "Universe Views / CTA Clicks",
                    `${enterprise.marketingRegistrationKpis.registrationUniverseViews} / ${enterprise.marketingRegistrationKpis.registrationUniverseCtaClicks}`,
                  ],
                  [
                    "Universe Regs (Conv %)",
                    `${enterprise.marketingRegistrationKpis.registrationUniverseRegistrations} (${enterprise.marketingRegistrationKpis.registrationUniverseConversionRatePercent}%)`,
                  ],
                  [
                    "Lead-to-Reg Rate",
                    `${enterprise.marketingRegistrationKpis.leadToRegistrationRatePercent}%`,
                  ],
                  [
                    "Reg-to-Paid Rate",
                    `${enterprise.marketingRegistrationKpis.registrationToPaidConversionRatePercent}%`,
                  ],
                  [
                    "Consult Conversions",
                    enterprise.marketingRegistrationKpis.newStudentConsultationConversions,
                  ],
                ].map(([label, val]) => (
                  <div key={String(label)} className="ps-card-muted rounded-xl p-3">
                    <p className="text-[10px] font-medium text-[var(--ps-text-secondary)] uppercase">
                      {label}
                    </p>
                    <p className="mt-1 font-serif text-lg font-bold text-[var(--ps-text-primary)]">
                      {val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="ps-card-muted rounded-xl p-3.5 space-y-2">
                  <p className="text-[11px] font-semibold text-[var(--ps-text-primary)]">
                    Registrations by Country Interest
                  </p>
                  {enterprise.marketingRegistrationKpis.registrationsByCountryInterest.length === 0 ? (
                    <p className="text-[var(--ps-text-muted)]">No registrations in window.</p>
                  ) : (
                    enterprise.marketingRegistrationKpis.registrationsByCountryInterest.slice(0, 6).map((c) => (
                      <div key={c.countryCode} className="flex justify-between">
                        <span>{c.countryCode}</span>
                        <strong>{c.count}</strong>
                      </div>
                    ))
                  )}
                </div>

                <div className="ps-card-muted rounded-xl p-3.5 space-y-2">
                  <p className="text-[11px] font-semibold text-[var(--ps-text-primary)]">
                    Registrations by Originating Page
                  </p>
                  {enterprise.marketingRegistrationKpis.registrationsByOriginatingPage.length === 0 ? (
                    <p className="text-[var(--ps-text-muted)]">No attributed pages yet.</p>
                  ) : (
                    enterprise.marketingRegistrationKpis.registrationsByOriginatingPage.slice(0, 6).map((p) => (
                      <div key={p.originatingPage} className="flex justify-between gap-2">
                        <span className="truncate font-mono">{p.originatingPage}</span>
                        <strong>{p.count}</strong>
                      </div>
                    ))
                  )}
                </div>

                <div className="ps-card-muted rounded-xl p-3.5 space-y-2">
                  <p className="text-[11px] font-semibold text-[var(--ps-text-primary)]">
                    Most Explored Service Spheres
                  </p>
                  {enterprise.marketingRegistrationKpis.mostExploredServiceSpheres.length === 0 ? (
                    <p className="text-[var(--ps-text-muted)]">No sphere interactions recorded.</p>
                  ) : (
                    enterprise.marketingRegistrationKpis.mostExploredServiceSpheres.slice(0, 6).map((s) => (
                      <div key={s.sphereKey} className="flex justify-between gap-2">
                        <span className="capitalize">{s.sphereKey.replace(/_/g, " ")}</span>
                        <strong>{s.eventCount}</strong>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Metric Definitions Disclosure */}
          <div className="ps-card rounded-2xl p-5 space-y-3">
            <button
              type="button"
              onClick={() => setShowDefinitions((prev) => !prev)}
              className="flex w-full items-center justify-between font-semibold text-[var(--ps-text-primary)]"
            >
              <span className="flex items-center gap-2">
                <Info className="h-4 w-4 text-[var(--ps-blue)]" />
                Metric Calculation &amp; Database Source Definitions ({enterprise.metricDefinitions.length})
              </span>
              <span className="text-[var(--ps-blue)]">{showDefinitions ? "Hide" : "Show Formulas"}</span>
            </button>
            {showDefinitions && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 pt-2">
                {enterprise.metricDefinitions.map((m) => (
                  <div key={m.metric} className="ps-card-muted rounded-xl p-3 space-y-1">
                    <strong className="text-[var(--ps-text-primary)]">{m.metric}</strong>
                    <p className="text-[var(--ps-text-secondary)]">{m.formula}</p>
                    <p className="text-[10px] font-mono text-[var(--ps-blue)]">{m.source}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: COUNTRY INTELLIGENCE (RESIDENCE vs DESTINATION SEPARATED) */}
      {tab === "countries" && enterprise && (
        <div className="space-y-6 text-xs">
          <div className="ps-card-muted flex items-center gap-2 rounded-2xl px-4 py-3 text-[var(--ps-text-primary)]">
            <Globe2 className="h-4 w-4 shrink-0 text-[var(--ps-accent)]" />
            <span>{enterprise.countries.separationNotice}</span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="ps-card rounded-2xl p-6 space-y-3 overflow-x-auto">
              <h2 className="text-base font-semibold text-[var(--ps-text-primary)]">
                By Student Country of Residence
              </h2>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--ps-border)] text-[var(--ps-text-secondary)]">
                    <th className="py-2 pr-3">Residence Country</th>
                    <th className="py-2 pr-3">Registered</th>
                    <th className="py-2 pr-3">Email Verified</th>
                    <th className="py-2">Paid Students</th>
                  </tr>
                </thead>
                <tbody>
                  {enterprise.countries.byResidenceCountry.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-4 text-[var(--ps-text-muted)]">
                        No student registrations in selected period.
                      </td>
                    </tr>
                  ) : (
                    enterprise.countries.byResidenceCountry.map((row) => (
                      <tr key={row.country} className="border-b border-[var(--ps-border)]/50">
                        <td className="py-2.5 pr-3 font-semibold text-[var(--ps-text-primary)]">
                          {row.country}
                        </td>
                        <td className="py-2.5 pr-3">{row.registeredStudents}</td>
                        <td className="py-2.5 pr-3">{row.verifiedStudents}</td>
                        <td className="py-2.5">{row.paidStudents}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="ps-card rounded-2xl p-6 space-y-3 overflow-x-auto">
              <h2 className="text-base font-semibold text-[var(--ps-text-primary)]">
                By Selected Career Destination
              </h2>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--ps-border)] text-[var(--ps-text-secondary)]">
                    <th className="py-2 pr-3">Destination</th>
                    <th className="py-2 pr-3">Students</th>
                    <th className="py-2 pr-3">Paid Orders</th>
                    <th className="py-2">Gross Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {enterprise.countries.bySelectedDestination.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-4 text-[var(--ps-text-muted)]">
                        No destination activity in selected period.
                      </td>
                    </tr>
                  ) : (
                    enterprise.countries.bySelectedDestination.map((row) => (
                      <tr key={row.destinationCode} className="border-b border-[var(--ps-border)]/50">
                        <td className="py-2.5 pr-3 font-semibold text-[var(--ps-accent)]">
                          {row.destinationCode}
                        </td>
                        <td className="py-2.5 pr-3">{row.students}</td>
                        <td className="py-2.5 pr-3">{row.paidOrders}</td>
                        <td className="py-2.5 font-semibold text-[var(--ps-text-primary)]">
                          {formatInr(row.grossRevenueInr)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REVENUE, P&L & COMMERCE */}
      {tab === "finance" && enterprise && (
        <div className="space-y-6 text-xs">
          {enterprise.financeRestricted || !enterprise.finance ? (
            <div className="ps-card rounded-2xl p-6 flex items-center gap-3 text-[var(--ps-badge-amber-text)]">
              <ShieldAlert className="h-5 w-5" />
              <span>
                Financial &amp; Profit-and-Loss figures are restricted by RBAC (requires Finance or
                Revenue Analytics permission).
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                ["Gross Collections", formatInr(enterprise.finance.grossCollectionsInr)],
                ["Refunds Processed", `${formatInr(enterprise.finance.refundsInr)} (${enterprise.finance.refundCount})`],
                ["Net Collections", formatInr(enterprise.finance.netCollectionsInr)],
                ["Taxes & Discounts", `${formatInr(enterprise.finance.taxesInr)} / ${formatInr(enterprise.finance.discountsInr)}`],
                ["Gateway Charges", formatInr(enterprise.finance.gatewayFeesInr)],
                ["Operating Expenses", formatInr(enterprise.finance.operatingExpensesInr)],
                ["Est. Operating Profit", formatInr(enterprise.finance.estimatedOperatingProfitInr)],
                ["Outstanding Receivables", formatInr(enterprise.finance.outstandingReceivablesInr)],
              ].map(([label, val]) => (
                <div key={String(label)} className="ps-card rounded-2xl p-4">
                  <p className="text-[11px] font-medium text-[var(--ps-text-secondary)] uppercase">
                    {label}
                  </p>
                  <p className="mt-1.5 font-serif text-xl font-bold text-[var(--ps-text-primary)]">
                    {val}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="ps-card rounded-2xl p-6 space-y-4 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--ps-text-primary)]">
                Service, Package &amp; Mock Examination Sales ({enterprise.commerce.totalPaidOrders} paid orders)
              </h2>
              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-full px-3 py-1 bg-[var(--ps-badge-blue-bg)] text-[var(--ps-badge-blue-text)] font-semibold">
                  Mock Exams: {enterprise.commerce.mockExamSalesCount}
                </span>
                <span className="rounded-full px-3 py-1 bg-[var(--ps-badge-gold-bg)] text-[var(--ps-badge-gold-text)] font-semibold">
                  Predefined Packages: {enterprise.commerce.predefinedPackageSalesCount}
                </span>
                <span className="rounded-full px-3 py-1 bg-[var(--ps-badge-emerald-bg)] text-[var(--ps-badge-emerald-text)] font-semibold">
                  Custom Packages: {enterprise.commerce.customPackageSalesCount}
                </span>
              </div>
            </div>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--ps-border)] text-[var(--ps-text-secondary)]">
                  <th className="py-2 pr-3">Code</th>
                  <th className="py-2 pr-3">Item Name</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Units Sold</th>
                  <th className="py-2">Gross Amount (INR)</th>
                </tr>
              </thead>
              <tbody>
                {enterprise.commerce.byService.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-[var(--ps-text-muted)]">
                      No paid items recorded in this window.
                    </td>
                  </tr>
                ) : (
                  enterprise.commerce.byService.map((item) => (
                    <tr key={item.itemCode} className="border-b border-[var(--ps-border)]/50">
                      <td className="py-2.5 pr-3 font-mono text-[var(--ps-blue)]">{item.itemCode}</td>
                      <td className="py-2.5 pr-3 font-semibold text-[var(--ps-text-primary)]">
                        {item.itemName}
                      </td>
                      <td className="py-2.5 pr-3 capitalize">{item.itemType}</td>
                      <td className="py-2.5 pr-3">{item.unitsSold}</td>
                      <td className="py-2.5 font-semibold">{formatInr(item.grossAmountInr)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PATHWAYS, FACULTY & STAFF */}
      {tab === "operations" && enterprise && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="ps-card rounded-2xl p-6 space-y-3 overflow-x-auto">
              <h2 className="text-base font-semibold text-[var(--ps-text-primary)]">
                Pathway Completion by Country ({enterprise.pathways.totalAssigned} assigned)
              </h2>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--ps-border)] text-[var(--ps-text-secondary)]">
                    <th className="py-2 pr-3">Country</th>
                    <th className="py-2 pr-3">Students</th>
                    <th className="py-2 pr-3">Avg Progress</th>
                    <th className="py-2">Overdue Stages</th>
                  </tr>
                </thead>
                <tbody>
                  {enterprise.pathways.byCountry.map((pw) => (
                    <tr key={pw.countryCode} className="border-b border-[var(--ps-border)]/50">
                      <td className="py-2.5 pr-3 font-semibold text-[var(--ps-accent)]">
                        {pw.countryCode}
                      </td>
                      <td className="py-2.5 pr-3">{pw.students}</td>
                      <td className="py-2.5 pr-3">{pw.avgCompletionPercent}%</td>
                      <td className="py-2.5">{pw.overdueMilestones}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ps-card rounded-2xl p-6 space-y-3 overflow-x-auto">
              <h2 className="text-base font-semibold text-[var(--ps-text-primary)]">
                Employee Lead Conversion Performance
              </h2>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--ps-border)] text-[var(--ps-text-secondary)]">
                    <th className="py-2 pr-3">Employee</th>
                    <th className="py-2 pr-3">Assigned</th>
                    <th className="py-2 pr-3">Converted</th>
                    <th className="py-2">Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {enterprise.operations.employeePerformance.map((emp) => (
                    <tr key={emp.userId} className="border-b border-[var(--ps-border)]/50">
                      <td className="py-2.5 pr-3 font-semibold text-[var(--ps-text-primary)]">
                        {emp.fullName}
                      </td>
                      <td className="py-2.5 pr-3">{emp.assignedLeads}</td>
                      <td className="py-2.5 pr-3">{emp.convertedLeads}</td>
                      <td className="py-2.5 font-semibold text-[var(--ps-emerald)]">
                        {emp.conversionRatePercent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="ps-card rounded-2xl p-6 space-y-3 overflow-x-auto">
            <h2 className="text-base font-semibold text-[var(--ps-text-primary)]">
              Professor &amp; Mentor Performance Report
            </h2>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--ps-border)] text-[var(--ps-text-secondary)]">
                  <th className="py-2 pr-3">Faculty Member</th>
                  <th className="py-2 pr-3">Assigned Students</th>
                  <th className="py-2 pr-3">Scheduled</th>
                  <th className="py-2 pr-3">Completed</th>
                  <th className="py-2 pr-3">Published Reports</th>
                  <th className="py-2">Teaching Minutes</th>
                </tr>
              </thead>
              <tbody>
                {enterprise.operations.professorPerformance.map((prof) => (
                  <tr key={prof.userId} className="border-b border-[var(--ps-border)]/50">
                    <td className="py-2.5 pr-3 font-semibold text-[var(--ps-text-primary)]">
                      {prof.fullName}
                      <span className="block text-[10px] font-normal text-[var(--ps-text-secondary)]">
                        {prof.designation}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">{prof.assignedStudents}</td>
                    <td className="py-2.5 pr-3">{prof.scheduledCalls}</td>
                    <td className="py-2.5 pr-3">{prof.completedCalls}</td>
                    <td className="py-2.5 pr-3">{prof.publishedReports}</td>
                    <td className="py-2.5">{prof.totalTeachingMinutes} min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5 & 6: EXAM FUNNEL, READINESS & PSYCHOMETRICS */}
      {(tab === "attempts" || tab === "readiness" || tab === "results") && report && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ["Published Exams", String(report.publishedExamsCount)],
              ["Attempts Started", String(report.attemptsSummary.started)],
              ["Completion Rate", `${report.attemptsSummary.completionRatePercent}%`],
              [
                "Mean / Median Score",
                `${report.scoreStats.meanScorePercent}% / ${report.scoreStats.medianScorePercent}%`,
              ],
            ].map(([label, val]) => (
              <div key={label} className="ps-card rounded-2xl p-4">
                <p className="text-[var(--ps-text-secondary)]">{label}</p>
                <p className="mt-1.5 font-serif text-xl font-bold text-[var(--ps-text-primary)]">
                  {val}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="ps-card rounded-2xl p-6 space-y-3">
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                <BarChart3 className="h-5 w-5 text-[var(--ps-accent)]" />
                <span>Score Distribution ({report.scoreStats.evaluatedResults} evaluated)</span>
              </h2>
              {[
                ["< 50%", report.scoreStats.distribution.under50],
                ["50% – 59%", report.scoreStats.distribution.band50to59],
                ["60% – 69%", report.scoreStats.distribution.band60to69],
                ["70% – 79%", report.scoreStats.distribution.band70to79],
                ["80% +", report.scoreStats.distribution.band80plus],
              ].map(([band, count]) => {
                const denom = Math.max(1, report.scoreStats.evaluatedResults);
                const pct = Math.round(((count as number) / denom) * 100);
                return (
                  <div key={String(band)} className="space-y-1">
                    <div className="flex justify-between text-[var(--ps-text-secondary)]">
                      <span>{band}</span>
                      <span>
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--ps-surface-muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--ps-blue)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="ps-card rounded-2xl p-6 space-y-3">
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                <TrendingUp className="h-5 w-5 text-[var(--ps-blue)]" />
                <span>Subject Accuracy Across Cohorts</span>
              </h2>
              {report.subjectDifficulty.length === 0 ? (
                <p className="text-[var(--ps-text-secondary)]">
                  No scored examination submissions recorded yet.
                </p>
              ) : (
                report.subjectDifficulty.map((s) => (
                  <div key={s.label} className="space-y-1">
                    <div className="flex justify-between text-[var(--ps-text-secondary)]">
                      <span>{s.label}</span>
                      <span>
                        {s.correct}/{s.total} ({s.accuracyPercent}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--ps-surface-muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--ps-accent)]"
                        style={{ width: `${Math.max(3, s.accuracyPercent)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="ps-card rounded-2xl p-6 space-y-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
              <Activity className="h-5 w-5 text-[var(--ps-accent)]" />
              <span>Question Item Analysis ({report.questionPerformance.length})</span>
            </h2>
            {report.questionPerformance.length === 0 ? (
              <p className="text-[var(--ps-text-secondary)]">
                Item-level statistics appear after student submissions.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[var(--ps-border)] text-[11px] text-[var(--ps-text-secondary)] uppercase">
                      <th className="py-2 pr-3">Code</th>
                      <th className="py-2 pr-3">Subject / Topic</th>
                      <th className="py-2 pr-3">Attempts</th>
                      <th className="py-2 pr-3">Success %</th>
                      <th className="py-2">Review Flag</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ps-border)]/50">
                    {report.questionPerformance.slice(0, 25).map((q) => (
                      <tr key={q.questionCode}>
                        <td className="py-2 pr-3 font-mono font-semibold text-[var(--ps-accent)]">
                          {q.questionCode}
                        </td>
                        <td className="py-2 pr-3 text-[var(--ps-text-secondary)]">
                          {q.subject} · {q.topic}
                        </td>
                        <td className="py-2 pr-3 text-[var(--ps-text-primary)]">{q.attempts}</td>
                        <td className="py-2 pr-3 text-[var(--ps-blue)]">{q.successRatePercent}%</td>
                        <td className="py-2">
                          {q.requiresReview ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ps-badge-amber-bg)] px-2 py-0.5 text-[var(--ps-badge-amber-text)]">
                              <AlertTriangle className="h-3 w-3" /> Needs Review
                            </span>
                          ) : (
                            <span className="text-[var(--ps-text-muted)]">OK</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 7: INTERVENTION CENTRE */}
      {tab === "interventions" && (
        <div className="ps-card rounded-2xl p-6 text-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                <AlertTriangle className="h-5 w-5 text-[var(--ps-accent)]" />
                <span>Student Intervention Centre ({interventions.length})</span>
              </h2>
              <p className="mt-0.5 text-[var(--ps-text-secondary)]">
                Supportive outreach queue for low scores, timed-out attempts, document corrections,
                and missed study goals.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleScanInterventions()}
              className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              <span>Run Automated Scan</span>
            </button>
          </div>

          {scanResultMsg && (
            <p className="rounded-xl border border-[var(--ps-badge-emerald-border)] bg-[var(--ps-badge-emerald-bg)] px-4 py-2 text-[var(--ps-badge-emerald-text)]">
              {scanResultMsg}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5">
            {["all", "open", "in_progress", "resolved", "dismissed"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setIntStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 font-semibold capitalize ${
                  intStatusFilter === st ? "ps-btn-primary" : "ps-btn-secondary"
                }`}
              >
                {st.replace(/_/g, " ")}
              </button>
            ))}
          </div>

          {interventions.length === 0 ? (
            <p className="text-[var(--ps-text-secondary)]">
              No intervention tasks match the current filter.
            </p>
          ) : (
            <div className="space-y-3">
              {interventions.map((task) => (
                <div key={task._id} className="ps-card-muted rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="font-mono font-semibold text-[var(--ps-blue)]">
                          {task.studentId}
                        </code>
                        <strong className="text-sm text-[var(--ps-text-primary)]">
                          {task.studentName}
                        </strong>
                        <span className="rounded-full bg-[var(--ps-badge-gold-bg)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--ps-badge-gold-text)]">
                          {task.classification}
                        </span>
                      </div>
                      <p className="mt-1 text-[var(--ps-text-primary)]">{task.reason}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--ps-text-secondary)]">
                        Recommended Action: {task.recommendedAction}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={task.priority} />
                      <StatusBadge status={task.status} />
                    </div>
                  </div>

                  {task.followUps && task.followUps.length > 0 && (
                    <div className="space-y-1 border-t border-[var(--ps-border)] pt-2">
                      {task.followUps.slice(-3).map((fu, i) => (
                        <p key={fu._id ?? i} className="text-[11px] text-[var(--ps-text-secondary)]">
                          <strong className="text-[var(--ps-text-primary)]">{fu.authorName}:</strong>{" "}
                          {fu.note}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={followUpInputs[task._id] || ""}
                      onChange={(e) =>
                        setFollowUpInputs((prev) => ({ ...prev, [task._id]: e.target.value }))
                      }
                      placeholder="Add mentor follow-up note..."
                      className="ps-input flex-1 min-w-[200px] rounded-lg px-3 py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const note = followUpInputs[task._id]?.trim();
                        if (note) void handleUpdateIntervention(task._id, { followUpNote: note });
                      }}
                      className="ps-btn-secondary rounded-lg px-3 py-1.5 font-semibold"
                    >
                      Save Note
                    </button>
                    {task.status === "open" && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleUpdateIntervention(task._id, { status: "in_progress" })
                        }
                        className="ps-btn-primary rounded-lg px-3 py-1.5 font-semibold"
                      >
                        Start Progress
                      </button>
                    )}
                    {task.status !== "resolved" && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleUpdateIntervention(task._id, { status: "resolved" })
                        }
                        className="ps-btn-accent inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Resolve</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  return (
    <AdminPortalShell
      title="Reports & Analytics"
      subtitle="Executive BI, Residence vs Destination Intelligence, Financial P&L, Faculty Performance & Exports"
    >
      <Suspense fallback={<div className="text-xs text-[var(--ps-text-secondary)]">Loading reports...</div>}>
        <AnalyticsContent />
      </Suspense>
    </AdminPortalShell>
  );
}
