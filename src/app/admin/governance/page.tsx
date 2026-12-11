"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Activity, ExternalLink, Globe2, Lock, Users } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { apiClient } from "@/lib/apiClient";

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
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    const [rRes, uRes, aRes] = await Promise.allSettled([
      apiClient.get<{ roles: RoleRecord[] }>("/admin/roles"),
      apiClient.get<{ users: UserRecord[] }>("/admin/users?limit=40"),
      apiClient.get<{ logs: AuditRecord[] }>("/admin/audit-logs?limit=50"),
    ]);
    if (rRes.status === "fulfilled") setRoles(rRes.value.roles);
    if (uRes.status === "fulfilled") setUsers(uRes.value.users);
    if (aRes.status === "fulfilled") setLogs(aRes.value.logs);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleToggleStatus = async (u: UserRecord) => {
    const nextStatus = u.status === "suspended" ? "active" : "suspended";
    await apiClient.patch(`/admin/users/${u._id}/status`, {
      status: nextStatus,
      reason: "Updated from Admin Governance Console",
    });
    setMsg(`Updated ${u.email} status to ${nextStatus}.`);
    await loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["roles", `Roles & Permissions (${roles.length})`],
          ["users", `User Accounts (${users.length})`],
          ["audit", `Audit Logs (${logs.length})`],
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

      {msg && <p className="text-xs text-emerald-300">{msg}</p>}

      {tab === "roles" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Lock className="h-5 w-5 text-[#D4AF37]" />
            <span>Enterprise 13-Role RBAC Matrix ({roles.length})</span>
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
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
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
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-slate-200">
                  {u.status}
                </span>
                <button
                  type="button"
                  onClick={() => void handleToggleStatus(u)}
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10"
                >
                  {u.status === "suspended" ? "Reactivate" : "Suspend"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "audit" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-2">
          <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-white">
            <Activity className="h-5 w-5 text-[#38BDF8]" />
            <span>Security, Financial &amp; Administrative Audit Logs ({logs.length})</span>
          </h2>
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

      {tab === "content" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-4">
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
      title="Governance, RBAC & Audit"
      subtitle="13 Enterprise Roles, User Access Control, Security Audit Trail & SEO Directory"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading governance...</div>}>
        <GovernanceContent />
      </Suspense>
    </AdminPortalShell>
  );
}
