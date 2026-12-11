"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ExternalLink,
  Globe2,
  Lock,
  RefreshCcw,
  Server,
  UserPlus,
  Users,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface RoleRecord {
  key: string;
  name: string;
  description: string;
  requiresMfa: boolean;
  permissions: string[];
}

interface UserRecord {
  _id: string;
  email: string;
  accountType: string;
  roleKeys: string[];
  emailVerified: boolean;
  status: string;
}

interface AuditRecord {
  _id: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  createdAt: string;
}

interface SystemHealthPayload {
  checkedAt: string;
  overallStatus: "operational" | "degraded";
  issues: string[];
  api: {
    status: string;
    environment: string;
    apiVersion: string;
    nodeVersion: string;
    uptimeSeconds: number;
  };
  database: {
    connected: boolean;
    latencyMs: number;
    databaseName: string;
  };
  email: {
    provider: string;
    smtpHost: string;
    smtpPort: number;
    emailFrom: string;
    warnings: string[];
  };
  payments: {
    provider: string;
    configured: boolean;
    webhookConfigured: boolean;
  };
  storage: {
    provider: string;
    configured: boolean;
    bucket: string | null;
  };
  jobs: {
    pending: number;
    leased: number;
    completed: number;
    deadLetter: number;
  };
  examinationEngine: {
    activeInProgressAttempts: number;
    openInterventions: number;
  };
}

const PUBLIC_CMS_PAGES = [
  ["/", "Homepage"],
  ["/npte-exam-preparation/", "USA — NPTE"],
  ["/cpte-canada-physiotherapy-exam/", "Canada — CPTE"],
  ["/hcpc-registration-physiotherapy/", "UK — HCPC"],
  ["/coru-registration-physiotherapy/", "Ireland — CORU"],
  ["/dha-physiotherapy-exam/", "Dubai — DHA"],
  ["/doh-haad-physiotherapy-exam/", "Abu Dhabi — DOH"],
  ["/moh-physiotherapy-exam/", "UAE — MOHAP"],
  ["/country-comparison/", "Country Comparison Tool"],
  ["/mock-tests/", "Mock Tests Catalogue"],
] as const;

function GovernanceContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "roles");
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [logs, setLogs] = useState<AuditRecord[]>([]);
  const [health, setHealth] = useState<SystemHealthPayload | null>(null);

  const [auditActionFilter, setAuditActionFilter] = useState("");
  const [auditResourceFilter, setAuditResourceFilter] = useState("");

  // Provision admin state
  const [adminEmail, setAdminEmail] = useState("");
  const [adminFullName, setAdminFullName] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminDepartment, setAdminDepartment] = useState("Operations");
  const [adminDesignation, setAdminDesignation] = useState("Operations Administrator");
  const [adminRoleKey, setAdminRoleKey] = useState("operations_admin");

  const [msg, setMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    const auditParams = new URLSearchParams({ limit: "50" });
    if (auditActionFilter.trim()) auditParams.set("action", auditActionFilter.trim());
    if (auditResourceFilter.trim()) auditParams.set("resourceType", auditResourceFilter.trim());

    const [rRes, uRes, aRes, hRes] = await Promise.allSettled([
      apiClient.get<{ roles: RoleRecord[] }>("/admin/roles"),
      apiClient.get<{ users: UserRecord[] }>("/admin/users?limit=40"),
      apiClient.get<{ logs: AuditRecord[] }>(`/admin/audit-logs?${auditParams.toString()}`),
      apiClient.get<SystemHealthPayload>("/admin/system-health"),
    ]);
    if (rRes.status === "fulfilled") setRoles(rRes.value.roles);
    if (uRes.status === "fulfilled") setUsers(uRes.value.users);
    if (aRes.status === "fulfilled") setLogs(aRes.value.logs);
    if (hRes.status === "fulfilled") setHealth(hRes.value);
  }, [auditActionFilter, auditResourceFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleToggleStatus = async (u: UserRecord) => {
    setMsg(null);
    setErrMsg(null);
    try {
      const nextStatus = u.status === "suspended" ? "active" : "suspended";
      await apiClient.patch(`/admin/users/${u._id}/status`, {
        status: nextStatus,
        reason: "Updated from Admin Governance Console",
      });
      setMsg(`Updated ${u.email} status to ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setErrMsg(
        err instanceof ApiClientError ? err.message : "Failed to update user status."
      );
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setErrMsg(null);
    try {
      await apiClient.post("/admin/users", {
        email: adminEmail.trim(),
        fullName: adminFullName.trim(),
        password: adminPassword,
        department: adminDepartment.trim(),
        designation: adminDesignation.trim(),
        roleKeys: [adminRoleKey],
      });
      setAdminEmail("");
      setAdminFullName("");
      setAdminPassword("");
      setMsg("Admin account provisioned with mandatory MFA requirement.");
      await loadData();
    } catch (err) {
      setErrMsg(
        err instanceof ApiClientError ? err.message : "Failed to provision admin user."
      );
    }
  };

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-wrap gap-2">
        {[
          ["roles", `Roles & Permissions (${roles.length})`],
          ["users", `Admin & User Accounts (${users.length})`],
          ["audit", `Audit Logs (${logs.length})`],
          ["health", "System Health"],
          ["content", "Website Content Directory"],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-xl px-4 py-2 font-semibold ${
              tab === k
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {msg && (
        <p className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-emerald-300">
          {msg}
        </p>
      )}
      {errMsg && (
        <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-rose-300">
          {errMsg}
        </p>
      )}

      {tab === "roles" && (
        <div className="glass-obsidian rounded-3xl p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Lock className="h-5 w-5 text-[#D4AF37]" />
            <span>Enterprise {roles.length}-Role RBAC Matrix</span>
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {roles.map((r) => (
              <div
                key={r.key}
                className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <strong className="text-sm text-white">{r.name}</strong>
                  <code className="text-[#38BDF8]">{r.key}</code>
                </div>
                <p className="text-slate-300">{r.description}</p>
                <p className="text-[11px] text-slate-400">
                  Permissions: {r.permissions.join(", ")}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateAdmin}
            className="glass-obsidian rounded-3xl p-6 space-y-4"
          >
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <UserPlus className="h-5 w-5 text-[#D4AF37]" />
              <span>Provision Administrator Account (MFA Mandatory)</span>
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={adminFullName}
                onChange={(e) => setAdminFullName(e.target.value)}
                placeholder="Full Name"
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
              />
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="Work Email"
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
              />
              <input
                type="password"
                required
                minLength={10}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Initial Password (min 10 chars)"
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
              />
              <input
                type="text"
                required
                value={adminDepartment}
                onChange={(e) => setAdminDepartment(e.target.value)}
                placeholder="Department"
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
              />
              <input
                type="text"
                required
                value={adminDesignation}
                onChange={(e) => setAdminDesignation(e.target.value)}
                placeholder="Designation"
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
              />
              <select
                value={adminRoleKey}
                onChange={(e) => setAdminRoleKey(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
              >
                {roles.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.name} ({r.key})
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-gold rounded-xl px-5 py-2 font-semibold">
              Provision Staff Account
            </button>
          </form>

          <div className="glass-obsidian rounded-3xl p-6 space-y-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Users className="h-5 w-5 text-[#38BDF8]" />
              <span>Account &amp; Suspension Management ({users.length})</span>
            </h2>
            {users.map((u) => (
              <div
                key={u._id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#050E1D] px-4 py-2.5"
              >
                <div>
                  <strong className="text-white">{u.email}</strong>
                  <span className="ml-2 text-slate-400">
                    {u.accountType} · {u.roleKeys.join(", ") || "student"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={u.status} />
                  <button
                    type="button"
                    onClick={() => void handleToggleStatus(u)}
                    className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] hover:bg-white/10"
                  >
                    {u.status === "suspended" ? "Reactivate" : "Suspend"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "audit" && (
        <div className="glass-obsidian rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Activity className="h-5 w-5 text-[#38BDF8]" />
              <span>Security, Financial &amp; Administrative Audit Logs ({logs.length})</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={auditActionFilter}
                onChange={(e) => setAuditActionFilter(e.target.value)}
                placeholder="Filter action (e.g. ADMIN_STUDENT_CREATED)"
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-1.5"
              />
              <input
                type="text"
                value={auditResourceFilter}
                onChange={(e) => setAuditResourceFilter(e.target.value)}
                placeholder="Filter resource (student, user, order)"
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-1.5"
              />
            </div>
          </div>
          {logs.map((log) => (
            <div
              key={log._id}
              className="flex flex-wrap justify-between gap-2 rounded-xl border border-white/10 bg-[#050E1D] px-4 py-2.5"
            >
              <div>
                <span className="font-mono font-semibold text-[#FFE5A0]">{log.action}</span>
                <span className="ml-2 text-slate-400">
                  {log.resourceType}
                  {log.resourceId ? ` (${log.resourceId})` : ""}
                </span>
              </div>
              <span className="text-slate-500">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      {tab === "health" && (
        <div className="glass-obsidian rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <Server className="h-5 w-5 text-[#D4AF37]" />
                <span>Live System Health &amp; Integrations</span>
              </h2>
              <p className="mt-0.5 text-slate-400">
                Real-time telemetry from PhysioSphere-Backend. Status stays degraded until all critical dependencies pass.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {health && <StatusBadge status={health.overallStatus} />}
              <button
                type="button"
                onClick={() => void loadData()}
                className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold"
              >
                <RefreshCcw className="h-3.5 w-3.5" />
                <span>Re-run Checks</span>
              </button>
            </div>
          </div>

          {health ? (
            <>
              {health.issues.length > 0 && (
                <div className="space-y-2">
                  {health.issues.map((issue, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-amber-200"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{issue}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-1">
                  <span className="text-[11px] text-slate-400">Backend API Runtime</span>
                  <p className="font-semibold text-white">
                    {health.api.environment} · {health.api.nodeVersion}
                  </p>
                  <p className="text-slate-400">Uptime: {health.api.uptimeSeconds}s</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-1">
                  <span className="text-[11px] text-slate-400">MongoDB Atlas</span>
                  <p className="font-semibold text-white">
                    {health.database.connected ? "Connected" : "Disconnected"} ({health.database.latencyMs}ms)
                  </p>
                  <p className="font-mono text-[11px] text-slate-400">{health.database.databaseName}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-1">
                  <span className="text-[11px] text-slate-400">Transactional Email</span>
                  <p className="font-semibold text-white uppercase">{health.email.provider}</p>
                  <Link href="/admin/operations/?tab=settings" className="text-[#38BDF8] hover:underline">
                    Open SMTP Diagnostics →
                  </Link>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-1">
                  <span className="text-[11px] text-slate-400">Payment Gateway (Razorpay)</span>
                  <p className="font-semibold text-white">
                    Keys: {health.payments.configured ? "Configured" : "Not Configured"}
                  </p>
                  <p className="text-slate-400">
                    Webhook Secret: {health.payments.webhookConfigured ? "Configured" : "Missing"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-1">
                  <span className="text-[11px] text-slate-400">Object Storage ({health.storage.provider})</span>
                  <p className="font-semibold text-white">
                    {health.storage.configured ? "Configured" : "Not Configured"}
                  </p>
                  <p className="text-slate-400">Bucket: {health.storage.bucket || "None"}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-1">
                  <span className="text-[11px] text-slate-400">Jobs &amp; Exam Engine</span>
                  <p className="font-semibold text-white">
                    Jobs: {health.jobs.pending} pending · {health.jobs.deadLetter} dead-letter
                  </p>
                  <p className="text-slate-400">
                    Active Exam Attempts: {health.examinationEngine.activeInProgressAttempts}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <p className="text-slate-400">Loading live health telemetry...</p>
          )}
        </div>
      )}

      {tab === "content" && (
        <div className="glass-obsidian rounded-3xl p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Globe2 className="h-5 w-5 text-[#D4AF37]" />
            <span>Public Website &amp; SEO Landing Routes</span>
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PUBLIC_CMS_PAGES.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#050E1D] px-4 py-3 text-slate-200 hover:border-[#D4AF37]/40 hover:text-white"
              >
                <span>{label}</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#38BDF8]" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminGovernancePage() {
  return (
    <AdminPortalShell
      title="Governance, RBAC & System Health"
      subtitle="14 Enterprise Roles, Admin Provisioning, Audit Logs & Live Service Diagnostics"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading governance...</div>}>
        <GovernanceContent />
      </Suspense>
    </AdminPortalShell>
  );
}
