"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  KeyRound,
  RefreshCcw,
  Shield,
  X,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import {
  EmptyState,
  ErrorState,
  FilterBar,
  PortalCard,
  TableSkeleton,
} from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import {
  apiClient,
  ApiClientError,
  getAccessToken,
  getApiBaseUrl,
  refreshSessionSingleFlight,
} from "@/lib/apiClient";

interface AuditRecord {
  _id: string;
  actorUserId?: string | null;
  actorEmail?: string | null;
  actorAccountType?: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  requestId?: string | null;
  ipAddress?: string | null;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRecord[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState("");
  const [resourceFilter, setResourceFilter] = useState("");
  const [actorTypeFilter, setActorTypeFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedLog, setSelectedLog] = useState<AuditRecord | null>(null);
  const [exporting, setExporting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const buildQueryParams = useCallback(
    (includePagination: boolean) => {
      const params = new URLSearchParams();
      if (includePagination) {
        params.set("page", String(page));
        params.set("limit", "25");
      }
      if (actionFilter.trim()) params.set("search", actionFilter.trim());
      if (resourceFilter.trim()) params.set("resourceType", resourceFilter.trim());
      if (actorTypeFilter) params.set("actorAccountType", actorTypeFilter);
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      return params;
    },
    [page, actionFilter, resourceFilter, actorTypeFilter, fromDate, toDate]
  );

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = buildQueryParams(true);
      const res = await apiClient.get<{ logs: AuditRecord[] }>(`/admin/audit-logs?${params.toString()}`);
      setLogs(res.logs || []);
      // Note: apiClient unwraps `data`, so fallback gracefully if meta isn't attached
      const count = res.logs?.length ?? 0;
      setMeta((prev) => ({
        ...prev,
        page,
        total: count < 25 && page === 1 ? count : Math.max(prev.total, page * 25),
        totalPages: count === 25 ? page + 1 : page,
      }));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load audit logs.");
    } finally {
      setLoading(false);
    }
  }, [buildQueryParams, page]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const handleExportCsv = async () => {
    setExporting(true);
    setError(null);
    try {
      const params = buildQueryParams(false);
      const url = `${getApiBaseUrl()}/admin/audit-logs/export?${params.toString()}`;
      let token = getAccessToken();
      let res = await fetch(url, {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.status === 401) {
        await refreshSessionSingleFlight();
        token = getAccessToken();
        res = await fetch(url, {
          credentials: "include",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
      }
      if (!res.ok) throw new Error(`Export failed with HTTP ${res.status}`);
      const blob = await res.blob();
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = `physiosphere-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(dlUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to export audit logs CSV.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <AdminPortalShell
      title="Audit Logs"
      subtitle="Immutable Security, Authentication, Role Change, Content & Financial Audit Trail"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--ps-text-primary)]">
              Security &amp; Audit Logs ({logs.length} on page {page})
            </h1>
            <p className="text-xs text-[var(--ps-text-secondary)]">
              Append-only operational and security audit trail isolated from the Executive Dashboard. Secret fields are automatically redacted.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleExportCsv()}
              className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{exporting ? "Exporting..." : "Export CSV"}</span>
            </button>
            <button
              type="button"
              onClick={() => void loadLogs()}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <PortalCard className="flex items-center gap-3 p-3.5 text-xs">
          <Shield className="h-4 w-4 shrink-0 text-emerald-600" />
          <span className="text-[var(--ps-text-secondary)]">
            <strong className="text-[var(--ps-text-primary)]">Tamper Protection Enabled:</strong> Records in{" "}
            <code>audit_logs</code> are append-only; update and delete mutations are rejected at the persistence layer.
          </span>
        </PortalCard>

        <FilterBar
          searchValue={actionFilter}
          onSearchChange={(v) => {
            setPage(1);
            setActionFilter(v);
          }}
          searchPlaceholder="Search action, resource ID (e.g. CONTENT_ITEM_PUBLISHED)..."
        >
          <input
            type="text"
            name="audit-resource-filter"
            aria-label="Filter by resource type"
            value={resourceFilter}
            onChange={(e) => {
              setPage(1);
              setResourceFilter(e.target.value);
            }}
            placeholder="Resource type (user, content_item...)"
            className="ps-input rounded-xl px-3 py-2 text-xs"
          />
          <select
            aria-label="Filter by actor type"
            value={actorTypeFilter}
            onChange={(e) => {
              setPage(1);
              setActorTypeFilter(e.target.value);
            }}
            className="ps-input rounded-xl px-3 py-2 text-xs"
          >
            <option value="">All Actors</option>
            <option value="admin">Admin</option>
            <option value="student">Student</option>
            <option value="system">System</option>
          </select>
          <input
            type="date"
            aria-label="From date"
            value={fromDate}
            onChange={(e) => {
              setPage(1);
              setFromDate(e.target.value);
            }}
            className="ps-input rounded-xl px-2.5 py-2 text-xs"
          />
          <input
            type="date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => {
              setPage(1);
              setToDate(e.target.value);
            }}
            className="ps-input rounded-xl px-2.5 py-2 text-xs"
          />
        </FilterBar>

        {error && <ErrorState message={error} onRetry={() => void loadLogs()} />}

        <PortalCard>
          {loading ? (
            <TableSkeleton rows={6} />
          ) : logs.length === 0 ? (
            <EmptyState
              title="No audit events match filter"
              description="Try clearing search, resource type, or date bounds."
            />
          ) : (
            <div className="space-y-3">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr
                      className="border-b text-[11px] uppercase"
                      style={{ borderColor: "var(--ps-border)", color: "var(--ps-text-secondary)" }}
                    >
                      <th className="py-2.5 pr-4">Action</th>
                      <th className="py-2.5 pr-4">Resource</th>
                      <th className="py-2.5 pr-4">Actor</th>
                      <th className="py-2.5 pr-4">Timestamp</th>
                      <th className="py-2.5 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log._id} className="border-b last:border-b-0" style={{ borderColor: "var(--ps-border)" }}>
                        <td className="py-3 pr-4">
                          <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[var(--ps-accent)]">
                            <KeyRound className="h-3 w-3 shrink-0" />
                            <span>{log.action}</span>
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-[var(--ps-text-secondary)]">
                          <strong className="text-[var(--ps-text-primary)]">{log.resourceType}</strong>
                          {log.resourceId ? ` · ${log.resourceId}` : ""}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-1.5">
                            <StatusBadge
                              status={log.actorAccountType === "admin" ? "active" : "info"}
                              customLabel={log.actorAccountType || "system"}
                            />
                            <span className="truncate max-w-[180px] text-[var(--ps-text-secondary)]">
                              {log.actorEmail || (log.actorUserId ? `${log.actorUserId.slice(-6)}` : "system")}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 tabular-nums text-[var(--ps-text-secondary)]">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedLog(log)}
                            className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Inspect</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--ps-border)] pt-3 text-xs text-[var(--ps-text-secondary)]">
                <span>Page {meta.page}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    disabled={logs.length < 25}
                    onClick={() => setPage((p) => p + 1)}
                    className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </PortalCard>
      </div>

      {/* Audit Metadata Inspection Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="ps-card w-full max-w-xl rounded-2xl p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--ps-border)] pb-3">
              <div>
                <h2 className="font-mono text-sm font-bold text-[var(--ps-accent)]">{selectedLog.action}</h2>
                <p className="text-[11px] text-[var(--ps-text-secondary)]">
                  {new Date(selectedLog.createdAt).toLocaleString()} · Request {selectedLog.requestId || "n/a"}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close audit detail modal"
                onClick={() => setSelectedLog(null)}
                className="rounded-lg p-1 text-[var(--ps-text-secondary)] hover:bg-[var(--ps-surface-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface-muted)] p-3">
                <div>
                  <span className="text-[10px] uppercase text-[var(--ps-text-secondary)]">Actor</span>
                  <p className="font-semibold text-[var(--ps-text-primary)]">
                    {selectedLog.actorEmail || selectedLog.actorAccountType || "system"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-[var(--ps-text-secondary)]">Resource Target</span>
                  <p className="font-semibold text-[var(--ps-text-primary)]">
                    {selectedLog.resourceType} {selectedLog.resourceId ? `(${selectedLog.resourceId})` : ""}
                  </p>
                </div>
              </div>

              <div>
                <span className="mb-1 block text-[11px] font-semibold text-[var(--ps-text-primary)]">
                  Change &amp; Event Metadata
                </span>
                <pre className="max-h-72 overflow-auto rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface-muted)] p-3 font-mono text-[11px] text-[var(--ps-text-primary)]">
                  {JSON.stringify(selectedLog.metadata ?? {}, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminPortalShell>
  );
}
