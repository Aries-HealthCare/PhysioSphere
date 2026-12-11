"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  CreditCard,
  FileCheck2,
  IndianRupee,
  RefreshCcw,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import {
  AreaTrendChart,
  BarDistributionChart,
  HorizontalFunnelChart,
} from "@/components/admin/ui/EnterpriseCharts";
import { KpiCard } from "@/components/admin/ui/KpiCard";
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
  recentPayments?: {
    _id: string;
    studentId: string;
    amountMinorUnits: number;
    currency: string;
    status: string;
    createdAt: string;
  }[];
  charts?: {
    registrationTrend: { date: string; count: number }[];
    revenueTrend: { month: string; grossInrMinorUnits: number }[];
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

interface AuditItem {
  _id: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  createdAt: string;
}

function formatInr(minor: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(minor / 100));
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

export default function AdminDashboardPage() {
  const { user, adminProfile } = useAuth();
  const [range, setRange] = useState<string>("30d");
  const [countryFilter, setCountryFilter] = useState<string>("");
  const [examFilter, setExamFilter] = useState<string>("");

  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [recentStudents, setRecentStudents] = useState<CrmStudentRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanningInterventions, setScanningInterventions] = useState(false);
  const [scanFeedback, setScanFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ range });
    if (countryFilter) params.set("countryCode", countryFilter);
    if (examFilter) params.set("examCategory", examFilter);

    const [ovRes, stRes, auRes] = await Promise.allSettled([
      apiClient.get<OverviewResponse>(`/dashboard/overview?${params.toString()}`),
      apiClient.get<{ students: CrmStudentRow[] }>("/dashboard/crm/students?limit=6"),
      apiClient.get<{ logs: AuditItem[] }>("/admin/audit-logs?limit=7"),
    ]);

    if (ovRes.status === "fulfilled") setOverview(ovRes.value);
    if (stRes.status === "fulfilled") setRecentStudents(stRes.value.students);
    if (auRes.status === "fulfilled") setAuditLogs(auRes.value.logs);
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
        `Scanned ${res.scannedCandidates} risk signals · created ${res.createdCount} new intervention task(s).`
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

  return (
    <AdminPortalShell
      title="Executive Command Dashboard"
      subtitle="Live Student Admissions, Licensing Pathways, Examinations & Revenue Telemetry"
    >
      <div className="space-y-6">
        {/* Filter Bar */}
        <div className="glass-obsidian flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {DATE_RANGES.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setRange(key)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  range === key
                    ? "bg-[#071426] text-[#FFE5A0]"
                    : "border border-slate-200/30 text-slate-400 hover:bg-slate-500/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              aria-label="Filter by destination country"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-1.5"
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
              aria-label="Filter by examination"
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-1.5"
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
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-3 py-1.5 font-medium hover:bg-slate-500/10"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Executive Navy Command Banner */}
        <section className="admin-dark-banner rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-1 text-[11px] font-semibold text-[#FFE5A0]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>MFA-Protected Super Admin Command Centre</span>
              </div>
              <h1 className="font-serif text-2xl font-bold text-white">
                {adminProfile?.fullName || user?.email || "Administrator"}
              </h1>
              <p className="text-xs text-slate-300">
                {adminProfile?.designation || "Administrator"} ·{" "}
                {adminProfile?.department || "Operations"} · Roles:{" "}
                <span className="font-mono text-[#38BDF8]">
                  {user?.roleKeys.join(", ") || "admin"}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <Link
                href="/admin/students/new/"
                className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
              >
                <UserPlus className="h-4 w-4" />
                <span>+ Onboard Student</span>
              </Link>
              <Link
                href="/admin/revenue/"
                className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
              >
                <IndianRupee className="h-4 w-4" />
                <span>Revenue Command</span>
              </Link>
              <button
                type="button"
                disabled={scanningInterventions}
                onClick={() => void handleRunInterventionScan()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2 font-semibold text-white hover:bg-white/15 disabled:opacity-60"
              >
                <AlertTriangle className="h-4 w-4 text-[#FFE5A0]" />
                <span>{scanningInterventions ? "Scanning..." : "Scan Interventions"}</span>
              </button>
            </div>
          </div>

          {scanFeedback && (
            <p className="rounded-xl border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-4 py-2 text-xs text-[#7DD3FC]">
              {scanFeedback}
            </p>
          )}

          {/* Live Revenue Progress Bar */}
          {overview?.financial && (
            <div className="rounded-2xl border border-white/10 bg-[#050E1D]/75 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-200">
                  Monthly Gross Collection Target ({formatInr(targetMinor)})
                </span>
                <span className="font-semibold text-[#FFE5A0]">
                  {formatInr(collectedMinor)} collected ({achievementPct}%)
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFE5A0] to-[#38BDF8] transition-all duration-500"
                  style={{ width: `${Math.min(100, achievementPct)}%` }}
                />
              </div>
            </div>
          )}
        </section>

        {/* 4-Pillar Enterprise KPI Grid */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            label="Total Registered Students"
            value={overview?.students.totalRegistrations ?? 0}
            subtitle={`${overview?.students.newRegistrationsLast7Days ?? 0} in selected window · ${overview?.students.verifiedStudents ?? 0} verified`}
            icon={<Users className="h-4 w-4 text-[#38BDF8]" />}
            tone="navy"
            href="/admin/students/"
          />
          <KpiCard
            label="Destination Funnel"
            value={`${overview?.students.decidedStudents ?? 0} Decided`}
            subtitle={`${overview?.students.undecidedStudents ?? 0} Undecided · ${overview?.students.activePathways ?? 0} Active Pathways`}
            icon={<TrendingUp className="h-4 w-4 text-[#163D73]" />}
            tone="blue"
            href="/admin/students/?tab=not_decided"
          />
          <KpiCard
            label="Gross Collections (INR Eq.)"
            value={overview?.financial ? formatInr(collectedMinor) : "Restricted"}
            subtitle={
              overview?.financial
                ? `${overview.students.payingStudents} paying students · Net ${formatInr(overview.financial.netCollectionsInrMinorUnits)}`
                : "Finance role required"
            }
            icon={<IndianRupee className="h-4 w-4 text-[#D4AF37]" />}
            tone="gold"
            href="/admin/revenue/"
          />
          <KpiCard
            label="AOV & Conversion"
            value={
              overview?.financial?.averageOrderValueMinorUnits
                ? formatInr(overview.financial.averageOrderValueMinorUnits)
                : "₹0"
            }
            subtitle={`${overview?.financial?.registrationToPurchaseConversionPercent ?? 0}% registration-to-purchase`}
            icon={<CreditCard className="h-4 w-4 text-emerald-500" />}
            tone="emerald"
            href="/admin/commerce/?tab=payments"
          />
          <KpiCard
            label="Exam Attempts"
            value={`${overview?.examinations.attemptsCompleted ?? 0}/${overview?.examinations.attemptsStarted ?? 0}`}
            subtitle={`Avg Score: ${overview?.examinations.averageScorePercent ?? 0}% · Timed out: ${overview?.examinations.expiredAttempts ?? 0}`}
            icon={<BookOpen className="h-4 w-4 text-[#38BDF8]" />}
            tone="blue"
            href="/admin/analytics/?tab=attempts"
          />
          <KpiCard
            label="Document & Profile Reviews"
            value={overview?.operations.pendingDocumentReviews ?? 0}
            subtitle={`${overview?.operations.pendingProfileVerifications ?? 0} pending profile · ${overview?.operations.correctionRequests ?? 0} corrections`}
            icon={<FileCheck2 className="h-4 w-4 text-amber-500" />}
            tone="amber"
            href="/admin/students/verification/"
          />
          <KpiCard
            label="Interventions & Support"
            value={overview?.operations.activeInterventions ?? 0}
            subtitle={`${overview?.operations.openSupportTickets ?? 0} open tickets · ${overview?.operations.activeConsultationRequests ?? 0} consultations`}
            icon={<AlertTriangle className="h-4 w-4 text-rose-500" />}
            tone="rose"
            href="/admin/analytics/?tab=interventions"
          />
          <KpiCard
            label="Pending Email Verifications"
            value={overview?.students.unverifiedStudents ?? 0}
            subtitle="Students awaiting inbox link activation"
            icon={<ShieldCheck className="h-4 w-4 text-[#D4AF37]" />}
            tone="amber"
            href="/admin/students/verification/"
          />
        </section>

        {/* BI Charts Row 1 */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="glass-obsidian rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <TrendingUp className="h-4 w-4 text-[#38BDF8]" />
                <span>30-Day Student Registration Growth</span>
              </h2>
              <span className="text-[11px] text-slate-400">Live MongoDB counts</span>
            </div>
            <AreaTrendChart
              data={(overview?.charts?.registrationTrend ?? []).map((r) => ({
                label: r.date,
                value: r.count,
              }))}
              color="#0284C7"
              fillColor="rgba(56, 189, 248, 0.18)"
              valueFormatter={(v) => `${v} registration(s)`}
            />
          </div>

          <div className="glass-obsidian rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <IndianRupee className="h-4 w-4 text-[#D4AF37]" />
                <span>6-Month Gross Collection Trend (INR Equivalent)</span>
              </h2>
              <Link href="/admin/revenue/" className="text-[11px] font-semibold text-[#38BDF8] hover:underline">
                Open Revenue Command →
              </Link>
            </div>
            <AreaTrendChart
              data={(overview?.charts?.revenueTrend ?? []).map((r) => ({
                label: r.month,
                value: Math.round(r.grossInrMinorUnits / 100),
              }))}
              color="#D4AF37"
              fillColor="rgba(212, 175, 55, 0.18)"
              valueFormatter={(v) => `₹${v.toLocaleString("en-IN")}`}
              emptyText="No captured payment transactions recorded in the last 6 months."
            />
          </div>
        </section>

        {/* BI Charts Row 2 */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="glass-obsidian rounded-2xl p-5 space-y-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <BarChart3 className="h-4 w-4 text-[#38BDF8]" />
              <span>Registration → Paid Funnel</span>
            </h2>
            <HorizontalFunnelChart steps={overview?.charts?.conversionFunnel ?? []} />
          </div>

          <div className="glass-obsidian rounded-2xl p-5 space-y-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Users className="h-4 w-4 text-[#D4AF37]" />
              <span>Students by Target Destination</span>
            </h2>
            <BarDistributionChart
              items={(overview?.students.countryDistribution ?? []).map((c) => ({
                label: c.countryCode,
                value: c.count,
              }))}
              barColor="#163D73"
            />
          </div>

          <div className="glass-obsidian rounded-2xl p-5 space-y-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Activity className="h-4 w-4 text-emerald-500" />
              <span>Exam Readiness Classification</span>
            </h2>
            <BarDistributionChart
              items={(overview?.examinations.readinessDistribution ?? []).map((r) => ({
                label: r.classification.replace(/_/g, " "),
                value: r.count,
              }))}
              barColor="#059669"
              emptyText="No completed authentic mock readiness assessments yet."
            />
          </div>
        </section>

        {/* Live Student Registrations, Recent Payments & Audit Trail */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="glass-obsidian rounded-2xl p-5 space-y-3 xl:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Recent Student Registrations</h2>
              <Link href="/admin/students/" className="text-xs font-semibold text-[#38BDF8] hover:underline">
                View All Students →
              </Link>
            </div>
            {recentStudents.length === 0 ? (
              <p className="text-xs text-slate-400">No students registered yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                      <th className="py-2 pr-3">Student ID</th>
                      <th className="py-2 pr-3">Candidate</th>
                      <th className="py-2 pr-3">Target</th>
                      <th className="py-2 pr-3">Email Status</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentStudents.map((s) => (
                      <tr key={s.studentUserId} className="border-b border-white/10">
                        <td className="py-2.5 pr-3 font-mono font-semibold text-[#38BDF8]">
                          {s.studentId}
                        </td>
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold text-white">{s.fullName}</div>
                          <div className="text-[11px] text-slate-400">{s.email}</div>
                        </td>
                        <td className="py-2.5 pr-3 text-slate-300">
                          {s.targetCountryCode
                            ? `${s.targetCountryCode}${s.targetAuthorityCode ? ` · ${s.targetAuthorityCode}` : ""}`
                            : "Undecided"}
                        </td>
                        <td className="py-2.5 pr-3">
                          <StatusBadge status={s.emailVerified ? "verified" : "pending"} />
                        </td>
                        <td className="py-2.5">
                          <Link
                            href={`/admin/crm/?search=${encodeURIComponent(s.studentId)}`}
                            className="font-semibold text-[#D4AF37] hover:underline"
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
          </div>

          <div className="glass-obsidian rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Recent Security &amp; Audit Events</h2>
              <Link
                href="/admin/governance/?tab=audit"
                className="text-xs font-semibold text-[#38BDF8] hover:underline"
              >
                Full Logs →
              </Link>
            </div>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-400">No audit events captured.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {auditLogs.map((log) => (
                  <div
                    key={log._id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#050E1D] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <code className="block truncate font-semibold text-[#38BDF8]">
                        {log.action}
                      </code>
                      <span className="text-[11px] text-slate-400">
                        {log.resourceType}
                        {log.resourceId ? ` · ${log.resourceId}` : ""}
                      </span>
                    </div>
                    <span className="shrink-0 text-[10px] text-slate-400">
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </AdminPortalShell>
  );
}
