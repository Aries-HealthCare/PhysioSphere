"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Award,
  Compass,
  FileCheck2,
  Globe2,
  GraduationCap,
  HelpCircle,
  IndianRupee,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/apiClient";

interface OverviewKpis {
  generatedAt: string;
  students: {
    totalRegistrations: number;
    newRegistrationsLast7Days: number;
    verifiedStudents: number;
    unverifiedStudents: number;
    decidedStudents: number;
    undecidedStudents: number;
    payingStudents: number;
    countryDistribution: { countryCode: string; count: number }[];
  };
  examinations: {
    attemptsStarted: number;
    attemptsCompleted: number;
    incompleteAttempts: number;
    expiredAttempts: number;
    averageScorePercent: number;
    readinessDistribution: { classification: string; count: number }[];
  };
  operations: {
    pendingDocumentReviews: number;
    openSupportTickets: number;
    activeConsultationRequests: number;
  };
  financial: {
    monthlyTargetInrMinorUnits: number;
    combinedInrEquivalentGrossMinorUnits: number;
    netCollectionsInrMinorUnits: number;
    refundsInrMinorUnits: number;
    targetAchievementPercent: number;
  } | null;
}

interface RecentStudentRow {
  studentUserId: string;
  studentId: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  targetCountryCode: string | null;
  targetAuthorityCode: string | null;
  createdAt: string;
}

interface AuditRecord {
  _id: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  createdAt: string;
}

function AdminOverviewContent() {
  const { user, adminProfile, permissions } = useAuth();
  const [kpis, setKpis] = useState<OverviewKpis | null>(null);
  const [recentStudents, setRecentStudents] = useState<RecentStudentRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([]);

  useEffect(() => {
    const canReadAudit = permissions.includes("*") || permissions.includes("audit:read");
    const canReadStudents =
      permissions.includes("*") ||
      permissions.includes("students:read") ||
      permissions.includes("students:read_assigned") ||
      permissions.includes("finance:read");

    void apiClient
      .get<OverviewKpis>("/dashboard/overview")
      .then((res) => setKpis(res))
      .catch(() => setKpis(null));

    if (canReadStudents) {
      void apiClient
        .get<{ students: RecentStudentRow[] }>("/dashboard/crm/students?limit=6")
        .then((res) => setRecentStudents(res.students))
        .catch(() => setRecentStudents([]));
    }

    if (canReadAudit) {
      void apiClient
        .get<{ logs: AuditRecord[] }>("/admin/audit-logs?limit=8")
        .then((res) => setAuditLogs(res.logs))
        .catch(() => setAuditLogs([]));
    }
  }, [permissions]);

  const grossInr = kpis?.financial
    ? Math.round(kpis.financial.combinedInrEquivalentGrossMinorUnits / 100)
    : 0;
  const targetInr = kpis?.financial
    ? Math.round(kpis.financial.monthlyTargetInrMinorUnits / 100)
    : 1_000_000;

  return (
    <div className="space-y-6">
      {/* Executive Command Header Card */}
      <div className="glass-sapphire-card flex flex-col justify-between gap-5 rounded-3xl p-6 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3 py-1 text-[11px] font-semibold text-[#FFE5A0]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Enterprise Operations &amp; Licensing CRM</span>
            </span>
            <span className="text-xs text-slate-400">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-white sm:text-3xl">
            Welcome back, {adminProfile?.fullName || user?.email}
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            {adminProfile?.designation} · {adminProfile?.department} · Role:{" "}
            <span className="text-[#38BDF8]">{user?.roleKeys.join(", ")}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/revenue/"
            className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <IndianRupee className="h-3.5 w-3.5" />
            <span>Revenue Command</span>
          </Link>
          <Link
            href="/admin/crm/"
            className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Users className="h-3.5 w-3.5" />
            <span>Student 360° CRM</span>
          </Link>
          <Link
            href="/admin/leads/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <Compass className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>Leads &amp; Consultations</span>
          </Link>
          <Link
            href="/admin/compliance/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <FileCheck2 className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>Document Reviews</span>
          </Link>
        </div>
      </div>

      {/* Live ₹10,00,000 Revenue Progress Strip */}
      {kpis?.financial && (
        <div className="glass-obsidian rounded-3xl border border-[#D4AF37]/30 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#D4AF37]" />
              <strong className="text-sm text-white">
                Monthly Revenue Target Tracker (Verified Collections Only)
              </strong>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-[#FFE5A0]">
                ₹{grossInr.toLocaleString("en-IN")} / ₹{targetInr.toLocaleString("en-IN")} (
                {kpis.financial.targetAchievementPercent}%)
              </span>
              <Link href="/admin/revenue/" className="text-[#38BDF8] hover:underline">
                Open Command Centre →
              </Link>
            </div>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#D4AF37]"
              style={{
                width: `${Math.min(100, Math.max(1, kpis.financial.targetAchievementPercent))}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* 8-Card Live Database KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-obsidian rounded-2xl p-4 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>Total Registrations</span>
            <Users className="h-4 w-4 text-[#38BDF8]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">
            {kpis?.students.totalRegistrations ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-[#38BDF8]">
            +{kpis?.students.newRegistrationsLast7Days ?? 0} in last 7 days
          </p>
        </div>

        <div className="glass-obsidian rounded-2xl p-4 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>Verified Accounts</span>
            <UserCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">
            {kpis?.students.verifiedStudents ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {kpis?.students.unverifiedStudents ?? 0} awaiting email verification
          </p>
        </div>

        <div className="glass-obsidian rounded-2xl p-4 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>Decided vs Undecided</span>
            <Globe2 className="h-4 w-4 text-[#D4AF37]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">
            {kpis?.students.decidedStudents ?? 0}{" "}
            <span className="text-sm font-normal text-slate-400">
              / {kpis?.students.undecidedStudents ?? 0}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-[#FFE5A0]">
            {kpis?.students.payingStudents ?? 0} paying student(s)
          </p>
        </div>

        <div className="glass-obsidian rounded-2xl p-4 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>CBT Exam Attempts</span>
            <GraduationCap className="h-4 w-4 text-[#38BDF8]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">
            {kpis?.examinations.attemptsCompleted ?? 0}
            <span className="text-sm font-normal text-slate-400">
              /{kpis?.examinations.attemptsStarted ?? 0}
            </span>
          </p>
          <p className="mt-1 text-[11px] text-emerald-300">
            Avg Score: {kpis?.examinations.averageScorePercent ?? 0}%
          </p>
        </div>

        <div className="glass-obsidian rounded-2xl p-4 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>Pending Doc Reviews</span>
            <FileCheck2 className="h-4 w-4 text-[#D4AF37]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">
            {kpis?.operations.pendingDocumentReviews ?? 0}
          </p>
          <Link href="/admin/compliance/" className="mt-1 inline-block text-[11px] text-[#38BDF8] hover:underline">
            Review document vault →
          </Link>
        </div>

        <div className="glass-obsidian rounded-2xl p-4 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>Active Consultations</span>
            <Compass className="h-4 w-4 text-[#38BDF8]" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">
            {kpis?.operations.activeConsultationRequests ?? 0}
          </p>
          <Link href="/admin/leads/?tab=consultations" className="mt-1 inline-block text-[11px] text-[#38BDF8] hover:underline">
            Manage consultations →
          </Link>
        </div>

        <div className="glass-obsidian rounded-2xl p-4 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>Open Support Tickets</span>
            <HelpCircle className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">
            {kpis?.operations.openSupportTickets ?? 0}
          </p>
          <Link href="/admin/operations/?tab=tickets" className="mt-1 inline-block text-[11px] text-[#38BDF8] hover:underline">
            Open support desk →
          </Link>
        </div>

        <div className="glass-obsidian rounded-2xl p-4 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span>Net Monthly Collections</span>
            <IndianRupee className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">
            {kpis?.financial
              ? `₹${Math.round(kpis.financial.netCollectionsInrMinorUnits / 100).toLocaleString("en-IN")}`
              : "Restricted"}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {kpis?.financial ? "Actual settled less refunds" : "Finance role required"}
          </p>
        </div>
      </div>

      {/* Country Distribution + Readiness Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-obsidian rounded-3xl p-6 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Globe2 className="h-4 w-4 text-[#38BDF8]" />
              <span>Student Destination Distribution</span>
            </h2>
            <Link href="/admin/pathways/?tab=countries" className="text-[#38BDF8] hover:underline">
              Countries →
            </Link>
          </div>
          {!kpis?.students.countryDistribution.length ? (
            <p className="mt-4 text-slate-400">No student registrations recorded yet.</p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {kpis.students.countryDistribution.map((c) => {
                const total = Math.max(1, kpis.students.totalRegistrations);
                const pct = Math.round((c.count / total) * 100);
                return (
                  <div key={c.countryCode} className="space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span className="font-medium text-white">{c.countryCode}</span>
                      <span>
                        {c.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#38BDF8]"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="glass-obsidian rounded-3xl p-6 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Award className="h-4 w-4 text-[#D4AF37]" />
              <span>Readiness Classification Breakdown</span>
            </h2>
            <Link href="/admin/analytics/?tab=readiness" className="text-[#38BDF8] hover:underline">
              Analytics →
            </Link>
          </div>
          {!kpis?.examinations.readinessDistribution.length ? (
            <p className="mt-4 text-slate-400">
              No readiness evaluations generated yet. Assessments populate after candidates complete mock diagnostics.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {kpis.examinations.readinessDistribution.map((r) => (
                <div
                  key={r.classification}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-[#050E1D] px-3 py-2"
                >
                  <span className="capitalize text-slate-200">
                    {r.classification.replace(/_/g, " ")}
                  </span>
                  <span className="font-semibold text-[#FFE5A0]">{r.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Operational Tables: Recent Registrations + Audit Trail */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-obsidian rounded-3xl p-6 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Users className="h-4 w-4 text-[#D4AF37]" />
              <span>Recent Student Registrations</span>
            </h2>
            <Link href="/admin/crm/" className="text-[#38BDF8] hover:underline">
              Full CRM Directory →
            </Link>
          </div>
          {recentStudents.length === 0 ? (
            <p className="mt-4 text-slate-400">No student registrations found.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                    <th className="py-2 pr-3">PS ID</th>
                    <th className="py-2 pr-3">Candidate</th>
                    <th className="py-2 pr-3">Target</th>
                    <th className="py-2 text-right">CRM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {recentStudents.map((s) => (
                    <tr key={s.studentUserId}>
                      <td className="py-2.5 pr-3 font-mono text-[#38BDF8]">{s.studentId}</td>
                      <td className="py-2.5 pr-3">
                        <p className="font-medium text-white">{s.fullName}</p>
                        <p className="text-[11px] text-slate-400">{s.email}</p>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-300">
                        {s.targetCountryCode || "Undecided"}
                        {s.targetAuthorityCode ? ` (${s.targetAuthorityCode})` : ""}
                      </td>
                      <td className="py-2.5 text-right">
                        <Link href="/admin/crm/" className="text-[#FFE5A0] hover:underline">
                          Open 360°
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-obsidian rounded-3xl p-6 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Activity className="h-4 w-4 text-[#38BDF8]" />
              <span>Live Security &amp; Operations Audit Trail</span>
            </h2>
            <Link href="/admin/governance/?tab=audit" className="text-[#38BDF8] hover:underline">
              View Audit Logs →
            </Link>
          </div>
          {auditLogs.length === 0 ? (
            <p className="mt-4 text-slate-400">
              No audit records available for your role scope.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {auditLogs.map((log) => (
                <div
                  key={log._id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-[#050E1D] px-3 py-2"
                >
                  <div className="min-w-0 pr-2">
                    <span className="font-mono font-semibold text-[#FFE5A0]">{log.action}</span>
                    <span className="ml-2 text-slate-400">
                      {log.resourceType}
                      {log.resourceId ? ` (${log.resourceId})` : ""}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-500">
                    {new Date(log.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminPortalPage() {
  return (
    <AdminPortalShell
      title="Overview Dashboard"
      subtitle="Live Student, Licensing, Examination & Financial Telemetry"
    >
      <AdminOverviewContent />
    </AdminPortalShell>
  );
}
