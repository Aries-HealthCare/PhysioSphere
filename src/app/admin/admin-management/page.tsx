"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCcw, ShieldOff, UserCog, UserPlus } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import {
  EmptyState,
  ErrorState,
  PortalCard,
  TableSkeleton,
} from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface RoleRecord {
  key: string;
  name: string;
}

interface UserRecord {
  _id: string;
  email: string;
  accountType: string;
  roleKeys: string[];
  emailVerified: boolean;
  mfaEnabled?: boolean;
  status: string;
  lastLoginAt?: string | null;
  employeeProfile?: {
    fullName: string;
    employeeCode?: string | null;
    username?: string | null;
    phone?: string | null;
    department: string;
    designation: string;
    assignedCountryCodes: string[];
    isActive: boolean;
  } | null;
  activeSessionCount?: number;
}

const COUNTRY_SCOPE_OPTIONS = ["US", "CA", "AU", "UK", "IE", "AE"] as const;

export default function AdminManagementPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [roleDrafts, setRoleDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("Admissions & Counselling");
  const [designation, setDesignation] = useState("Admissions Counsellor");
  const [roleKey, setRoleKey] = useState("counselor");
  const [assignedCountryCodes, setAssignedCountryCodes] = useState<string[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [uRes, rRes] = await Promise.allSettled([
      apiClient.get<{ users: UserRecord[] }>("/admin/users?accountType=admin&limit=80"),
      apiClient.get<{ roles: RoleRecord[] }>("/admin/roles"),
    ]);
    if (uRes.status === "fulfilled") {
      setUsers(uRes.value.users || []);
      setRoleDrafts(
        Object.fromEntries(
          (uRes.value.users || [])
            .filter((u) => u.roleKeys.length > 0)
            .map((u) => [u._id, u.roleKeys[0]])
        )
      );
    }
    if (rRes.status === "fulfilled") setRoles(rRes.value.roles || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleProvision = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMsg(null);
    setErrMsg(null);
    try {
      await apiClient.post("/admin/users", {
        email: email.trim(),
        fullName: fullName.trim(),
        password,
        employeeCode: employeeCode.trim() || undefined,
        username: username.trim() || undefined,
        phone: phone.trim() || undefined,
        department: department.trim(),
        designation: designation.trim(),
        roleKeys: [roleKey],
        assignedCountryCodes,
      });
      setEmail("");
      setFullName("");
      setPassword("");
      setEmployeeCode("");
      setUsername("");
      setPhone("");
      setAssignedCountryCodes([]);
      setMsg("Employee account provisioned with mandatory MFA enrollment.");
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to create employee.");
    }
  };

  const handleAssignRole = async (u: UserRecord) => {
    const nextRole = roleDrafts[u._id];
    if (!nextRole || u.roleKeys[0] === nextRole) return;
    setMsg(null);
    setErrMsg(null);
    try {
      await apiClient.patch(`/admin/users/${u._id}/roles`, {
        roleKeys: [nextRole],
        reason: `Role updated to ${nextRole} via Admin Management`,
      });
      setMsg(`Updated role for ${u.email} to ${nextRole}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to update role.");
    }
  };

  const handleToggleStatus = async (u: UserRecord) => {
    setMsg(null);
    setErrMsg(null);
    try {
      const nextStatus = u.status === "suspended" ? "active" : "suspended";
      await apiClient.patch(`/admin/users/${u._id}/status`, {
        status: nextStatus,
        reason: `Account ${nextStatus} via Admin Management`,
      });
      setMsg(`Updated ${u.email} to ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to update account status.");
    }
  };

  const handleRevokeSessions = async (u: UserRecord) => {
    setMsg(null);
    setErrMsg(null);
    try {
      const res = await apiClient.post<{ revokedCount: number }>(
        `/admin/users/${u._id}/revoke-sessions`,
        { reason: "Manual session revocation via Admin Management" }
      );
      setMsg(`Revoked ${res.revokedCount} session(s) for ${u.email}.`);
      await loadData();
    } catch (err) {
      setErrMsg(err instanceof ApiClientError ? err.message : "Failed to revoke sessions.");
    }
  };

  return (
    <AdminPortalShell
      title="Admin Management"
      subtitle="Employee Accounts, Role Assignment, Account Status & Session Revocation"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Employee &amp; Admin Management ({users.length})
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Provision staff accounts with least-privilege RBAC roles and enforce MFA protection.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
            className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {errMsg && <ErrorState message={errMsg} />}
        {msg && (
          <div
            className="rounded-2xl border px-4 py-3 text-xs font-semibold"
            style={{
              backgroundColor: "var(--ps-badge-emerald-bg)",
              borderColor: "var(--ps-badge-emerald-border)",
              color: "var(--ps-badge-emerald-text)",
            }}
          >
            {msg}
          </div>
        )}

        <PortalCard className="space-y-4">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <UserPlus className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
            <span>Provision Employee Account</span>
          </h2>
          <form onSubmit={handleProvision} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full name"
              className="ps-input rounded-xl px-3 py-2"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Work email"
              className="ps-input rounded-xl px-3 py-2"
            />
            <input
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Temporary password (min 10 chars)"
              className="ps-input rounded-xl px-3 py-2"
            />
            <input
              type="text"
              value={employeeCode}
              onChange={(e) => setEmployeeCode(e.target.value)}
              placeholder="Employee ID (e.g. EMP-0009)"
              className="ps-input rounded-xl px-3 py-2 font-mono"
            />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username (optional)"
              className="ps-input rounded-xl px-3 py-2"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone with country code"
              className="ps-input rounded-xl px-3 py-2"
            />
            <input
              type="text"
              required
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Department"
              className="ps-input rounded-xl px-3 py-2"
            />
            <input
              type="text"
              required
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="Designation"
              className="ps-input rounded-xl px-3 py-2"
            />
            <div className="flex gap-2">
              <select
                value={roleKey}
                onChange={(e) => setRoleKey(e.target.value)}
                aria-label="Employee role"
                className="ps-input flex-1 rounded-xl px-3 py-2"
              >
                {roles.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.name}
                  </option>
                ))}
              </select>
              <button type="submit" className="ps-btn-accent rounded-xl px-4 py-2 font-semibold">
                Create
              </button>
            </div>
            <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center gap-3 pt-1">
              <span className="font-semibold" style={{ color: "var(--ps-text-secondary)" }}>
                Country Access Scope (leave unchecked for Global):
              </span>
              {COUNTRY_SCOPE_OPTIONS.map((code) => (
                <label key={code} className="inline-flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={assignedCountryCodes.includes(code)}
                    onChange={() =>
                      setAssignedCountryCodes((prev) =>
                        prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
                      )
                    }
                  />
                  <span>{code}</span>
                </label>
              ))}
            </div>
          </form>
        </PortalCard>

        <PortalCard>
          {loading ? (
            <TableSkeleton rows={5} />
          ) : users.length === 0 ? (
            <EmptyState
              title="No employee accounts found"
              description="Provision staff accounts above to manage workspace roles and sessions."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase"
                    style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-secondary)" }}
                  >
                    <th className="py-2.5 pr-4">Employee</th>
                    <th className="py-2.5 pr-4">Department &amp; Scope</th>
                    <th className="py-2.5 pr-4">Role Assignment</th>
                    <th className="py-2.5 pr-4">Status, MFA &amp; Login</th>
                    <th className="py-2.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} className="border-b last:border-b-0" style={{ borderColor: "var(--ps-border)" }}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2 font-semibold">
                          <UserCog className="h-3.5 w-3.5" style={{ color: "var(--ps-blue)" }} />
                          <span>{u.employeeProfile?.fullName || u.email}</span>
                          {u.employeeProfile?.employeeCode && (
                            <span
                              className="rounded px-1.5 py-0.5 font-mono text-[10px]"
                              style={{
                                backgroundColor: "var(--ps-surface-muted)",
                                color: "var(--ps-text-secondary)",
                              }}
                            >
                              {u.employeeProfile.employeeCode}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                          {u.email}
                          {u.employeeProfile?.phone ? ` · ${u.employeeProfile.phone}` : ""}
                        </div>
                      </td>
                      <td className="py-3 pr-4" style={{ color: "var(--ps-text-secondary)" }}>
                        <div>{u.employeeProfile?.designation || "Staff"}</div>
                        <div className="text-[11px]">
                          {u.employeeProfile?.department || "Operations"} ·{" "}
                          {u.employeeProfile?.assignedCountryCodes?.length
                            ? u.employeeProfile.assignedCountryCodes.join(", ")
                            : "Global"}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-1.5">
                          <select
                            aria-label={`Assign role for ${u.email}`}
                            value={roleDrafts[u._id] || u.roleKeys[0] || ""}
                            onChange={(e) =>
                              setRoleDrafts((prev) => ({ ...prev, [u._id]: e.target.value }))
                            }
                            className="ps-input rounded-lg px-2 py-1 text-xs"
                          >
                            {roles.map((r) => (
                              <option key={r.key} value={r.key}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => void handleAssignRole(u)}
                            className="ps-btn-secondary rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                          >
                            Save
                          </button>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge status={u.status} />
                          <StatusBadge
                            status={u.mfaEnabled ? "verified" : "pending"}
                            customLabel={u.mfaEnabled ? "MFA On" : "MFA Pending"}
                          />
                        </div>
                        <div className="mt-1 text-[10px]" style={{ color: "var(--ps-text-muted)" }}>
                          Last login:{" "}
                          {u.lastLoginAt
                            ? new Date(u.lastLoginAt).toLocaleString("en-IN", {
                                dateStyle: "short",
                                timeStyle: "short",
                              })
                            : "Never"}
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleToggleStatus(u)}
                            className="ps-btn-secondary rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                          >
                            {u.status === "suspended" ? "Activate" : "Suspend"}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleRevokeSessions(u)}
                            className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                          >
                            <ShieldOff className="h-3 w-3" />
                            <span>Revoke ({u.activeSessionCount ?? 0})</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </PortalCard>
      </div>
    </AdminPortalShell>
  );
}
