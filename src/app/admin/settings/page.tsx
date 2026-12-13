"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCcw, Save, Settings } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import {
  EmptyState,
  ErrorState,
  PortalCard,
  TableSkeleton,
} from "@/components/admin/ui/PortalPrimitives";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface SystemSettingItem {
  key: string;
  value: string | number | boolean;
  description: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SystemSettingItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<{ settings: SystemSettingItem[] }>("/settings");
      const list = res.settings || [];
      setSettings(list);
      setDrafts(Object.fromEntries(list.map((s) => [s.key, String(s.value)])));
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load system settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSave = async (item: SystemSettingItem) => {
    setFeedback(null);
    setError(null);
    const raw = drafts[item.key] ?? "";
    const parsed: string | number | boolean =
      typeof item.value === "number"
        ? Number(raw)
        : typeof item.value === "boolean"
        ? raw === "true"
        : raw;
    try {
      await apiClient.put(`/settings/${encodeURIComponent(item.key)}`, {
        value: parsed,
        description: item.description,
      });
      setFeedback(`Saved setting '${item.key}'.`);
      await loadSettings();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : `Failed to update '${item.key}'.`);
    }
  };

  return (
    <AdminPortalShell
      title="System Settings"
      subtitle="Configurable Revenue Targets, FX Reference Rates & Platform Parameters"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              System Settings ({settings.length})
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Administrator-configurable platform business parameters (secret credentials are never displayed).
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadSettings()}
            className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {error && <ErrorState message={error} onRetry={() => void loadSettings()} />}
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

        <PortalCard>
          {loading ? (
            <TableSkeleton rows={5} />
          ) : settings.length === 0 ? (
            <EmptyState
              title="No editable settings configured"
              description="Seed operational settings to configure targets and platform rules."
            />
          ) : (
            <div className="space-y-3 text-xs">
              {settings.map((s) => (
                <div
                  key={s.key}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"
                  style={{
                    backgroundColor: "var(--ps-surface-muted)",
                    borderColor: "var(--ps-border)",
                  }}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <Settings className="h-3.5 w-3.5" style={{ color: "var(--ps-accent)" }} />
                      <code className="font-mono font-bold" style={{ color: "var(--ps-blue)" }}>
                        {s.key}
                      </code>
                    </div>
                    <p style={{ color: "var(--ps-text-secondary)" }}>{s.description}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label={`Value for ${s.key}`}
                      value={drafts[s.key] ?? ""}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [s.key]: e.target.value }))
                      }
                      className="ps-input w-44 rounded-xl px-3 py-2 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSave(s)}
                      className="ps-btn-primary inline-flex items-center gap-1 rounded-xl px-3 py-2 font-semibold"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save</span>
                    </button>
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
