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

interface EmployeeProfileSummary {
  fullName: string;
  department: string;
  designation: string;
  assignedCountryCodes: string[];
  isActive: boolean;
}

interface UserRecord {
  _id: string;
  email: string;
  accountType: string;
  roleKeys: string[];
  emailVerified: boolean;
  mfaEnabled?: boolean;
  status: string;
  employeeProfile?: EmployeeProfileSummary | null;
  activeSessionCount?: number;
}

interface AuditRecord {
  _id: string;
  actorUserId?: string | null;
  actorAccountType?: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  metadata?: Record<string, unknown>;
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

const CORE_ROLE_KEYS = [
  "super_admin",
  "counselor",
  "teacher",
  "accountant",
  "content_manager",
] as const;

function GovernanceContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "roles");
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [primaryRoleKeys, setPrimaryRoleKeys] = useState<string[]>([...CORE_ROLE_KEYS]);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [logs, setLogs] = useState<AuditRecord[]>([]);
  const [health, setHealth] = useState<SystemHealthPayload | null>(null);

  const [accountTypeFilter, setAccountTypeFilter] = useState<"all" | "admin" | "student">("all");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [roleDrafts, setRoleDrafts] = useState<Record<string, string>>({});

  const [auditActionFilter, setAuditActionFilter] = useState("");
  const [auditResourceFilter, setAuditResourceFilter] = useState("");

  // Provision admin state
  const [adminEmail, setAdminEmail] = useState("");
  const [adminFullName, setAdminFullName] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminDepartment, setAdminDepartment] = useState("Admissions & Counselling");
  const [adminDesignation, setAdminDesignation] = useState("Admissions Counselor");
  const [adminRoleKey, setAdminRoleKey] = useState("counselor");

  const [msg, setMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    const userParams = new URLSearchParams({ limit: "60" });
    if (accountTypeFilter !== "all") userParams.set("accountType", accountTypeFilter);
    if (roleFilter) userParams.set("roleKey", roleFilter);

    const auditParams = new URLSearchParams({ limit: "50" });
    if (auditActionFilter.trim()) auditParams.set("action", auditActionFilter.trim());
    if (auditResourceFilter.trim()) auditParams.set("resourceType", auditResourceFilter.trim());

    const [rRes, uRes, aRes, hRes] = await Promise.allSettled([
      apiClient.get<{ roles: RoleRecord[]; primaryRoleKeys?: string[] }>("/admin/roles"),
      apiClient.get<{ users: UserRecord[] }>(`/admin/users?${userParams.toString()}`),
      apiClient.get<{ logs: AuditRecord[] }>(`/admin/audit-logs?${auditParams.toString()}`),
      apiClient.get<SystemHealthPayload>("/admin/system-health"),
    ]);
    if (rRes.status === "fulfilled") {
      setRoles(rRes.value.roles);
      if (rRes.value.primaryRoleKeys?.length) {
        setPrimaryRoleKeys(rRes.value.primaryRoleKeys);
      }
    }
    if (uRes.status === "fulfilled") {
      setUsers(uRes.value.users);
      setRoleDrafts(
        Object.fromEntries(
          uRes.value.users
            .filter((u) => u.accountType === "admin" && u.roleKeys.length > 0)
            .map((u) => [u._id, u.roleKeys[0]])
        )
      );
    }
    if (aRes.status === "fulfilled") setLogs(aRes.value.logs);
    if (hRes.status === "fulfilled") setHealth(hRes.value);
  }, [accountTypeFilter, roleFilter, auditActionFilter, auditResourceFilter]);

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

  const handleUpdateUserRole = async (u: UserRecord) => {
    const nextRoleKey = roleDrafts[u._id];
    if (!nextRoleKey || (u.roleKeys.length === 1 && u.roleKeys[0] === nextRoleKey)) {
      return;
    }
    setMsg(null);
    setErrMsg(null);
    try {
      await apiClient.patch(`/admin/users/${u._id}/roles`, {
        roleKeys: [nextRoleKey],
        reason: `Updated employee role to ${nextRoleKey} from Admin Governance Console`,
      });
      setMsg(`Updated ${u.email} role to ${nextRoleKey} and recorded audit event.`);
      await loadData();
    } catch (err) {
      setErrMsg(
        err instanceof ApiClientError ? err.message : "Failed to update employee role."
      );
    }
  };

  const handleRevokeSessions = async (u: UserRecord) => {
    setMsg(null);
    setErrMsg(null);
    try {
      const res = await apiClient.post<{ revokedCount: number }>(
        `/admin/users/${u._id}/revoke-sessions`,
        { reason: "Manual session revocation from Admin Governance Console" }
      );
      setMsg(`Revoked ${res.revokedCount} active session(s) for ${u.email}.`);
      await loadData();
    } catch (err) {
      setErrMsg(
        err instanceof ApiClientError ? err.message : "Failed to revoke sessions."
      );
    }
  };

  const handleCreateAdmin = async (e: React.SubmitEvent<HTMLFormElement>) => {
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

  const primaryRoles = roles.filter((r) => primaryRoleKeys.includes(r.key));
  const extendedRoles = roles.filter((r) => !primaryRoleKeys.includes(r.key));
  const sortedRoles = [...primaryRoles, ...extendedRoles];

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
        <div className="space-y-6">
          <div className="glass-obsidian rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <Lock className="h-5 w-5 text-[#D4AF37]" />
                <span>Core Employee Access Roles ({primaryRoles.length}) — Least Privilege</span>
              </h2>
              <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-[11px] font-semibold text-[#FFE5A0]">
                MFA Mandatory · Audited
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {primaryRoles.map((r) => (
                <div
                  key={r.key}
                  className="rounded-2xl border border-[#D4AF37]/30 bg-[#050E1D] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <strong className="text-sm text-white">{r.name}</strong>
                      <span className="rounded-full bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-semibold text-[#FFE5A0]">
                        Core Role
                      </span>
                    </div>
                    <code className="text-[#38BDF8]">{r.key}</code>
                  </div>
                  <p className="text-slate-300">{r.description}</p>
                  <p className="text-[11px] text-slate-400">
                    Permissions ({r.permissions.length}): {r.permissions.join(", ")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {extendedRoles.length > 0 && (
            <div className="glass-obsidian rounded-3xl p-6 space-y-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <Lock className="h-5 w-5 text-[#38BDF8]" />
                <span>Specialist &amp; Sub-Scoped Roles ({extendedRoles.length})</span>
              </h2>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {extendedRoles.map((r) => (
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
                aria-label="Employee Role"
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
              >
                {sortedRoles.map((r) => (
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <Users className="h-5 w-5 text-[#38BDF8]" />
                <span>Employee &amp; Account Access Directory ({users.length})</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Filter account type"
                  value={accountTypeFilter}
                  onChange={(e) =>
                    setAccountTypeFilter(e.target.value as "all" | "admin" | "student")
                  }
                  className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-1.5"
                >
                  <option value="all">All Accounts</option>
                  <option value="admin">Employees / Admins</option>
                  <option value="student">Students</option>
                </select>
                <select
                  aria-label="Filter by role"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-1.5"
                >
                  <option value="">All Roles</option>
                  {sortedRoles.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {users.map((u) => (
              <div
                key={u._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#050E1D] px-4 py-3"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-white">
                      {u.employeeProfile?.fullName || u.email}
                    </strong>
                    <span className="text-slate-400">{u.email}</span>
                    {u.accountType === "admin" && (
                      <span className="rounded-md border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2 py-0.5 text-[10px] text-[#38BDF8]">
                        MFA: {u.mfaEnabled ? "Enabled" : "Setup Required"}
                      </span>
                    )}
                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-slate-300">
                      Sessions: {u.activeSessionCount ?? 0}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {u.employeeProfile
                      ? `${u.employeeProfile.department} · ${u.employeeProfile.designation} · `
                      : ""}
                    {u.accountType} · {u.roleKeys.join(", ") || "student"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={u.status} />
                  {u.accountType === "admin" && (
                    <>
                      <select
                        aria-label={`Assign role for ${u.email}`}
                        value={roleDrafts[u._id] ?? u.roleKeys[0] ?? "counselor"}
                        onChange={(e) =>
                          setRoleDrafts((prev) => ({ ...prev, [u._id]: e.target.value }))
                        }
                        className="rounded-lg border border-white/15 bg-[#071426] px-2.5 py-1 text-[11px] text-white"
                      >
                        {sortedRoles.map((r) => (
                          <option key={r.key} value={r.key}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleUpdateUserRole(u)}
                        className="rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-1 text-[11px] font-semibold text-[#FFE5A0] hover:bg-[#D4AF37]/20"
                      >
                        Save Role
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleRevokeSessions(u)}
                    className="rounded-lg border border-amber-500/35 px-2.5 py-1 text-[11px] text-amber-200 hover:bg-amber-500/15"
                  >
                    Revoke Sessions
                  </button>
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
              <span>Security, RBAC &amp; Administrative Audit Logs ({logs.length})</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setAuditActionFilter("");
                  setAuditResourceFilter("");
                }}
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] text-slate-200 hover:bg-white/10"
              >
                All Events
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuditActionFilter("RBAC_ACCESS_DENIED");
                  setAuditResourceFilter("");
                }}
                className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-[11px] text-rose-200 hover:bg-rose-500/20"
              >
                RBAC Denials
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuditActionFilter("USER_ROLES_UPDATED");
                  setAuditResourceFilter("");
                }}
                className="rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-[11px] text-[#FFE5A0] hover:bg-[#D4AF37]/20"
              >
                Role Changes
              </button>
              <input
                type="text"
                value={auditActionFilter}
                onChange={(e) => setAuditActionFilter(e.target.value)}
                placeholder="Filter action (e.g. RBAC_ACCESS_DENIED)"
                className="rounded-xl border border-white/15 bg-[#050E1D] px-3 py-1.5"
              />
              <input
                type="text"
                value={auditResourceFilter}
                onChange={(e) => setAuditResourceFilter(e.target.value)}
                placeholder="Filter resource (rbac_guard, user, student)"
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
      title="Governance, RBAC & Employee Access"
      subtitle="5 Core Employee Roles, Specialist RBAC Matrix, Session Revocation & Security Audit Logs"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading governance...</div>}>
        <GovernanceContent />
      </Suspense>
    </AdminPortalShell>
  );
}
