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

const EXPORT_TYPE_BY_TAB: Record<string, string> = {
  countries: "countries",
  finance: "pnl",
  operations: "professors",
};

const REPORT_TABS: ReadonlyArray<readonly [string, string]> = [
  ["bi", "Executive & Targets"],
  ["countries", "Country Intelligence"],
  ["finance", "Revenue, P&L & Commerce"],
  ["operations", "Pathways, Faculty & Staff"],
  ["attempts", "Exam Funnel & Readiness"],
  ["results", "Item Psychometrics"],
];

function formatInr(val: number): string {
  return `₹${val.toLocaleString("en-IN")}`;
}

function buildReportWindowParams(
  period: ReportPeriod,
  customStart: string,
  customEnd: string
): URLSearchParams {
  const qs = new URLSearchParams({ period });
  if (period === "custom" && customStart && customEnd) {
    qs.set("startDate", customStart);
    qs.set("endDate", customEnd);
  }
  return qs;
}

async function saveActiveDailyRegistrationTarget(nextTarget: number): Promise<void> {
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
}

async function downloadEnterpriseReportExport(params: {
  reportType: string;
  format: "csv" | "excel";
  period: ReportPeriod;
  customStart: string;
  customEnd: string;
}): Promise<void> {
  const { reportType, format, period, customStart, customEnd } = params;
  const qs = buildReportWindowParams(period, customStart, customEnd);
  qs.set("reportType", reportType);
  qs.set("format", format);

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
  a.download = `physiosphere-${reportType}-${period}.${format === "excel" ? "xls" : "csv"}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

async function fetchEnterpriseReport(
  period: ReportPeriod,
  customStart: string,
  customEnd: string
): Promise<EnterpriseReportData | null> {
  if (period === "custom" && (!customStart || !customEnd)) return null;
  try {
    const qs = buildReportWindowParams(period, customStart, customEnd);
    return await apiClient.get<EnterpriseReportData>(`/reports/enterprise?${qs.toString()}`);
  } catch {
    return null;
  }
}

async function fetchExamAnalyticsReport(cat: string): Promise<ExamAnalyticsData | null> {
  const qs = cat !== "ALL" ? `?examCategory=${encodeURIComponent(cat)}` : "";
  try {
    return await apiClient.get<ExamAnalyticsData>(`/analytics/examinations${qs}`);
  } catch {
    return null;
  }
}

async function fetchInterventionsList(statusFilter: string): Promise<InterventionRow[]> {
  const qs = statusFilter !== "all" ? `?status=${encodeURIComponent(statusFilter)}` : "";
  try {
    const res = await apiClient.get<{ interventions: InterventionRow[] }>(
      `/admin/interventions${qs}`
    );
    return res.interventions;
  } catch {
    return [];
  }
}

async function runDailyTargetUpdate(
  nextTarget: number
): Promise<{ ok: boolean; status: string }> {
  try {
    await saveActiveDailyRegistrationTarget(nextTarget);
    return { ok: true, status: `Saved active daily registration target: ${nextTarget}/day` };
  } catch (err) {
    return {
      ok: false,
      status:
        err instanceof ApiClientError ? err.message : "Could not update daily registration target.",
    };
  }
}

async function runEnterpriseExportDownload(params: {
  reportType: string;
  format: "csv" | "excel";
  period: ReportPeriod;
  customStart: string;
  customEnd: string;
}): Promise<{ kind: "ok" | "err"; text: string }> {
  try {
    await downloadEnterpriseReportExport(params);
    return {
      kind: "ok",
      text: `Downloaded ${params.reportType} (${params.period}) as ${params.format.toUpperCase()}.`,
    };
  } catch (err) {
    return {
      kind: "err",
      text: err instanceof Error ? err.message : "Could not export report.",
    };
  }
}

async function runInterventionScan(): Promise<{ ok: boolean; msg: string }> {
  try {
    const res = await apiClient.post<{ scannedCandidates: number; createdCount: number }>(
      "/admin/interventions/scan",
      {}
    );
    return {
      ok: true,
      msg: `Scanned ${res.scannedCandidates} signal(s) · created ${res.createdCount} new intervention task(s).`,
    };
  } catch (err) {
    return {
      ok: false,
      msg: err instanceof ApiClientError ? err.message : "Could not run scan.",
    };
  }
}

function BusinessTargetsCard({ enterprise }: { enterprise: EnterpriseReportData }) {
  const targetRows: Array<{ title: string; block: TargetBlock; isCurrency: boolean }> =
    enterprise.finance
      ? [
          {
            title: "Revenue (INR)",
            block: enterprise.finance.businessTargets.revenue,
            isCurrency: true,
          },
          {
            title: "Lead Acquisition",
            block: enterprise.finance.businessTargets.leads,
            isCurrency: false,
          },
          {
            title: "Student Registrations",
            block: enterprise.finance.businessTargets.registrations,
            isCurrency: false,
          },
          {
            title: "Consultations & Sessions",
            block: enterprise.finance.businessTargets.consultations,
            isCurrency: false,
          },
          {
            title: "Mock Exam Units",
            block: enterprise.finance.businessTargets.mockExamSales,
            isCurrency: false,
          },
          {
            title: "Package Sales",
            block: enterprise.finance.businessTargets.packageSales,
            isCurrency: false,
          },
        ]
      : [];

  return (
    <div className="ps-card rounded-2xl p-6 space-y-4 lg:col-span-7">
      <h2 className="flex items-center gap-2 text-base font-semibold text-(--ps-text-primary)">
        <TrendingUp className="h-5 w-5 text-(--ps-accent)" />
        <span>Business Target Attainment ({enterprise.window.days}d window)</span>
      </h2>
      {enterprise.financeRestricted || !enterprise.finance ? (
        <p className="text-(--ps-text-secondary)">
          Financial target ratios require Finance or Revenue Analytics permissions.
        </p>
      ) : (
        <div className="space-y-3">
          {targetRows.map(({ title, block, isCurrency }) => (
            <div key={title} className="space-y-1">
              <div className="flex justify-between text-(--ps-text-primary) font-medium">
                <span>{title}</span>
                <span>
                  {isCurrency ? formatInr(block.actual) : block.actual} /{" "}
                  {isCurrency ? formatInr(block.target) : block.target} (
                  {block.achievementPercent}%)
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-(--ps-surface-muted)">
                <div
                  className="h-full rounded-full bg-(--ps-accent)"
                  style={{
                    width: `${Math.min(100, Math.max(2, block.achievementPercent))}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MarketingRegistrationKpisCard({
  kpis,
  dailyTargetValue,
  savingDailyTarget,
  dailyTargetStatus,
  onDailyTargetChange,
  onSaveDailyTarget,
}: {
  kpis: NonNullable<EnterpriseReportData["marketingRegistrationKpis"]>;
  dailyTargetValue: number;
  savingDailyTarget: boolean;
  dailyTargetStatus: string | null;
  onDailyTargetChange: (val: number) => void;
  onSaveDailyTarget: (val: number) => void;
}) {
  const targetPresets: Array<{ label: string; value: number }> = [
    { label: "Initial (50)", value: kpis.dailyTargets.initial },
    { label: "Growth (100)", value: kpis.dailyTargets.growth },
    { label: "Advanced (300)", value: kpis.dailyTargets.advanced },
  ];

  const metricCards: Array<{ label: string; value: string | number }> = [
    {
      label: "Today's Free Regs",
      value: `${kpis.todayRegistrations} / ${kpis.dailyTargets.activeTarget}`,
    },
    { label: "Weekly Registrations", value: kpis.weeklyRegistrations },
    { label: "Monthly Registrations", value: kpis.monthlyRegistrations },
    { label: "Organic Registrations", value: kpis.organicRegistrations },
    {
      label: "Verified Regs (%)",
      value: `${kpis.verifiedRegistrations} (${kpis.registrationConversionRatePercent}%)`,
    },
    {
      label: "Universe Views / CTA Clicks",
      value: `${kpis.registrationUniverseViews} / ${kpis.registrationUniverseCtaClicks}`,
    },
    {
      label: "Universe Regs (Conv %)",
      value: `${kpis.registrationUniverseRegistrations} (${kpis.registrationUniverseConversionRatePercent}%)`,
    },
    { label: "Lead-to-Reg Rate", value: `${kpis.leadToRegistrationRatePercent}%` },
    { label: "Reg-to-Paid Rate", value: `${kpis.registrationToPaidConversionRatePercent}%` },
    { label: "Consult Conversions", value: kpis.newStudentConsultationConversions },
  ];

  return (
    <div className="ps-card rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-(--ps-text-primary)">
            <BarChart3 className="h-5 w-5 text-(--ps-accent)" />
            <span>Free Student Registration &amp; Registration Universe KPIs</span>
          </h2>
          <p className="mt-1 text-xs text-(--ps-text-secondary)">
            Real-time organic, Registration Universe funnel, and conversion telemetry (targets are editable business objectives: Initial 50, Growth 100, Advanced 300/day).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {targetPresets.map(({ label, value }) => (
            <button
              key={label}
              type="button"
              disabled={savingDailyTarget}
              onClick={() => onSaveDailyTarget(value)}
              className={`rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                dailyTargetValue === value
                  ? "border-(--ps-accent) bg-(--ps-accent-soft) text-(--ps-accent)"
                  : "border-(--ps-border) text-(--ps-text-secondary) hover:text-(--ps-text-primary)"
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
            onChange={(e) => onDailyTargetChange(Math.max(1, Number(e.target.value) || 1))}
            className="ps-input w-20 rounded-xl px-2.5 py-1.5 text-xs"
          />
          <button
            type="button"
            disabled={savingDailyTarget}
            onClick={() => onSaveDailyTarget(dailyTargetValue)}
            className="ps-btn-accent rounded-xl px-3 py-1.5 text-[11px] font-semibold"
          >
            {savingDailyTarget ? "Saving..." : "Set Target"}
          </button>
        </div>
      </div>

      {dailyTargetStatus && (
        <p className="text-[11px] font-semibold text-(--ps-emerald)">{dailyTargetStatus}</p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {metricCards.map(({ label, value }) => (
          <div key={label} className="ps-card-muted rounded-xl p-3">
            <p className="text-[10px] font-medium text-(--ps-text-secondary) uppercase">{label}</p>
            <p className="mt-1 font-serif text-lg font-bold text-(--ps-text-primary)">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="ps-card-muted rounded-xl p-3.5 space-y-2">
          <p className="text-[11px] font-semibold text-(--ps-text-primary)">
            Registrations by Country Interest
          </p>
          {kpis.registrationsByCountryInterest.length === 0 ? (
            <p className="text-(--ps-text-muted)">No registrations in window.</p>
          ) : (
            kpis.registrationsByCountryInterest.slice(0, 6).map((c) => (
              <div key={c.countryCode} className="flex justify-between">
                <span>{c.countryCode}</span>
                <strong>{c.count}</strong>
              </div>
            ))
          )}
        </div>

        <div className="ps-card-muted rounded-xl p-3.5 space-y-2">
          <p className="text-[11px] font-semibold text-(--ps-text-primary)">
            Registrations by Originating Page
          </p>
          {kpis.registrationsByOriginatingPage.length === 0 ? (
            <p className="text-(--ps-text-muted)">No attributed pages yet.</p>
          ) : (
            kpis.registrationsByOriginatingPage.slice(0, 6).map((p) => (
              <div key={p.originatingPage} className="flex justify-between gap-2">
                <span className="truncate font-mono">{p.originatingPage}</span>
                <strong>{p.count}</strong>
              </div>
            ))
          )}
        </div>

        <div className="ps-card-muted rounded-xl p-3.5 space-y-2">
          <p className="text-[11px] font-semibold text-(--ps-text-primary)">
            Most Explored Service Spheres
          </p>
          {kpis.mostExploredServiceSpheres.length === 0 ? (
            <p className="text-(--ps-text-muted)">No sphere interactions recorded.</p>
          ) : (
            kpis.mostExploredServiceSpheres.slice(0, 6).map((s) => (
              <div key={s.sphereKey} className="flex justify-between gap-2">
                <span className="capitalize">{s.sphereKey.replace(/_/g, " ")}</span>
                <strong>{s.eventCount}</strong>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ExecutiveBiTab({
  enterprise,
  showDefinitions,
  onToggleDefinitions,
  dailyTargetValue,
  savingDailyTarget,
  dailyTargetStatus,
  onDailyTargetChange,
  onSaveDailyTarget,
}: {
  enterprise: EnterpriseReportData;
  showDefinitions: boolean;
  onToggleDefinitions: () => void;
  dailyTargetValue: number;
  savingDailyTarget: boolean;
  dailyTargetStatus: string | null;
  onDailyTargetChange: (val: number) => void;
  onSaveDailyTarget: (val: number) => void;
}) {
  const executiveCards: Array<{ label: string; value: string }> = [
    {
      label: "Unique Leads / Enquiries",
      value: `${enterprise.executive.totalLeads} / ${enterprise.executive.totalEnquiries ?? enterprise.executive.totalLeads}`,
    },
    {
      label: "Website / Google Organic",
      value: `${enterprise.executive.websiteLeads} / ${enterprise.executive.googleSearchLeads ?? 0}`,
    },
    {
      label: "Registered From Leads",
      value: `${enterprise.executive.registeredLeads ?? 0} (${enterprise.executive.leadToRegistrationRatePercent ?? 0}%)`,
    },
    {
      label: "Converted Leads",
      value: `${enterprise.executive.convertedLeads} (${enterprise.executive.leadConversionRatePercent}%)`,
    },
    {
      label: "Registered / Paid Students",
      value: `${enterprise.executive.studentRegistrations} / ${enterprise.executive.paidStudents}`,
    },
  ];

  return (
    <div className="space-y-6 text-xs">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
        {executiveCards.map(({ label, value }) => (
          <div key={label} className="ps-card rounded-2xl p-4">
            <p className="text-[11px] font-medium text-(--ps-text-secondary) uppercase">{label}</p>
            <p className="mt-1.5 font-serif text-2xl font-bold text-(--ps-text-primary)">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <BusinessTargetsCard enterprise={enterprise} />

        <div className="ps-card rounded-2xl p-6 space-y-3 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-base font-semibold text-(--ps-text-primary)">
            <Users className="h-5 w-5 text-(--ps-blue)" />
            <span>Lead Source Performance</span>
          </h2>
          {enterprise.leadSources.length === 0 ? (
            <p className="text-(--ps-text-secondary)">No leads recorded in this date range.</p>
          ) : (
            <div className="space-y-2">
              {enterprise.leadSources.map((ls) => (
                <div
                  key={ls.source}
                  className="ps-card-muted flex items-center justify-between rounded-xl px-3.5 py-2.5"
                >
                  <span className="font-semibold capitalize text-(--ps-text-primary)">
                    {ls.source.replace(/_/g, " ")}
                  </span>
                  <span className="text-(--ps-text-secondary)">
                    {ls.totalLeads} leads · {ls.convertedLeads} converted ({ls.conversionRatePercent}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {enterprise.marketingRegistrationKpis && (
        <MarketingRegistrationKpisCard
          kpis={enterprise.marketingRegistrationKpis}
          dailyTargetValue={dailyTargetValue}
          savingDailyTarget={savingDailyTarget}
          dailyTargetStatus={dailyTargetStatus}
          onDailyTargetChange={onDailyTargetChange}
          onSaveDailyTarget={onSaveDailyTarget}
        />
      )}

      <div className="ps-card rounded-2xl p-5 space-y-3">
        <button
          type="button"
          onClick={onToggleDefinitions}
          className="flex w-full items-center justify-between font-semibold text-(--ps-text-primary)"
        >
          <span className="flex items-center gap-2">
            <Info className="h-4 w-4 text-(--ps-blue)" />
            Metric Calculation &amp; Database Source Definitions (
            {enterprise.metricDefinitions.length})
          </span>
          <span className="text-(--ps-blue)">{showDefinitions ? "Hide" : "Show Formulas"}</span>
        </button>
        {showDefinitions && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 pt-2">
            {enterprise.metricDefinitions.map((m) => (
              <div key={m.metric} className="ps-card-muted rounded-xl p-3 space-y-1">
                <strong className="text-(--ps-text-primary)">{m.metric}</strong>
                <p className="text-(--ps-text-secondary)">{m.formula}</p>
                <p className="text-[10px] font-mono text-(--ps-blue)">{m.source}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CountryIntelligenceTab({ enterprise }: { enterprise: EnterpriseReportData }) {
  return (
    <div className="space-y-6 text-xs">
      <div className="ps-card-muted flex items-center gap-2 rounded-2xl px-4 py-3 text-(--ps-text-primary)">
        <Globe2 className="h-4 w-4 shrink-0 text-(--ps-accent)" />
        <span>{enterprise.countries.separationNotice}</span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="ps-card rounded-2xl p-6 space-y-3 overflow-x-auto">
          <h2 className="text-base font-semibold text-(--ps-text-primary)">
            By Student Country of Residence
          </h2>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-(--ps-border) text-(--ps-text-secondary)">
                <th className="py-2 pr-3">Residence Country</th>
                <th className="py-2 pr-3">Registered</th>
                <th className="py-2 pr-3">Email Verified</th>
                <th className="py-2">Paid Students</th>
              </tr>
            </thead>
            <tbody>
              {enterprise.countries.byResidenceCountry.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-4 text-(--ps-text-muted)">
                    No student registrations in selected period.
                  </td>
                </tr>
              ) : (
                enterprise.countries.byResidenceCountry.map((row) => (
                  <tr key={row.country} className="border-b border-(--ps-border)/50">
                    <td className="py-2.5 pr-3 font-semibold text-(--ps-text-primary)">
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
          <h2 className="text-base font-semibold text-(--ps-text-primary)">
            By Selected Career Destination
          </h2>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-(--ps-border) text-(--ps-text-secondary)">
                <th className="py-2 pr-3">Destination</th>
                <th className="py-2 pr-3">Students</th>
                <th className="py-2 pr-3">Paid Orders</th>
                <th className="py-2">Gross Revenue</th>
              </tr>
            </thead>
            <tbody>
              {enterprise.countries.bySelectedDestination.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-4 text-(--ps-text-muted)">
                    No destination activity in selected period.
                  </td>
                </tr>
              ) : (
                enterprise.countries.bySelectedDestination.map((row) => (
                  <tr key={row.destinationCode} className="border-b border-(--ps-border)/50">
                    <td className="py-2.5 pr-3 font-semibold text-(--ps-accent)">
                      {row.destinationCode}
                    </td>
                    <td className="py-2.5 pr-3">{row.students}</td>
                    <td className="py-2.5 pr-3">{row.paidOrders}</td>
                    <td className="py-2.5 font-semibold text-(--ps-text-primary)">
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
  );
}

function FinanceCommerceTab({ enterprise }: { enterprise: EnterpriseReportData }) {
  const financeCards: Array<{ label: string; value: string }> = enterprise.finance
    ? [
        { label: "Gross Collections", value: formatInr(enterprise.finance.grossCollectionsInr) },
        {
          label: "Refunds Processed",
          value: `${formatInr(enterprise.finance.refundsInr)} (${enterprise.finance.refundCount})`,
        },
        { label: "Net Collections", value: formatInr(enterprise.finance.netCollectionsInr) },
        {
          label: "Taxes & Discounts",
          value: `${formatInr(enterprise.finance.taxesInr)} / ${formatInr(enterprise.finance.discountsInr)}`,
        },
        { label: "Gateway Charges", value: formatInr(enterprise.finance.gatewayFeesInr) },
        { label: "Operating Expenses", value: formatInr(enterprise.finance.operatingExpensesInr) },
        {
          label: "Est. Operating Profit",
          value: formatInr(enterprise.finance.estimatedOperatingProfitInr),
        },
        {
          label: "Outstanding Receivables",
          value: formatInr(enterprise.finance.outstandingReceivablesInr),
        },
      ]
    : [];

  return (
    <div className="space-y-6 text-xs">
      {enterprise.financeRestricted || !enterprise.finance ? (
        <div className="ps-card rounded-2xl p-6 flex items-center gap-3 text-(--ps-badge-amber-text)">
          <ShieldAlert className="h-5 w-5" />
          <span>
            Financial &amp; Profit-and-Loss figures are restricted by RBAC (requires Finance or
            Revenue Analytics permission).
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {financeCards.map(({ label, value }) => (
            <div key={label} className="ps-card rounded-2xl p-4">
              <p className="text-[11px] font-medium text-(--ps-text-secondary) uppercase">
                {label}
              </p>
              <p className="mt-1.5 font-serif text-xl font-bold text-(--ps-text-primary)">
                {value}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="ps-card rounded-2xl p-6 space-y-4 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-(--ps-text-primary)">
            Service, Package &amp; Mock Examination Sales ({enterprise.commerce.totalPaidOrders} paid orders)
          </h2>
          <div className="flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-full px-3 py-1 bg-(--ps-badge-blue-bg) text-(--ps-badge-blue-text) font-semibold">
              Mock Exams: {enterprise.commerce.mockExamSalesCount}
            </span>
            <span className="rounded-full px-3 py-1 bg-(--ps-badge-gold-bg) text-(--ps-badge-gold-text) font-semibold">
              Predefined Packages: {enterprise.commerce.predefinedPackageSalesCount}
            </span>
            <span className="rounded-full px-3 py-1 bg-(--ps-badge-emerald-bg) text-(--ps-badge-emerald-text) font-semibold">
              Custom Packages: {enterprise.commerce.customPackageSalesCount}
            </span>
          </div>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-(--ps-border) text-(--ps-text-secondary)">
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
                <td colSpan={5} className="py-4 text-(--ps-text-muted)">
                  No paid items recorded in this window.
                </td>
              </tr>
            ) : (
              enterprise.commerce.byService.map((item) => (
                <tr key={item.itemCode} className="border-b border-(--ps-border)/50">
                  <td className="py-2.5 pr-3 font-mono text-(--ps-blue)">{item.itemCode}</td>
                  <td className="py-2.5 pr-3 font-semibold text-(--ps-text-primary)">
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
  );
}

function OperationsFacultyTab({ enterprise }: { enterprise: EnterpriseReportData }) {
  return (
    <div className="space-y-6 text-xs">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="ps-card rounded-2xl p-6 space-y-3 overflow-x-auto">
          <h2 className="text-base font-semibold text-(--ps-text-primary)">
            Pathway Completion by Country ({enterprise.pathways.totalAssigned} assigned)
          </h2>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-(--ps-border) text-(--ps-text-secondary)">
                <th className="py-2 pr-3">Country</th>
                <th className="py-2 pr-3">Students</th>
                <th className="py-2 pr-3">Avg Progress</th>
                <th className="py-2">Overdue Stages</th>
              </tr>
            </thead>
            <tbody>
              {enterprise.pathways.byCountry.map((pw) => (
                <tr key={pw.countryCode} className="border-b border-(--ps-border)/50">
                  <td className="py-2.5 pr-3 font-semibold text-(--ps-accent)">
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
          <h2 className="text-base font-semibold text-(--ps-text-primary)">
            Employee Lead Conversion Performance
          </h2>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-(--ps-border) text-(--ps-text-secondary)">
                <th className="py-2 pr-3">Employee</th>
                <th className="py-2 pr-3">Assigned</th>
                <th className="py-2 pr-3">Converted</th>
                <th className="py-2">Rate</th>
              </tr>
            </thead>
            <tbody>
              {enterprise.operations.employeePerformance.map((emp) => (
                <tr key={emp.userId} className="border-b border-(--ps-border)/50">
                  <td className="py-2.5 pr-3 font-semibold text-(--ps-text-primary)">
                    {emp.fullName}
                  </td>
                  <td className="py-2.5 pr-3">{emp.assignedLeads}</td>
                  <td className="py-2.5 pr-3">{emp.convertedLeads}</td>
                  <td className="py-2.5 font-semibold text-(--ps-emerald)">
                    {emp.conversionRatePercent}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="ps-card rounded-2xl p-6 space-y-3 overflow-x-auto">
        <h2 className="text-base font-semibold text-(--ps-text-primary)">
          Professor &amp; Mentor Performance Report
        </h2>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-(--ps-border) text-(--ps-text-secondary)">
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
              <tr key={prof.userId} className="border-b border-(--ps-border)/50">
                <td className="py-2.5 pr-3 font-semibold text-(--ps-text-primary)">
                  {prof.fullName}
                  <span className="block text-[10px] font-normal text-(--ps-text-secondary)">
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
  );
}

function ExamAnalyticsTab({ report }: { report: ExamAnalyticsData }) {
  const kpiCards: Array<{ label: string; value: string }> = [
    { label: "Published Exams", value: String(report.publishedExamsCount) },
    { label: "Attempts Started", value: String(report.attemptsSummary.started) },
    { label: "Completion Rate", value: `${report.attemptsSummary.completionRatePercent}%` },
    {
      label: "Mean / Median Score",
      value: `${report.scoreStats.meanScorePercent}% / ${report.scoreStats.medianScorePercent}%`,
    },
  ];

  const distributionBands: Array<{ band: string; count: number }> = [
    { band: "< 50%", count: report.scoreStats.distribution.under50 },
    { band: "50% – 59%", count: report.scoreStats.distribution.band50to59 },
    { band: "60% – 69%", count: report.scoreStats.distribution.band60to69 },
    { band: "70% – 79%", count: report.scoreStats.distribution.band70to79 },
    { band: "80% +", count: report.scoreStats.distribution.band80plus },
  ];

  return (
    <div className="space-y-6 text-xs">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {kpiCards.map(({ label, value }) => (
          <div key={label} className="ps-card rounded-2xl p-4">
            <p className="text-(--ps-text-secondary)">{label}</p>
            <p className="mt-1.5 font-serif text-xl font-bold text-(--ps-text-primary)">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="ps-card rounded-2xl p-6 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-(--ps-text-primary)">
            <BarChart3 className="h-5 w-5 text-(--ps-accent)" />
            <span>Score Distribution ({report.scoreStats.evaluatedResults} evaluated)</span>
          </h2>
          {distributionBands.map(({ band, count }) => {
            const denom = Math.max(1, report.scoreStats.evaluatedResults);
            const pct = Math.round((count / denom) * 100);
            return (
              <div key={band} className="space-y-1">
                <div className="flex justify-between text-(--ps-text-secondary)">
                  <span>{band}</span>
                  <span>
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-(--ps-surface-muted)">
                  <div className="h-full rounded-full bg-(--ps-blue)" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="ps-card rounded-2xl p-6 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-(--ps-text-primary)">
            <TrendingUp className="h-5 w-5 text-(--ps-blue)" />
            <span>Subject Accuracy Across Cohorts</span>
          </h2>
          {report.subjectDifficulty.length === 0 ? (
            <p className="text-(--ps-text-secondary)">
              No scored examination submissions recorded yet.
            </p>
          ) : (
            report.subjectDifficulty.map((s) => (
              <div key={s.label} className="space-y-1">
                <div className="flex justify-between text-(--ps-text-secondary)">
                  <span>{s.label}</span>
                  <span>
                    {s.correct}/{s.total} ({s.accuracyPercent}%)
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-(--ps-surface-muted)">
                  <div
                    className="h-full rounded-full bg-(--ps-accent)"
                    style={{ width: `${Math.max(3, s.accuracyPercent)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="ps-card rounded-2xl p-6 space-y-3">
        <h2 className="flex items-center gap-2 text-base font-semibold text-(--ps-text-primary)">
          <Activity className="h-5 w-5 text-(--ps-accent)" />
          <span>Question Item Analysis ({report.questionPerformance.length})</span>
        </h2>
        {report.questionPerformance.length === 0 ? (
          <p className="text-(--ps-text-secondary)">
            Item-level statistics appear after student submissions.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-(--ps-border) text-[11px] text-(--ps-text-secondary) uppercase">
                  <th className="py-2 pr-3">Code</th>
                  <th className="py-2 pr-3">Subject / Topic</th>
                  <th className="py-2 pr-3">Attempts</th>
                  <th className="py-2 pr-3">Success %</th>
                  <th className="py-2">Review Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--ps-border)/50">
                {report.questionPerformance.slice(0, 25).map((q) => (
                  <tr key={q.questionCode}>
                    <td className="py-2 pr-3 font-mono font-semibold text-(--ps-accent)">
                      {q.questionCode}
                    </td>
                    <td className="py-2 pr-3 text-(--ps-text-secondary)">
                      {q.subject} · {q.topic}
                    </td>
                    <td className="py-2 pr-3 text-(--ps-text-primary)">{q.attempts}</td>
                    <td className="py-2 pr-3 text-(--ps-blue)">{q.successRatePercent}%</td>
                    <td className="py-2">
                      {q.requiresReview ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-(--ps-badge-amber-bg) px-2 py-0.5 text-(--ps-badge-amber-text)">
                          <AlertTriangle className="h-3 w-3" /> Needs Review
                        </span>
                      ) : (
                        <span className="text-(--ps-text-muted)">OK</span>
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
  );
}

function InterventionTaskCard({
  task,
  followUpDraft,
  onFollowUpDraftChange,
  onUpdateIntervention,
}: {
  task: InterventionRow;
  followUpDraft: string;
  onFollowUpDraftChange: (value: string) => void;
  onUpdateIntervention: (id: string, updates: { status?: string; followUpNote?: string }) => void;
}) {
  return (
    <div className="ps-card-muted rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <code className="font-mono font-semibold text-(--ps-blue)">{task.studentId}</code>
            <strong className="text-sm text-(--ps-text-primary)">{task.studentName}</strong>
            <span className="rounded-full bg-(--ps-badge-gold-bg) px-2.5 py-0.5 text-[10px] font-semibold text-(--ps-badge-gold-text)">
              {task.classification}
            </span>
          </div>
          <p className="mt-1 text-(--ps-text-primary)">{task.reason}</p>
          <p className="mt-0.5 text-[11px] text-(--ps-text-secondary)">
            Recommended Action: {task.recommendedAction}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={task.priority} />
          <StatusBadge status={task.status} />
        </div>
      </div>

      {task.followUps && task.followUps.length > 0 && (
        <div className="space-y-1 border-t border-(--ps-border) pt-2">
          {task.followUps.slice(-3).map((fu) => (
            <p
              key={fu._id ?? `${fu.createdAt}-${fu.authorName}`}
              className="text-[11px] text-(--ps-text-secondary)"
            >
              <strong className="text-(--ps-text-primary)">{fu.authorName}:</strong> {fu.note}
            </p>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <input
          type="text"
          value={followUpDraft}
          onChange={(e) => onFollowUpDraftChange(e.target.value)}
          placeholder="Add mentor follow-up note..."
          className="ps-input flex-1 min-w-50 rounded-lg px-3 py-1.5"
        />
        <button
          type="button"
          onClick={() => {
            const note = followUpDraft.trim();
            if (note) onUpdateIntervention(task._id, { followUpNote: note });
          }}
          className="ps-btn-secondary rounded-lg px-3 py-1.5 font-semibold"
        >
          Save Note
        </button>
        {task.status === "open" && (
          <button
            type="button"
            onClick={() => onUpdateIntervention(task._id, { status: "in_progress" })}
            className="ps-btn-primary rounded-lg px-3 py-1.5 font-semibold"
          >
            Start Progress
          </button>
        )}
        {task.status !== "resolved" && (
          <button
            type="button"
            onClick={() => onUpdateIntervention(task._id, { status: "resolved" })}
            className="ps-btn-accent inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Resolve</span>
          </button>
        )}
      </div>
    </div>
  );
}

function InterventionsTab({
  interventions,
  intStatusFilter,
  onStatusFilterChange,
  scanResultMsg,
  onScanInterventions,
  followUpInputs,
  onFollowUpInputChange,
  onUpdateIntervention,
}: {
  interventions: InterventionRow[];
  intStatusFilter: string;
  onStatusFilterChange: (nextStatus: string) => void;
  scanResultMsg: string | null;
  onScanInterventions: () => void;
  followUpInputs: Record<string, string>;
  onFollowUpInputChange: (id: string, value: string) => void;
  onUpdateIntervention: (id: string, updates: { status?: string; followUpNote?: string }) => void;
}) {
  return (
    <div className="ps-card rounded-2xl p-6 text-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-(--ps-text-primary)">
            <AlertTriangle className="h-5 w-5 text-(--ps-accent)" />
            <span>Student Intervention Centre ({interventions.length})</span>
          </h2>
          <p className="mt-0.5 text-(--ps-text-secondary)">
            Supportive outreach queue for low scores, timed-out attempts, document corrections, and missed study goals.
          </p>
        </div>
        <button
          type="button"
          onClick={onScanInterventions}
          className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
        >
          <RefreshCcw className="h-3.5 w-3.5" />
          <span>Run Automated Scan</span>
        </button>
      </div>

      {scanResultMsg && (
        <p className="rounded-xl border border-(--ps-badge-emerald-border) bg-(--ps-badge-emerald-bg) px-4 py-2 text-(--ps-badge-emerald-text)">
          {scanResultMsg}
        </p>
      )}

      <div className="flex flex-wrap gap-1.5">
        {["all", "open", "in_progress", "resolved", "dismissed"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => onStatusFilterChange(st)}
            className={`rounded-lg px-3 py-1.5 font-semibold capitalize ${
              intStatusFilter === st ? "ps-btn-primary" : "ps-btn-secondary"
            }`}
          >
            {st.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {interventions.length === 0 ? (
        <p className="text-(--ps-text-secondary)">
          No intervention tasks match the current filter.
        </p>
      ) : (
        <div className="space-y-3">
          {interventions.map((task) => (
            <InterventionTaskCard
              key={task._id}
              task={task}
              followUpDraft={followUpInputs[task._id] || ""}
              onFollowUpDraftChange={(val) => onFollowUpInputChange(task._id, val)}
              onUpdateIntervention={onUpdateIntervention}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function AnalyticsToolbar({
  period,
  customStart,
  customEnd,
  exportMsg,
  onPeriodChange,
  onCustomStartChange,
  onCustomEndChange,
  onDownloadExport,
}: {
  period: ReportPeriod;
  customStart: string;
  customEnd: string;
  exportMsg: { kind: "ok" | "err"; text: string } | null;
  onPeriodChange: (period: ReportPeriod) => void;
  onCustomStartChange: (value: string) => void;
  onCustomEndChange: (value: string) => void;
  onDownloadExport: (format: "csv" | "excel") => void;
}) {
  return (
    <div className="ps-card rounded-2xl p-4 text-xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["daily", "weekly", "monthly", "quarterly", "yearly", "custom"] as ReportPeriod[]).map(
            (p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPeriodChange(p)}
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
                onChange={(e) => onCustomStartChange(e.target.value)}
                className="ps-input rounded-lg px-2.5 py-1"
              />
              <span className="text-(--ps-text-muted)">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => onCustomEndChange(e.target.value)}
                className="ps-input rounded-lg px-2.5 py-1"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onDownloadExport("csv")}
            className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-semibold"
          >
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
          <button
            type="button"
            onClick={() => onDownloadExport("excel")}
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
              exportMsg.kind === "ok" ? "var(--ps-badge-emerald-bg)" : "var(--ps-badge-rose-bg)",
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
  );
}

function AnalyticsTabBar({
  tab,
  interventionsCount,
  showCategoryFilter,
  category,
  onTabChange,
  onCategoryChange,
}: {
  tab: string;
  interventionsCount: number;
  showCategoryFilter: boolean;
  category: string;
  onTabChange: (nextTab: string) => void;
  onCategoryChange: (nextCategory: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-2 text-xs">
        {[...REPORT_TABS, ["interventions", `Interventions (${interventionsCount})`] as const].map(
          ([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => onTabChange(k)}
              className={`rounded-xl px-3.5 py-2 font-semibold transition-colors ${
                tab === k ? "ps-btn-primary" : "ps-btn-secondary"
              }`}
            >
              {label}
            </button>
          )
        )}
      </div>

      {showCategoryFilter && (
        <select
          aria-label="Filter analytics by examination"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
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
  );
}

function AnalyticsTabPanel({
  tab,
  showCategoryFilter,
  enterprise,
  report,
  interventions,
  intStatusFilter,
  scanResultMsg,
  showDefinitions,
  dailyTargetValue,
  savingDailyTarget,
  dailyTargetStatus,
  followUpInputs,
  onToggleDefinitions,
  onDailyTargetChange,
  onSaveDailyTarget,
  onStatusFilterChange,
  onScanInterventions,
  onFollowUpInputChange,
  onUpdateIntervention,
}: {
  tab: string;
  showCategoryFilter: boolean;
  enterprise: EnterpriseReportData | null;
  report: ExamAnalyticsData | null;
  interventions: InterventionRow[];
  intStatusFilter: string;
  scanResultMsg: string | null;
  showDefinitions: boolean;
  dailyTargetValue: number;
  savingDailyTarget: boolean;
  dailyTargetStatus: string | null;
  followUpInputs: Record<string, string>;
  onToggleDefinitions: () => void;
  onDailyTargetChange: (val: number) => void;
  onSaveDailyTarget: (val: number) => void;
  onStatusFilterChange: (nextStatus: string) => void;
  onScanInterventions: () => void;
  onFollowUpInputChange: (id: string, value: string) => void;
  onUpdateIntervention: (id: string, updates: { status?: string; followUpNote?: string }) => void;
}) {
  if (tab === "bi" && enterprise) {
    return (
      <ExecutiveBiTab
        enterprise={enterprise}
        showDefinitions={showDefinitions}
        onToggleDefinitions={onToggleDefinitions}
        dailyTargetValue={dailyTargetValue}
        savingDailyTarget={savingDailyTarget}
        dailyTargetStatus={dailyTargetStatus}
        onDailyTargetChange={onDailyTargetChange}
        onSaveDailyTarget={onSaveDailyTarget}
      />
    );
  }
  if (tab === "countries" && enterprise) return <CountryIntelligenceTab enterprise={enterprise} />;
  if (tab === "finance" && enterprise) return <FinanceCommerceTab enterprise={enterprise} />;
  if (tab === "operations" && enterprise) return <OperationsFacultyTab enterprise={enterprise} />;
  if (showCategoryFilter && report) return <ExamAnalyticsTab report={report} />;
  if (tab === "interventions") {
    return (
      <InterventionsTab
        interventions={interventions}
        intStatusFilter={intStatusFilter}
        onStatusFilterChange={onStatusFilterChange}
        scanResultMsg={scanResultMsg}
        onScanInterventions={onScanInterventions}
        followUpInputs={followUpInputs}
        onFollowUpInputChange={onFollowUpInputChange}
        onUpdateIntervention={onUpdateIntervention}
      />
    );
  }
  return null;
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

  const loadEnterprise = useCallback(async () => {
    const data = await fetchEnterpriseReport(period, customStart, customEnd);
    setEnterprise(data);
    const activeTarget = data?.marketingRegistrationKpis?.dailyTargets?.activeTarget;
    if (activeTarget) setDailyTargetValue(activeTarget);
  }, [period, customStart, customEnd]);

  const loadAnalytics = useCallback(async (cat: string) => {
    setReport(await fetchExamAnalyticsReport(cat));
  }, []);

  const loadInterventions = useCallback(async () => {
    setInterventions(await fetchInterventionsList(intStatusFilter));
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
    const result = await runDailyTargetUpdate(nextTarget);
    setDailyTargetStatus(result.status);
    if (result.ok) {
      setDailyTargetValue(nextTarget);
      void loadEnterprise();
    }
    setSavingDailyTarget(false);
  };

  const activeExportType = EXPORT_TYPE_BY_TAB[tab] ?? "executive";

  const handleDownloadExport = async (format: "csv" | "excel") => {
    setExportMsg(null);
    setExportMsg(
      await runEnterpriseExportDownload({
        reportType: activeExportType,
        format,
        period,
        customStart,
        customEnd,
      })
    );
  };

  const handleScanInterventions = async () => {
    setScanResultMsg(null);
    const result = await runInterventionScan();
    if (result.ok) {
      setScanResultMsg(result.msg);
      await loadInterventions();
      return;
    }
    setExportMsg({ kind: "err", text: result.msg });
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

  const showCategoryFilter = tab === "attempts" || tab === "results" || tab === "readiness";

  return (
    <div className="space-y-6">
      <AnalyticsToolbar
        period={period}
        customStart={customStart}
        customEnd={customEnd}
        exportMsg={exportMsg}
        onPeriodChange={setPeriod}
        onCustomStartChange={setCustomStart}
        onCustomEndChange={setCustomEnd}
        onDownloadExport={(format) => void handleDownloadExport(format)}
      />

      <AnalyticsTabBar
        tab={tab}
        interventionsCount={interventions.length}
        showCategoryFilter={showCategoryFilter}
        category={category}
        onTabChange={setTab}
        onCategoryChange={setCategory}
      />

      <AnalyticsTabPanel
        tab={tab}
        showCategoryFilter={showCategoryFilter}
        enterprise={enterprise}
        report={report}
        interventions={interventions}
        intStatusFilter={intStatusFilter}
        scanResultMsg={scanResultMsg}
        showDefinitions={showDefinitions}
        dailyTargetValue={dailyTargetValue}
        savingDailyTarget={savingDailyTarget}
        dailyTargetStatus={dailyTargetStatus}
        followUpInputs={followUpInputs}
        onToggleDefinitions={() => setShowDefinitions((prev) => !prev)}
        onDailyTargetChange={setDailyTargetValue}
        onSaveDailyTarget={(next) => void handleSaveDailyTarget(next)}
        onStatusFilterChange={setIntStatusFilter}
        onScanInterventions={() => void handleScanInterventions()}
        onFollowUpInputChange={(id, value) =>
          setFollowUpInputs((prev) => ({ ...prev, [id]: value }))
        }
        onUpdateIntervention={(id, updates) => void handleUpdateIntervention(id, updates)}
      />
    </div>
  );
}

export default function AdminAnalyticsPage() {
  return (
    <AdminPortalShell
      title="Reports & Analytics"
      subtitle="Executive BI, Residence vs Destination Intelligence, Financial P&L, Faculty Performance & Exports"
    >
      <Suspense fallback={<div className="text-xs text-(--ps-text-secondary)">Loading reports...</div>}>
        <AnalyticsContent />
      </Suspense>
    </AdminPortalShell>
  );
}
