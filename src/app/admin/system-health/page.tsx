"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Calendar,
  Cpu,
  Database,
  Globe,
  Mail,
  MessageSquare,
  Play,
  RefreshCcw,
  RotateCcw,
  Server,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import {
  EmptyState,
  ErrorState,
  PortalCard,
  TableSkeleton,
} from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface SystemHealthPayload {
  checkedAt: string;
  overallStatus: "operational" | "degraded";
  issues: string[];
  frontend?: { configuredOrigin: string };
  api: {
    status: string;
    environment: string;
    apiVersion: string;
    nodeVersion: string;
    uptimeSeconds: number;
    probeLatencyMs?: number;
    memoryRssMb?: number;
    heapUsedMb?: number;
  };
  database: { connected: boolean; latencyMs: number; databaseName: string };
  email: { provider: string; smtpHost: string; smtpPort: number; emailFrom: string; warnings: string[] };
  payments: { provider: string; configured: boolean; webhookConfigured: boolean };
  googleCalendar?: { configured: boolean; connectedFacultyCount: number };
  whatsapp?: { configured: boolean };
  notifications?: { failedCount: number; queuedCount: number };
  webhooks?: { recentProcessed24h: number; recentFailed24h: number };
  storage: { provider: string; configured: boolean; bucket: string | null };
  jobs: { pending: number; leased: number; completed: number; deadLetter: number };
  examinationEngine: { activeInProgressAttempts: number; openInterventions: number };
  recentErrors?: Array<{
    action: string;
    resourceType: string;
    resourceId: string | null;
    createdAt: string;
    message: string;
  }>;
}

interface BackgroundJobItem {
  _id: string;
  jobType: string;
  status: string;
  attempts: number;
  maxAttempts: number;
  lastError: string | null;
}

export default function AdminSystemHealthPage() {
  const [health, setHealth] = useState<SystemHealthPayload | null>(null);
  const [jobs, setJobs] = useState<BackgroundJobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [hRes, jRes] = await Promise.allSettled([
      apiClient.get<SystemHealthPayload>("/admin/system-health"),
      apiClient.get<{ jobs: BackgroundJobItem[] }>("/settings/jobs"),
    ]);
    if (hRes.status === "fulfilled") setHealth(hRes.value);
    else if (hRes.reason instanceof ApiClientError) setError(hRes.reason.message);
    if (jRes.status === "fulfilled") setJobs(jRes.value.jobs || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRunJobs = async () => {
    setFeedback(null);
    setError(null);
    try {
      const res = await apiClient.post<{ summary: { processed: number; succeeded: number } }>(
        "/settings/jobs/run-now",
        {}
      );
      setFeedback(`Processed ${res.summary.processed} job(s) · ${res.summary.succeeded} succeeded.`);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to run background jobs.");
    }
  };

  const handleRetryJob = async (jobId: string) => {
    setFeedback(null);
    setError(null);
    try {
      await apiClient.post(`/settings/jobs/${jobId}/retry`, {});
      setFeedback("Dead-letter job requeued.");
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to retry job.");
    }
  };

  return (
    <AdminPortalShell
      title="System Health"
      subtitle="Live Infrastructure Telemetry, Database Latency, Integrations & Background Queue"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--ps-text-primary)]">
              System Health &amp; Telemetry
            </h1>
            <p className="text-xs text-[var(--ps-text-secondary)]">
              Genuine runtime health checks across Express API, MongoDB, third-party integrations, webhooks, and worker queues.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleRunJobs()}
              className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Run Due Jobs</span>
            </button>
            <button
              type="button"
              onClick={() => void loadData()}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {error && <ErrorState message={error} onRetry={() => void loadData()} />}
        {feedback && (
          <div
            className="rounded-2xl border px-4 py-3 text-xs font-semibold"
            style={{
              backgroundColor: "var(--ps-badge-emerald-bg)",
              borderColor: "var(--ps-badge-emerald-border)",
              color: "var(--ps-badge-emerald-text)",
            }}
          >
            {feedback}
          </div>
        )}

        {health && health.issues.length > 0 && (
          <PortalCard className="border-amber-500/35 bg-amber-500/5 p-4 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div className="space-y-1">
                <p className="font-bold text-[var(--ps-text-primary)]">
                  Environment &amp; Integration Notices ({health.issues.length})
                </p>
                <ul className="list-disc pl-4 space-y-0.5 text-[var(--ps-text-secondary)]">
                  {health.issues.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              </div>
            </div>
          </PortalCard>
        )}

        {loading && !health ? (
          <PortalCard>
            <TableSkeleton rows={5} />
          </PortalCard>
        ) : health ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <PortalCard className="space-y-2 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[var(--ps-text-primary)]">
                  <Server className="h-4 w-4 text-[var(--ps-accent)]" />
                  <span>Backend API ({health.api.apiVersion})</span>
                </span>
                <StatusBadge status={health.api.status === "online" ? "operational" : "degraded"} />
              </div>
              <p className="text-xs text-[var(--ps-text-secondary)]">
                Env: <strong>{health.api.environment}</strong> · Node {health.api.nodeVersion} · Uptime{" "}
                {health.api.uptimeSeconds}s
              </p>
              <p className="text-[11px] font-mono text-[var(--ps-text-secondary)]">
                Probe: {health.api.probeLatencyMs ?? 0}ms · Memory: {health.api.heapUsedMb ?? 0} /{" "}
                {health.api.memoryRssMb ?? 0} MB
              </p>
            </PortalCard>

            <PortalCard className="space-y-2 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[var(--ps-text-primary)]">
                  <Database className="h-4 w-4 text-[var(--ps-accent)]" />
                  <span>MongoDB Database</span>
                </span>
                <StatusBadge status={health.database.connected ? "operational" : "failed"} />
              </div>
              <p className="text-xs text-[var(--ps-text-secondary)]">
                DB: <strong>{health.database.databaseName}</strong>
              </p>
              <p className="text-[11px] font-mono text-[var(--ps-text-secondary)]">
                Live Ping Latency: <strong>{health.database.latencyMs}ms</strong>
              </p>
            </PortalCard>

            <PortalCard className="space-y-2 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[var(--ps-text-primary)]">
                  <Globe className="h-4 w-4 text-[var(--ps-accent)]" />
                  <span>Frontend &amp; Examination Engine</span>
                </span>
                <StatusBadge status="operational" customLabel="Active" />
              </div>
              <p className="text-xs text-[var(--ps-text-secondary)]">
                Origin: <code className="text-[11px]">{health.frontend?.configuredOrigin || "localhost"}</code>
              </p>
              <p className="text-[11px] text-[var(--ps-text-secondary)]">
                Active Exam Attempts: <strong>{health.examinationEngine.activeInProgressAttempts}</strong> · Open
                Interventions: <strong>{health.examinationEngine.openInterventions}</strong>
              </p>
            </PortalCard>

            <PortalCard className="space-y-2 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[var(--ps-text-primary)]">
                  <Activity className="h-4 w-4 text-[var(--ps-accent)]" />
                  <span>Razorpay &amp; Webhooks</span>
                </span>
                <StatusBadge
                  status={health.payments.configured ? "operational" : "degraded"}
                  customLabel={health.payments.configured ? "Configured" : "Not Configured"}
                />
              </div>
              <p className="text-xs text-[var(--ps-text-secondary)]">
                Keys: <strong>{health.payments.configured ? "Set" : "Missing"}</strong> · Webhook Secret:{" "}
                <strong>{health.payments.webhookConfigured ? "Set" : "Missing"}</strong>
              </p>
              <p className="text-[11px] text-[var(--ps-text-secondary)]">
                24h Webhooks — Processed: {health.webhooks?.recentProcessed24h ?? 0} · Failed:{" "}
                {health.webhooks?.recentFailed24h ?? 0}
              </p>
            </PortalCard>

            <PortalCard className="space-y-2 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[var(--ps-text-primary)]">
                  <Calendar className="h-4 w-4 text-[var(--ps-accent)]" />
                  <span>Google Calendar &amp; Meet</span>
                </span>
                <StatusBadge
                  status={health.googleCalendar?.configured ? "operational" : "degraded"}
                  customLabel={health.googleCalendar?.configured ? "Configured" : "Not Configured"}
                />
              </div>
              <p className="text-xs text-[var(--ps-text-secondary)]">
                Connected Faculty Calendars: <strong>{health.googleCalendar?.connectedFacultyCount ?? 0}</strong>
              </p>
              <p className="text-[11px] text-[var(--ps-text-secondary)]">
                OAuth2 conference links provisioned dynamically when authorised.
              </p>
            </PortalCard>

            <PortalCard className="space-y-2 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[var(--ps-text-primary)]">
                  <MessageSquare className="h-4 w-4 text-[var(--ps-accent)]" />
                  <span>WhatsApp &amp; Private Storage</span>
                </span>
                <StatusBadge
                  status={health.whatsapp?.configured ? "operational" : "degraded"}
                  customLabel={health.whatsapp?.configured ? "WA Active" : "WA Not Configured"}
                />
              </div>
              <p className="text-xs text-[var(--ps-text-secondary)]">
                WhatsApp Cloud API: <strong>{health.whatsapp?.configured ? "Ready" : "Not Configured"}</strong>
              </p>
              <p className="text-[11px] text-[var(--ps-text-secondary)]">
                Storage ({health.storage.provider}):{" "}
                <strong>{health.storage.configured ? health.storage.bucket || "Configured" : "Not Configured"}</strong>
              </p>
            </PortalCard>

            <PortalCard className="space-y-2 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[var(--ps-text-primary)]">
                  <Mail className="h-4 w-4 text-[var(--ps-accent)]" />
                  <span>Email &amp; Notifications</span>
                </span>
                <StatusBadge
                  status={health.email.warnings.length > 0 ? "degraded" : "operational"}
                  customLabel={health.email.provider.toUpperCase()}
                />
              </div>
              <p className="text-xs text-[var(--ps-text-secondary)]">
                From: <strong>{health.email.emailFrom}</strong>
              </p>
              <p className="text-[11px] text-[var(--ps-text-secondary)]">
                Queued: {health.notifications?.queuedCount ?? 0} · Failed Notifications:{" "}
                {health.notifications?.failedCount ?? 0}
              </p>
            </PortalCard>

            <PortalCard className="space-y-2 p-4 md:col-span-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[var(--ps-text-primary)]">
                  <Cpu className="h-4 w-4 text-[var(--ps-accent)]" />
                  <span>Background Queue Telemetry</span>
                </span>
                <StatusBadge status={health.jobs.deadLetter > 0 ? "degraded" : "operational"} />
              </div>
              <div className="grid grid-cols-4 gap-2 pt-1 text-center text-xs">
                <div className="ps-card-muted rounded-lg p-2">
                  <div className="text-[10px] uppercase text-[var(--ps-text-secondary)]">Pending</div>
                  <div className="text-sm font-bold text-[var(--ps-text-primary)]">{health.jobs.pending}</div>
                </div>
                <div className="ps-card-muted rounded-lg p-2">
                  <div className="text-[10px] uppercase text-[var(--ps-text-secondary)]">Leased</div>
                  <div className="text-sm font-bold text-[var(--ps-text-primary)]">{health.jobs.leased}</div>
                </div>
                <div className="ps-card-muted rounded-lg p-2">
                  <div className="text-[10px] uppercase text-[var(--ps-text-secondary)]">Completed</div>
                  <div className="text-sm font-bold text-emerald-600">{health.jobs.completed}</div>
                </div>
                <div className="ps-card-muted rounded-lg p-2">
                  <div className="text-[10px] uppercase text-[var(--ps-text-secondary)]">Dead Letter</div>
                  <div className="text-sm font-bold text-rose-600">{health.jobs.deadLetter}</div>
                </div>
              </div>
            </PortalCard>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <PortalCard className="space-y-3 p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--ps-text-primary)]">
              <Cpu className="h-4 w-4 text-[var(--ps-accent)]" />
              <span>Background Jobs Queue ({jobs.length})</span>
            </h2>
            {jobs.length === 0 ? (
              <EmptyState
                title="No queued background jobs"
                description="Email dispatches, invoice jobs, and entitlement reminders appear here."
              />
            ) : (
              <div className="space-y-2 text-xs">
                {jobs.slice(0, 12).map((j) => (
                  <div
                    key={j._id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2"
                    style={{ backgroundColor: "var(--ps-surface-muted)", borderColor: "var(--ps-border)" }}
                  >
                    <div>
                      <strong className="font-mono">{j.jobType}</strong>
                      <span className="ml-2 text-[var(--ps-text-secondary)]">
                        Attempts {j.attempts}/{j.maxAttempts}
                      </span>
                      {j.lastError && <p className="text-[11px] text-rose-600">{j.lastError}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={j.status} />
                      {j.status === "dead_letter" && (
                        <button
                          type="button"
                          onClick={() => void handleRetryJob(j._id)}
                          className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Retry</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </PortalCard>

          <PortalCard className="space-y-3 p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--ps-text-primary)]">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              <span>Recent Application &amp; Integration Errors</span>
            </h2>
            {!health?.recentErrors || health.recentErrors.length === 0 ? (
              <EmptyState
                title="No recent failure events"
                description="Webhook verification failures, SMTP errors, or failed actions will surface here."
              />
            ) : (
              <div className="space-y-2 text-xs">
                {health.recentErrors.map((err, idx) => (
                  <div
                    key={`${err.action}-${idx}`}
                    className="rounded-xl border px-3 py-2.5"
                    style={{ backgroundColor: "var(--ps-surface-muted)", borderColor: "var(--ps-border)" }}
                  >
                    <div className="flex items-center justify-between">
                      <strong className="font-mono text-rose-600">{err.action}</strong>
                      <span className="text-[10px] text-[var(--ps-text-secondary)]">
                        {new Date(err.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--ps-text-secondary)]">{err.message}</p>
                  </div>
                ))}
              </div>
            )}
          </PortalCard>
        </div>
      </div>
    </AdminPortalShell>
  );
}
