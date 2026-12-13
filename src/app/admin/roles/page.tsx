"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Lock, RefreshCcw, ShieldCheck } from "lucide-react";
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
  description: string;
  requiresMfa: boolean;
  isSystem?: boolean;
  permissions: string[];
}

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [primaryKeys, setPrimaryKeys] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<{ roles: RoleRecord[]; primaryRoleKeys?: string[] }>("/admin/roles");
      setRoles(res.roles || []);
      setPrimaryKeys(res.primaryRoleKeys || []);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load RBAC roles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRoles();
  }, [loadRoles]);

  return (
    <AdminPortalShell
      title="Role Management"
      subtitle="RBAC Permission Matrix, MFA Enforcement & Least-Privilege Employee Roles"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Role &amp; Permission Matrix ({roles.length})
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Authoritative backend RBAC roles governing Admin Management and employee workspaces.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/admin-management/" className="ps-btn-accent rounded-xl px-4 py-2 text-xs font-semibold">
              Assign Roles to Staff →
            </Link>
            <button
              type="button"
              onClick={() => void loadRoles()}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {error && <ErrorState message={error} onRetry={() => void loadRoles()} />}

        {loading ? (
          <PortalCard>
            <TableSkeleton rows={6} />
          </PortalCard>
        ) : roles.length === 0 ? (
          <EmptyState
            title="No roles defined"
            description="Run core RBAC role seed to inspect system and custom roles."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {roles.map((r) => {
              const isCore = primaryKeys.includes(r.key);
              return (
                <PortalCard key={r.key} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
                      <h2 className="text-sm font-bold">{r.name}</h2>
                      {isCore && <StatusBadge status="active" customLabel="Core Role" />}
                    </div>
                    <code className="font-mono text-xs" style={{ color: "var(--ps-blue)" }}>
                      {r.key}
                    </code>
                  </div>
                  <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
                    {r.description}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-semibold" style={{ color: "var(--ps-emerald)" }}>
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>{r.requiresMfa ? "MFA Mandatory" : "MFA Optional"}</span>
                    </span>
                    <span style={{ color: "var(--ps-text-secondary)" }}>
                      {r.permissions.length} permission(s)
                    </span>
                  </div>
                  <div
                    className="rounded-xl border p-2.5 font-mono text-[11px]"
                    style={{
                      backgroundColor: "var(--ps-surface-muted)",
                      borderColor: "var(--ps-border)",
                      color: "var(--ps-text-secondary)",
                    }}
                  >
                    {r.permissions.join(", ")}
                  </div>
                </PortalCard>
              );
            })}
          </div>
        )}
      </div>
    </AdminPortalShell>
  );
}
