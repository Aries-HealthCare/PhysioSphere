"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, Cpu, IndianRupee, LogOut, Route, ShieldCheck, Users } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/apiClient";

interface RoleRecord {
  key: string;
  name: string;
  description: string;
  permissions: string[];
}

interface AuditRecord {
  _id: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  createdAt: string;
}

interface OverviewKpis {
  students: {
    totalRegistrations: number;
    verifiedStudents: number;
    decidedStudents: number;
    payingStudents: number;
  };
  examinations: {
    attemptsStarted: number;
    attemptsCompleted: number;
    averageScorePercent: number;
  };
  operations: {
    pendingDocumentReviews: number;
    openSupportTickets: number;
    activeConsultationRequests: number;
  };
  financial: {
    combinedInrEquivalentGrossMinorUnits: number;
    monthlyTargetInrMinorUnits: number;
    targetAchievementPercent: number;
  } | null;
}

function AdminPortalContent() {
  const { user, adminProfile, permissions, logout } = useAuth();
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([]);
  const [kpis, setKpis] = useState<OverviewKpis | null>(null);

  useEffect(() => {
    const canReadRoles = permissions.includes("*") || permissions.includes("roles:read");
    const canReadAudit = permissions.includes("*") || permissions.includes("audit:read");

    void apiClient
      .get<OverviewKpis>("/dashboard/overview")
      .then((res) => setKpis(res))
      .catch(() => setKpis(null));

    if (canReadRoles) {
      void apiClient
        .get<{ roles: RoleRecord[] }>("/admin/roles")
        .then((res) => setRoles(res.roles))
        .catch(() => setRoles([]));
    }
    if (canReadAudit) {
      void apiClient
        .get<{ logs: AuditRecord[] }>("/admin/audit-logs?limit=15")
        .then((res) => setAuditLogs(res.logs))
        .catch(() => setAuditLogs([]));
    }
  }, [permissions]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="glass-sapphire-card flex flex-col justify-between gap-6 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3 py-1 text-xs font-semibold text-[#FFE5A0]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>MFA-Protected Admin Portal</span>
          </span>
          <h1 className="mt-3 font-serif text-2xl font-semibold text-white sm:text-3xl">
            {adminProfile?.fullName || user?.email}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            {adminProfile?.designation} · {adminProfile?.department} · Roles:{" "}
            <span className="text-[#38BDF8]">{user?.roleKeys.join(", ")}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 self-start sm:self-center">
          <Link
            href="/admin/revenue/"
            className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <IndianRupee className="h-3.5 w-3.5" />
            <span>Revenue Command</span>
          </Link>
          <Link
            href="/admin/crm/"
            className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <Users className="h-3.5 w-3.5" />
            <span>Student 360° CRM</span>
          </Link>
          <Link
            href="/admin/operations/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <Cpu className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>Support &amp; Jobs</span>
          </Link>
          <Link
            href="/admin/pathways/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <Route className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>Pathway Builder</span>
          </Link>
          <Link
            href="/admin/exams/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <span>Question Bank &amp; Exams</span>
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {kpis && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="glass-obsidian rounded-2xl p-4 text-xs">
            <p className="text-slate-400">Student Registrations</p>
            <p className="mt-1 text-xl font-semibold text-white">
              {kpis.students.totalRegistrations}
            </p>
            <p className="text-[11px] text-[#38BDF8]">
              {kpis.students.verifiedStudents} verified · {kpis.students.payingStudents} paid
            </p>
          </div>
          <div className="glass-obsidian rounded-2xl p-4 text-xs">
            <p className="text-slate-400">Examination Attempts</p>
            <p className="mt-1 text-xl font-semibold text-white">
              {kpis.examinations.attemptsCompleted}/{kpis.examinations.attemptsStarted}
            </p>
            <p className="text-[11px] text-[#FFE5A0]">
              Avg Score: {kpis.examinations.averageScorePercent}%
            </p>
          </div>
          <div className="glass-obsidian rounded-2xl p-4 text-xs">
            <p className="text-slate-400">Operational Queue</p>
            <p className="mt-1 text-xl font-semibold text-white">
              {kpis.operations.pendingDocumentReviews} docs
            </p>
            <p className="text-[11px] text-slate-300">
              {kpis.operations.openSupportTickets} tickets ·{" "}
              {kpis.operations.activeConsultationRequests} consultations
            </p>
          </div>
          <div className="glass-obsidian rounded-2xl p-4 text-xs">
            <p className="text-slate-400">Monthly Gross Target</p>
            {kpis.financial ? (
              <>
                <p className="mt-1 text-xl font-semibold text-white">
                  ₹{Math.round(kpis.financial.combinedInrEquivalentGrossMinorUnits / 100).toLocaleString("en-IN")}
                </p>
                <p className="text-[11px] text-emerald-300">
                  {kpis.financial.targetAchievementPercent}% of ₹
                  {Math.round(kpis.financial.monthlyTargetInrMinorUnits / 100).toLocaleString("en-IN")}
                </p>
              </>
            ) : (
              <p className="mt-1 text-xs text-slate-400">Restricted to Finance roles</p>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-obsidian rounded-3xl p-6">
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Users className="h-5 w-5" />
            <h2 className="text-base font-semibold text-white">
              Enterprise RBAC Roles ({roles.length})
            </h2>
          </div>
          {roles.length === 0 ? (
            <p className="mt-4 text-xs text-slate-400">
              Your active role grants {permissions.length} permission(s).
            </p>
          ) : (
            <div className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1">
              {roles.map((r) => (
                <div
                  key={r.key}
                  className="rounded-xl border border-white/10 bg-[#071426] p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-white">{r.name}</strong>
                    <code className="text-[#38BDF8]">{r.key}</code>
                  </div>
                  <p className="mt-1 text-slate-400">{r.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-obsidian rounded-3xl p-6">
          <div className="flex items-center gap-2 text-[#38BDF8]">
            <Activity className="h-5 w-5" />
            <h2 className="text-base font-semibold text-white">
              Recent Security &amp; Audit Events
            </h2>
          </div>
          {auditLogs.length === 0 ? (
            <p className="mt-4 text-xs text-slate-400">
              No audit records available for your role scope.
            </p>
          ) : (
            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
              {auditLogs.map((log) => (
                <div
                  key={log._id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-[#071426] px-3 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-mono font-semibold text-[#FFE5A0]">
                      {log.action}
                    </span>
                    <span className="ml-2 text-slate-400">
                      {log.resourceType}
                      {log.resourceId ? ` (${log.resourceId})` : ""}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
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
    <PageShell
      currentPath="/admin/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Admin Portal", path: "/admin/" },
      ]}
    >
      <section className="stage-sapphire-dark px-4 py-12 sm:px-6 lg:px-8">
        <ProtectedRoute requiredAccountType="admin">
          <AdminPortalContent />
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
