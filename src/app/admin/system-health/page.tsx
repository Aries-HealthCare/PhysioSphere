"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Cpu, Play, RefreshCcw, RotateCcw, Server } from "lucide-react";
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
  api: { status: string; environment: string; apiVersion: string; nodeVersion: string; uptimeSeconds: number };
  database: { connected: boolean; latencyMs: number; databaseName: string };
  email: { provider: string; smtpHost: string; smtpPort: number; emailFrom: string; warnings: string[] };
  payments: { provider: string; configured: boolean; webhookConfigured: boolean };
  storage: { provider: string; configured: boolean; bucket: string | null };
  jobs: { pending: number; leased: number; completed: number; deadLetter: number };
  examinationEngine: { activeInProgressAttempts: number; openInterventions: number };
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
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              System Health &amp; Telemetry
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Live operational diagnostics across Express API, MongoDB, Email, Razorpay, and job workers.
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

        {loading && !health ? (
          <PortalCard>
            <TableSkeleton rows={4} />
          </PortalCard>
        ) : health ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <PortalCard className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold">
                  <Server className="h-4 w-4" style={{ color: "var(--ps-blue)" }} />
                  <span>Backend API</span>
                </span>
                <StatusBadge status={health.overallStatus} />
              </div>
              <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
                Env: <strong>{health.api.environment}</strong> · Node {health.api.nodeVersion} · Uptime{" "}
                {health.api.uptimeSeconds}s
              </p>
            </PortalCard>

            <PortalCard className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">MongoDB Database</span>
                <StatusBadge status={health.database.connected ? "operational" : "failed"} />
              </div>
              <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
                DB: <strong>{health.database.databaseName}</strong> · Ping {health.database.latencyMs}ms
              </p>
            </PortalCard>

            <PortalCard className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Razorpay Payments</span>
                <StatusBadge
                  status={health.payments.webhookConfigured ? "operational" : "degraded"}
                  customLabel={health.payments.webhookConfigured ? "Webhook Ready" : "Webhook Pending"}
                />
              </div>
              <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
                Keys Configured: <strong>{health.payments.configured ? "Yes" : "No"}</strong> · Webhook
                Secret: <strong>{health.payments.webhookConfigured ? "Yes" : "Missing"}</strong>
              </p>
            </PortalCard>

            <PortalCard className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Email &amp; SMTP</span>
                <StatusBadge status={health.email.warnings.length ? "degraded" : "operational"} />
              </div>
              <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
                Provider: <strong>{health.email.provider}</strong> · From: {health.email.emailFrom}
              </p>
            </PortalCard>

            <PortalCard className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Private Storage</span>
                <StatusBadge status={health.storage.configured ? "operational" : "degraded"} />
              </div>
              <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
                Provider: <strong>{health.storage.provider || "local"}</strong> · Bucket:{" "}
                {health.storage.bucket || "default"}
              </p>
            </PortalCard>

            <PortalCard className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">Background Queue</span>
                <StatusBadge status={health.jobs.deadLetter > 0 ? "degraded" : "operational"} />
              </div>
              <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
                Pending: {health.jobs.pending} · Completed: {health.jobs.completed} · Dead Letter:{" "}
                {health.jobs.deadLetter}
              </p>
            </PortalCard>
          </div>
        ) : null}

        <PortalCard className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Cpu className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
            <span>Background Jobs Queue ({jobs.length})</span>
          </h2>
          {jobs.length === 0 ? (
            <EmptyState
              title="No queued background jobs"
              description="Email dispatches, invoice jobs, and entitlement reminders appear here."
            />
          ) : (
            <div className="space-y-2 text-xs">
              {jobs.map((j) => (
                <div
                  key={j._id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2"
                  style={{ backgroundColor: "var(--ps-surface-muted)", borderColor: "var(--ps-border)" }}
                >
                  <div>
                    <strong className="font-mono">{j.jobType}</strong>
                    <span className="ml-2" style={{ color: "var(--ps-text-secondary)" }}>
                      Attempts {j.attempts}/{j.maxAttempts}
                    </span>
                    {j.lastError && <p className="text-[11px]" style={{ color: "var(--ps-rose)" }}>{j.lastError}</p>}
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
      </div>
    </AdminPortalShell>
  );
}
