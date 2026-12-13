"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Building2,
  Mail,
  Plus,
  RefreshCcw,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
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

type SettingValue = string | number | boolean | Record<string, unknown> | unknown[];

interface SystemSettingItem {
  key: string;
  value: SettingValue;
  description: string;
  updatedAt?: string;
}

interface IntegrationsSummary {
  razorpay: { configured: boolean; webhookConfigured: boolean; keyIdMasked: string | null };
  email: {
    provider: string;
    smtpHost: string;
    smtpPort: number;
    emailFrom: string;
    warnings: string[];
  };
  googleCalendar: { configured: boolean; redirectUri: string };
  whatsapp: { configured: boolean; phoneNumberIdMasked: string | null };
  storage: { provider: string; configured: boolean; bucket: string | null };
}

type SettingsTab = "all" | "company" | "commerce" | "security" | "integrations";

function serializeDraftValue(val: SettingValue): string {
  if (typeof val === "object" && val !== null) {
    return JSON.stringify(val, null, 2);
  }
  return String(val);
}

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("all");
  const [settings, setSettings] = useState<SystemSettingItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [integrations, setIntegrations] = useState<IntegrationsSummary | null>(null);
  const [testEmailTo, setTestEmailTo] = useState("");
  const [testingEmail, setTestingEmail] = useState(false);

  // Add new setting modal/panel
  const [newKey, setNewKey] = useState("");
  const [newVal, setNewVal] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [addingNew, setAddingNew] = useState(false);

  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [setRes, intRes] = await Promise.all([
        apiClient.get<{ settings: SystemSettingItem[] }>("/settings"),
        apiClient.get<IntegrationsSummary>("/settings/integrations-summary").catch(() => null),
      ]);
      const list = setRes.settings || [];
      setSettings(list);
      setDrafts(Object.fromEntries(list.map((s) => [s.key, serializeDraftValue(s.value)])));
      if (intRes) setIntegrations(intRes);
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
    setSavingKey(item.key);
    const raw = drafts[item.key] ?? "";
    let parsed: SettingValue;

    try {
      if (typeof item.value === "number") {
        const num = Number(raw);
        if (Number.isNaN(num)) throw new Error(`Value for '${item.key}' must be a valid number.`);
        parsed = num;
      } else if (typeof item.value === "boolean") {
        parsed = raw === "true";
      } else if (typeof item.value === "object" && item.value !== null) {
        parsed = JSON.parse(raw) as Record<string, unknown> | unknown[];
      } else {
        parsed = raw;
      }

      await apiClient.put(`/settings/${encodeURIComponent(item.key)}`, {
        value: parsed,
        description: item.description,
      });
      setFeedback(`Saved setting '${item.key}' cleanly.`);
      await loadSettings();
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : err instanceof Error
            ? err.message
            : `Failed to update '${item.key}'.`
      );
    } finally {
      setSavingKey(null);
    }
  };

  const handleCreateNew = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    try {
      let parsed: SettingValue = newVal;
      if (newVal.trim() === "true") parsed = true;
      else if (newVal.trim() === "false") parsed = false;
      else if (newVal.trim() !== "" && !Number.isNaN(Number(newVal.trim()))) {
        parsed = Number(newVal.trim());
      } else if (
        (newVal.trim().startsWith("{") && newVal.trim().endsWith("}")) ||
        (newVal.trim().startsWith("[") && newVal.trim().endsWith("]"))
      ) {
        parsed = JSON.parse(newVal) as Record<string, unknown> | unknown[];
      }

      await apiClient.put(`/settings/${encodeURIComponent(newKey.trim())}`, {
        value: parsed,
        description: newDesc.trim() || `Configured ${newKey.trim()}`,
      });
      setFeedback(`Saved parameter '${newKey.trim()}'.`);
      setNewKey("");
      setNewVal("");
      setNewDesc("");
      setAddingNew(false);
      await loadSettings();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to save new system setting.");
    }
  };

  const handleSendTestEmail = async () => {
    setTestingEmail(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await apiClient.post<{
        delivered: boolean;
        provider: string;
        to: string;
        error?: string | null;
      }>("/settings/test-email", testEmailTo.trim() ? { to: testEmailTo.trim() } : {});
      if (res.delivered) {
        setFeedback(`Diagnostic email queued/sent to ${res.to} via '${res.provider}'.`);
      } else {
        setError(res.error || "Diagnostic email did not send externally.");
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to send diagnostic test email.");
    } finally {
      setTestingEmail(false);
    }
  };

  const filteredSettings = settings.filter((s) => {
    if (activeTab === "company") {
      return (
        s.key.startsWith("company.") ||
        s.key.includes("branding") ||
        s.key.includes("student_id") ||
        s.key.includes("target")
      );
    }
    if (activeTab === "commerce") {
      return (
        s.key.startsWith("commerce.") ||
        s.key.includes("revenue") ||
        s.key.includes("discount") ||
        s.key.includes("tax") ||
        s.key.includes("usd_to_inr") ||
        s.key.includes("consultation")
      );
    }
    if (activeTab === "security") {
      return (
        s.key.includes("exam") ||
        s.key.includes("security") ||
        s.key.includes("registration") ||
        s.key.includes("validity")
      );
    }
    return true;
  });

  return (
    <AdminPortalShell
      title="System Settings"
      subtitle="Company Details, Pricing/Discount Rules, Security Policies & Integration Diagnostics"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--ps-text-primary)]">
              System Settings ({settings.length})
            </h1>
            <p className="text-xs text-[var(--ps-text-secondary)]">
              Manage platform business rules cleanly. Secret credentials are masked and managed via environment config.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAddingNew((p) => !p)}
              className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Setting</span>
            </button>
            <button
              type="button"
              onClick={() => void loadSettings()}
              className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--ps-border)] pb-2">
          {(
            [
              ["all", "All Parameters"],
              ["company", "Company & Targets"],
              ["commerce", "Commerce, FX & Discounts"],
              ["security", "Exam Security & Rules"],
              ["integrations", "Integrations & Email Diagnostics"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === id
                  ? "bg-[var(--ps-accent)] text-[#0E1624]"
                  : "text-[var(--ps-text-secondary)] hover:bg-[var(--ps-surface-muted)]"
              }`}
            >
              {label}
            </button>
          ))}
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

        {addingNew && (
          <PortalCard className="p-4">
            <h2 className="mb-3 text-sm font-bold text-[var(--ps-text-primary)]">
              Create Custom Platform Parameter
            </h2>
            <form onSubmit={(e) => void handleCreateNew(e)} className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
              <input
                type="text"
                required
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="Key (e.g. exam_security.allow_calculator)"
                className="ps-input font-mono"
              />
              <input
                type="text"
                required
                value={newVal}
                onChange={(e) => setNewVal(e.target.value)}
                placeholder="Value (string, number, true/false, or JSON)"
                className="ps-input font-mono"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Description"
                  className="ps-input flex-1"
                />
                <button type="submit" className="ps-btn-primary px-4 py-2 font-semibold">
                  Create
                </button>
              </div>
            </form>
          </PortalCard>
        )}

        {activeTab === "integrations" ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <PortalCard className="space-y-3 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--ps-text-primary)]">
                  <ShieldCheck className="h-4 w-4 text-[var(--ps-accent)]" />
                  <span>Gateway &amp; Cloud Credentials (Masked)</span>
                </div>
                <StatusBadge status="operational" customLabel="Secrets Protected" />
              </div>

              {integrations ? (
                <div className="space-y-2.5 text-xs">
                  <div className="ps-card-muted flex items-center justify-between rounded-xl p-3">
                    <div>
                      <p className="font-semibold text-[var(--ps-text-primary)]">Razorpay Payments</p>
                      <p className="font-mono text-[11px] text-[var(--ps-text-secondary)]">
                        Key ID: {integrations.razorpay.keyIdMasked || "Not configured"}
                      </p>
                    </div>
                    <StatusBadge
                      status={integrations.razorpay.configured ? "operational" : "degraded"}
                      customLabel={integrations.razorpay.configured ? "Configured" : "Not Configured"}
                    />
                  </div>
                  <div className="ps-card-muted flex items-center justify-between rounded-xl p-3">
                    <div>
                      <p className="font-semibold text-[var(--ps-text-primary)]">Google Calendar / Meet OAuth</p>
                      <p className="font-mono text-[11px] text-[var(--ps-text-secondary)]">
                        Redirect: {integrations.googleCalendar.redirectUri}
                      </p>
                    </div>
                    <StatusBadge
                      status={integrations.googleCalendar.configured ? "operational" : "degraded"}
                      customLabel={integrations.googleCalendar.configured ? "Configured" : "Not Configured"}
                    />
                  </div>
                  <div className="ps-card-muted flex items-center justify-between rounded-xl p-3">
                    <div>
                      <p className="font-semibold text-[var(--ps-text-primary)]">WhatsApp Business Cloud API</p>
                      <p className="font-mono text-[11px] text-[var(--ps-text-secondary)]">
                        Phone ID: {integrations.whatsapp.phoneNumberIdMasked || "Not configured"}
                      </p>
                    </div>
                    <StatusBadge
                      status={integrations.whatsapp.configured ? "operational" : "degraded"}
                      customLabel={integrations.whatsapp.configured ? "Configured" : "Not Configured"}
                    />
                  </div>
                  <div className="ps-card-muted flex items-center justify-between rounded-xl p-3">
                    <div>
                      <p className="font-semibold text-[var(--ps-text-primary)]">Private Object Storage</p>
                      <p className="font-mono text-[11px] text-[var(--ps-text-secondary)]">
                        Provider: {integrations.storage.provider} · Bucket: {integrations.storage.bucket || "none"}
                      </p>
                    </div>
                    <StatusBadge
                      status={integrations.storage.configured ? "operational" : "degraded"}
                      customLabel={integrations.storage.configured ? "Configured" : "Not Configured"}
                    />
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[var(--ps-text-secondary)]">Loading integration diagnostics...</p>
              )}
            </PortalCard>

            <PortalCard className="space-y-3 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--ps-text-primary)]">
                  <Mail className="h-4 w-4 text-[var(--ps-accent)]" />
                  <span>SMTP &amp; Transactional Email Test</span>
                </div>
                {integrations && (
                  <StatusBadge
                    status={integrations.email.warnings.length > 0 ? "degraded" : "operational"}
                    customLabel={integrations.email.provider.toUpperCase()}
                  />
                )}
              </div>
              {integrations && (
                <p className="text-xs text-[var(--ps-text-secondary)]">
                  Sender: <strong>{integrations.email.emailFrom}</strong> · Host:{" "}
                  <code>{integrations.email.smtpHost}:{integrations.email.smtpPort}</code>
                </p>
              )}
              <div className="space-y-2 text-xs">
                <label className="block font-semibold text-[var(--ps-text-primary)]">
                  Diagnostic Recipient Email (blank = signed-in admin)
                </label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={testEmailTo}
                    onChange={(e) => setTestEmailTo(e.target.value)}
                    placeholder="admin@physiosphere.in"
                    className="ps-input flex-1"
                  />
                  <button
                    type="button"
                    disabled={testingEmail}
                    onClick={() => void handleSendTestEmail()}
                    className="ps-btn-primary inline-flex items-center gap-1.5 px-4 py-2 font-semibold"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{testingEmail ? "Sending..." : "Send Test"}</span>
                  </button>
                </div>
              </div>
            </PortalCard>
          </div>
        ) : (
          <PortalCard>
            {loading ? (
              <TableSkeleton rows={5} />
            ) : filteredSettings.length === 0 ? (
              <EmptyState
                title="No settings match this category"
                description="Switch categories or use Add Setting to configure custom parameters."
              />
            ) : (
              <div className="space-y-3 text-xs">
                {filteredSettings.map((s) => {
                  const isObject = typeof s.value === "object" && s.value !== null;
                  const isBoolean = typeof s.value === "boolean";
                  return (
                    <div
                      key={s.key}
                      className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:justify-between"
                      style={{
                        backgroundColor: "var(--ps-surface-muted)",
                        borderColor: "var(--ps-border)",
                      }}
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          {isObject ? (
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-[var(--ps-accent)]" />
                          ) : (
                            <Settings className="h-3.5 w-3.5 shrink-0 text-[var(--ps-accent)]" />
                          )}
                          <code className="font-mono font-bold text-[var(--ps-text-primary)]">{s.key}</code>
                        </div>
                        <p className="text-[var(--ps-text-secondary)]">{s.description}</p>
                      </div>

                      <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-start">
                        {isObject ? (
                          <textarea
                            rows={4}
                            aria-label={`JSON value for ${s.key}`}
                            value={drafts[s.key] ?? ""}
                            onChange={(e) =>
                              setDrafts((prev) => ({ ...prev, [s.key]: e.target.value }))
                            }
                            className="ps-input w-full min-w-[280px] sm:w-80 font-mono text-[11px]"
                          />
                        ) : isBoolean ? (
                          <select
                            aria-label={`Boolean value for ${s.key}`}
                            value={drafts[s.key] ?? "false"}
                            onChange={(e) =>
                              setDrafts((prev) => ({ ...prev, [s.key]: e.target.value }))
                            }
                            className="ps-input w-44 font-mono text-xs"
                          >
                            <option value="true">true (Enabled)</option>
                            <option value="false">false (Disabled)</option>
                          </select>
                        ) : (
                          <input
                            type={typeof s.value === "number" ? "number" : "text"}
                            aria-label={`Value for ${s.key}`}
                            value={drafts[s.key] ?? ""}
                            onChange={(e) =>
                              setDrafts((prev) => ({ ...prev, [s.key]: e.target.value }))
                            }
                            className="ps-input w-48 font-mono text-xs"
                          />
                        )}
                        <button
                          type="button"
                          disabled={savingKey === s.key}
                          onClick={() => void handleSave(s)}
                          className="ps-btn-primary inline-flex shrink-0 items-center gap-1 rounded-xl px-3.5 py-2 font-semibold"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>{savingKey === s.key ? "Saving..." : "Save"}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </PortalCard>
        )}
      </div>
    </AdminPortalShell>
  );
}
