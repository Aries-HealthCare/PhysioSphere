"use client";

import React, { useCallback, useEffect, useState } from "react";
import { KeyRound, RefreshCcw } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import {
  EmptyState,
  ErrorState,
  FilterBar,
  PortalCard,
  TableSkeleton,
} from "@/components/admin/ui/PortalPrimitives";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface AuditRecord {
  _id: string;
  actorUserId?: string | null;
  actorAccountType?: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  ipAddress?: string;
  createdAt: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRecord[]>([]);
  const [actionFilter, setActionFilter] = useState("");
  const [resourceFilter, setResourceFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: "80" });
      if (actionFilter.trim()) params.set("action", actionFilter.trim());
      if (resourceFilter.trim()) params.set("resourceType", resourceFilter.trim());
      const res = await apiClient.get<{ logs: AuditRecord[] }>(`/admin/audit-logs?${params.toString()}`);
      setLogs(res.logs || []);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load audit logs.");
    } finally {
      setLoading(false);
    }
  }, [actionFilter, resourceFilter]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  return (
    <AdminPortalShell
      title="Audit Logs"
      subtitle="Immutable Security, Authentication, Role Change & Operational Audit Trail"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Security &amp; Audit Logs ({logs.length})
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Tamper-protected operational and authentication audit trail (isolated from the Executive Dashboard).
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadLogs()}
            className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        <FilterBar
          searchValue={actionFilter}
          onSearchChange={setActionFilter}
          searchPlaceholder="Filter by action (e.g. MFA_LOGIN_SUCCESS, ROLE_UPDATED)..."
        >
          <input
            type="text"
            name="audit-resource-filter"
            aria-label="Filter by resource type"
            value={resourceFilter}
            onChange={(e) => setResourceFilter(e.target.value)}
            placeholder="Resource type (user, order, exam...)"
            className="ps-input rounded-xl px-3 py-2 text-xs"
          />
        </FilterBar>

        {error && <ErrorState message={error} onRetry={() => void loadLogs()} />}

        <PortalCard>
          {loading ? (
            <TableSkeleton rows={6} />
          ) : logs.length === 0 ? (
            <EmptyState
              title="No audit events match filter"
              description="Try clearing the action or resource filter."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className="border-b text-[11px] uppercase"
                    style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-secondary)" }}
                  >
                    <th className="py-2.5 pr-4">Action</th>
                    <th className="py-2.5 pr-4">Resource</th>
                    <th className="py-2.5 pr-4">Actor Type</th>
                    <th className="py-2.5">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id} className="border-b last:border-b-0" style={{ borderColor: "var(--ps-border)" }}>
                      <td className="py-3 pr-4">
                        <span className="inline-flex items-center gap-1.5 font-mono font-semibold" style={{ color: "var(--ps-blue)" }}>
                          <KeyRound className="h-3 w-3 shrink-0" />
                          <span>{log.action}</span>
                        </span>
                      </td>
                      <td className="py-3 pr-4" style={{ color: "var(--ps-text-secondary)" }}>
                        {log.resourceType}
                        {log.resourceId ? ` · ${log.resourceId}` : ""}
                      </td>
                      <td className="py-3 pr-4 capitalize">{log.actorAccountType || "system"}</td>
                      <td className="py-3 tabular-nums" style={{ color: "var(--ps-text-secondary)" }}>
                        {new Date(log.createdAt).toLocaleString()}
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
