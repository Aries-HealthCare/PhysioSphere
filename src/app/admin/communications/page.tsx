"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Bell, Mail, RefreshCcw, Send } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { ErrorState, PortalCard } from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface EmailDiagnostics {
  provider: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUserConfigured: boolean;
  smtpPassConfigured: boolean;
  emailFrom: string;
  warnings: string[];
}

export default function AdminCommunicationsPage() {
  const [emailStatus, setEmailStatus] = useState<EmailDiagnostics | null>(null);
  const [testEmailTo, setTestEmailTo] = useState("");
  const [notifRecipient, setNotifRecipient] = useState("");
  const [notifTitle, setNotifTitle] = useState("");
  const [notifBody, setNotifBody] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const loadEmailStatus = useCallback(async () => {
    setError(null);
    try {
      const res = await apiClient.get<{ email: EmailDiagnostics }>("/settings/email-status");
      setEmailStatus(res.email);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to load email diagnostics.");
    }
  }, []);

  useEffect(() => {
    void loadEmailStatus();
  }, [loadEmailStatus]);

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    setSending(true);
    try {
      await apiClient.post("/notifications/send", {
        recipientUserId: notifRecipient.trim(),
        channel: "in_app",
        category: "transactional",
        title: notifTitle.trim(),
        body: notifBody.trim(),
      });
      setNotifTitle("");
      setNotifBody("");
      setFeedback("Transactional in-app notification dispatched.");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Notification dispatch failed.");
    } finally {
      setSending(false);
    }
  };

  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    setSending(true);
    try {
      const res = await apiClient.post<{ delivered: boolean; provider: string; to: string; error?: string | null }>(
        "/settings/test-email",
        testEmailTo.trim() ? { to: testEmailTo.trim() } : {}
      );
      if (res.delivered) {
        setFeedback(`Test email accepted via ${res.provider} to ${res.to}.`);
      } else {
        setError(res.error || "Test email did not deliver.");
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Test email failed.");
    } finally {
      setSending(false);
    }
  };

  return (
    <AdminPortalShell
      title="Communications"
      subtitle="Transactional Email Diagnostics, In-App Notifications & Messaging Controls"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Communications Centre
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Manage SMTP email transport diagnostics and dispatch student portal notifications.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadEmailStatus()}
            className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            <span>Refresh Diagnostics</span>
          </button>
        </div>

        {error && <ErrorState message={error} />}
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

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <PortalCard className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                <Mail className="h-4 w-4" style={{ color: "var(--ps-blue)" }} />
                <span>SMTP &amp; Email Transport</span>
              </h2>
              {emailStatus && (
                <StatusBadge
                  status={emailStatus.warnings?.length ? "degraded" : "operational"}
                  customLabel={emailStatus.provider.toUpperCase()}
                />
              )}
            </div>

            {emailStatus && (
              <div
                className="grid grid-cols-2 gap-3 rounded-xl border p-3 text-xs"
                style={{ backgroundColor: "var(--ps-surface-muted)", borderColor: "var(--ps-border)" }}
              >
                <div>
                  <span className="block text-[10px]" style={{ color: "var(--ps-text-secondary)" }}>
                    Host &amp; Port
                  </span>
                  <strong>
                    {emailStatus.smtpHost}:{emailStatus.smtpPort}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px]" style={{ color: "var(--ps-text-secondary)" }}>
                    Sender Address
                  </span>
                  <strong>{emailStatus.emailFrom}</strong>
                </div>
              </div>
            )}

            <form onSubmit={handleSendTestEmail} className="space-y-3 text-xs">
              <input
                type="email"
                name="test-email-to"
                value={testEmailTo}
                onChange={(e) => setTestEmailTo(e.target.value)}
                placeholder="Recipient email (defaults to signed-in admin)"
                className="ps-input w-full rounded-xl px-3 py-2"
              />
              <button
                type="submit"
                disabled={sending}
                className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send Diagnostic Test Email</span>
              </button>
            </form>
          </PortalCard>

          <PortalCard className="space-y-4">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Bell className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
              <span>Dispatch Student Notification</span>
            </h2>
            <form onSubmit={handleSendNotification} className="space-y-3 text-xs">
              <input
                type="text"
                required
                name="notif-recipient"
                value={notifRecipient}
                onChange={(e) => setNotifRecipient(e.target.value)}
                placeholder="Student User ID (Mongo ObjectId)"
                className="ps-input w-full rounded-xl px-3 py-2"
              />
              <input
                type="text"
                required
                name="notif-title"
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                placeholder="Notification title"
                className="ps-input w-full rounded-xl px-3 py-2"
              />
              <textarea
                required
                rows={3}
                name="notif-body"
                value={notifBody}
                onChange={(e) => setNotifBody(e.target.value)}
                placeholder="Message body..."
                className="ps-input w-full rounded-xl px-3 py-2"
              />
              <button
                type="submit"
                disabled={sending}
                className="ps-btn-accent rounded-xl px-4 py-2 font-semibold disabled:opacity-50"
              >
                Send Notification
              </button>
            </form>
          </PortalCard>
        </div>
      </div>
    </AdminPortalShell>
  );
}
