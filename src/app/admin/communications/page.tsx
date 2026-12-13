"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Bell,
  Clock,
  FileText,
  Mail,
  MessageSquare,
  RefreshCcw,
  RotateCcw,
  Send,
} from "lucide-react";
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

interface NotificationOverviewRow {
  _id: string;
  recipientEmail: string;
  channel: "in_app" | "email" | "whatsapp";
  category: "transactional" | "marketing";
  eventType: string;
  title: string;
  body: string;
  deliveryStatus: "pending" | "sent" | "failed" | "read";
  scheduledFor?: string | null;
  retryCount: number;
  lastError?: string | null;
  createdAt: string;
}

interface CommsOverview {
  whatsapp: {
    configured: boolean;
    apiVersion: string;
    defaultTemplate: string;
  };
  deliverySummary: {
    total: number;
    sent: number;
    pending: number;
    failed: number;
    read: number;
    byChannel: { in_app: number; email: number; whatsapp: number };
  };
  history: NotificationOverviewRow[];
  scheduled: NotificationOverviewRow[];
  failedQueue: NotificationOverviewRow[];
}

interface MessageTemplateRow {
  _id: string;
  code: string;
  name: string;
  channel: "email" | "whatsapp" | "in_app";
  category: "transactional" | "marketing";
  eventType: string;
  subject: string;
  body: string;
  whatsappTemplateName?: string | null;
  isActive: boolean;
}

interface StudentListItem {
  userId: string;
  studentId: string;
  fullName: string;
  targetCountryCode: string | null;
}

export default function AdminCommunicationsPage() {
  const [tab, setTab] = useState<string>("channels");
  const [emailStatus, setEmailStatus] = useState<EmailDiagnostics | null>(null);
  const [overview, setOverview] = useState<CommsOverview | null>(null);
  const [templates, setTemplates] = useState<MessageTemplateRow[]>([]);
  const [students, setStudents] = useState<StudentListItem[]>([]);

  const [testEmailTo, setTestEmailTo] = useState("");
  const [notifRecipient, setNotifRecipient] = useState("");
  const [notifChannel, setNotifChannel] = useState<"in_app" | "email" | "whatsapp">("in_app");
  const [notifCategory, setNotifCategory] = useState<"transactional" | "marketing">("transactional");
  const [notifScheduledFor, setNotifScheduledFor] = useState("");
  const [notifTitle, setNotifTitle] = useState("");
  const [notifBody, setNotifBody] = useState("");

  // Template upsert state
  const [tplCode, setTplCode] = useState("");
  const [tplName, setTplName] = useState("");
  const [tplChannel, setTplChannel] = useState<"email" | "whatsapp" | "in_app">("email");
  const [tplEventType, setTplEventType] = useState("custom_notice");
  const [tplSubject, setTplSubject] = useState("");
  const [tplBody, setTplBody] = useState("");

  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const loadAll = useCallback(async () => {
    setError(null);
    const [eRes, oRes, tRes, sRes] = await Promise.allSettled([
      apiClient.get<{ email: EmailDiagnostics }>("/settings/email-status"),
      apiClient.get<CommsOverview>("/notifications/admin/overview"),
      apiClient.get<{ templates: MessageTemplateRow[] }>("/notifications/admin/templates"),
      apiClient.get<{ students: StudentListItem[] }>("/mentors/my-students"),
    ]);
    if (eRes.status === "fulfilled") setEmailStatus(eRes.value.email);
    if (oRes.status === "fulfilled") setOverview(oRes.value);
    if (tRes.status === "fulfilled") setTemplates(tRes.value.templates);
    if (sRes.status === "fulfilled") {
      setStudents(sRes.value.students);
      if (sRes.value.students.length > 0 && !notifRecipient) {
        setNotifRecipient(sRes.value.students[0].userId);
      }
    }
  }, [notifRecipient]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    setSending(true);
    try {
      await apiClient.post("/notifications/send", {
        recipientUserId: notifRecipient.trim(),
        channel: notifChannel,
        category: notifCategory,
        scheduledFor: notifScheduledFor ? new Date(notifScheduledFor).toISOString() : null,
        dispatchEmail: notifChannel === "email",
        title: notifTitle.trim(),
        body: notifBody.trim(),
      });
      setNotifTitle("");
      setNotifBody("");
      setNotifScheduledFor("");
      setFeedback(`Dispatched ${notifChannel} (${notifCategory}) message.`);
      await loadAll();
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
      const res = await apiClient.post<{
        delivered: boolean;
        provider: string;
        to: string;
        error?: string | null;
      }>("/settings/test-email", testEmailTo.trim() ? { to: testEmailTo.trim() } : {});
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

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    try {
      await apiClient.post("/notifications/admin/templates", {
        code: tplCode.trim().toUpperCase(),
        name: tplName.trim(),
        channel: tplChannel,
        category: "transactional",
        eventType: tplEventType.trim(),
        subject: tplSubject.trim(),
        body: tplBody.trim(),
        variables: ["studentName"],
        isActive: true,
      });
      setTplCode("");
      setTplName("");
      setTplSubject("");
      setTplBody("");
      setFeedback("Message template saved.");
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not save template.");
    }
  };

  const handleRetryFailed = async (id: string) => {
    setFeedback(null);
    setError(null);
    try {
      await apiClient.post(`/notifications/admin/${id}/retry`, {});
      setFeedback("Failed message queued for retry.");
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not queue retry.");
    }
  };

  return (
    <AdminPortalShell
      title="Communications"
      subtitle="Email, WhatsApp Cloud API, Message Templates, Scheduled Jobs & Delivery Queues"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--ps-text-primary)]">
              Communications Centre
            </h1>
            <p className="text-xs text-[var(--ps-text-secondary)]">
              SMTP email diagnostics, WhatsApp Business Cloud API status, templates, scheduled dispatches, and retry queue.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadAll()}
            className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            <span>Refresh All</span>
          </button>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            ["channels", "Channels & Diagnostics"],
            ["send", "Send & Schedule"],
            ["templates", `Message Templates (${templates.length})`],
            ["history", `History & Delivery (${overview?.deliverySummary.total ?? 0})`],
            ["failed", `Failed Queue (${overview?.failedQueue.length ?? 0})`],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-xl px-4 py-2 font-semibold transition-colors ${
                tab === k ? "ps-btn-primary" : "ps-btn-secondary"
              }`}
            >
              {label}
            </button>
          ))}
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

        {/* TAB 1: CHANNELS & DIAGNOSTICS */}
        {tab === "channels" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <PortalCard className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold">
                  <Mail className="h-4 w-4 text-[var(--ps-blue)]" />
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
                <div className="ps-card-muted grid grid-cols-2 gap-3 rounded-xl p-3 text-xs">
                  <div>
                    <span className="block text-[10px] text-[var(--ps-text-secondary)]">
                      Host &amp; Port
                    </span>
                    <strong>
                      {emailStatus.smtpHost}:{emailStatus.smtpPort}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[var(--ps-text-secondary)]">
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
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold">
                  <MessageSquare className="h-4 w-4 text-[var(--ps-emerald)]" />
                  <span>WhatsApp Business Cloud API</span>
                </h2>
                {overview && (
                  <StatusBadge
                    status={overview.whatsapp.configured ? "operational" : "degraded"}
                    customLabel={overview.whatsapp.configured ? "Configured" : "Not Configured"}
                  />
                )}
              </div>
              {overview && (
                <div className="ps-card-muted space-y-2 rounded-xl p-4 text-xs">
                  <p className="text-[var(--ps-text-secondary)]">
                    Graph API Version:{" "}
                    <strong className="text-[var(--ps-text-primary)]">
                      {overview.whatsapp.apiVersion}
                    </strong>
                  </p>
                  <p className="text-[var(--ps-text-secondary)]">
                    Default Template:{" "}
                    <strong className="font-mono text-[var(--ps-blue)]">
                      {overview.whatsapp.defaultTemplate}
                    </strong>
                  </p>
                  <p className="text-[11px] text-[var(--ps-text-muted)]">
                    Configure WHATSAPP_CLOUD_API_TOKEN and WHATSAPP_PHONE_NUMBER_ID in backend
                    environment variables for live WhatsApp dispatch. Missing credentials never
                    simulate delivery.
                  </p>
                </div>
              )}
            </PortalCard>
          </div>
        )}

        {/* TAB 2: SEND & SCHEDULE */}
        {tab === "send" && (
          <PortalCard className="space-y-4">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Bell className="h-4 w-4 text-[var(--ps-accent)]" />
              <span>Dispatch or Schedule Student Communication</span>
            </h2>
            <form onSubmit={handleSendNotification} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                <select
                  required
                  value={notifRecipient}
                  onChange={(e) => setNotifRecipient(e.target.value)}
                  className="ps-input rounded-xl px-3 py-2"
                >
                  {students.map((s) => (
                    <option key={s.userId} value={s.userId}>
                      {s.studentId} — {s.fullName}
                    </option>
                  ))}
                </select>
                <select
                  value={notifChannel}
                  onChange={(e) =>
                    setNotifChannel(e.target.value as "in_app" | "email" | "whatsapp")
                  }
                  className="ps-input rounded-xl px-3 py-2"
                >
                  <option value="in_app">In-App Notification</option>
                  <option value="email">Transactional Email</option>
                  <option value="whatsapp">WhatsApp Cloud API</option>
                </select>
                <select
                  value={notifCategory}
                  onChange={(e) => setNotifCategory(e.target.value as "transactional" | "marketing")}
                  className="ps-input rounded-xl px-3 py-2"
                >
                  <option value="transactional">Transactional</option>
                  <option value="marketing">Marketing (Requires Opt-in)</option>
                </select>
                <input
                  type="datetime-local"
                  value={notifScheduledFor}
                  onChange={(e) => setNotifScheduledFor(e.target.value)}
                  aria-label="Optional schedule date and time"
                  className="ps-input rounded-xl px-3 py-2"
                />
              </div>

              <input
                type="text"
                required
                name="notif-title"
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                placeholder="Message Title / Email Subject"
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
                className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{notifScheduledFor ? "Schedule Communication" : "Send Communication"}</span>
              </button>
            </form>
          </PortalCard>
        )}

        {/* TAB 3: MESSAGE TEMPLATES */}
        {tab === "templates" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 text-xs">
            <PortalCard className="space-y-3 lg:col-span-7">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                <FileText className="h-4 w-4 text-[var(--ps-blue)]" />
                <span>Configured Message Templates ({templates.length})</span>
              </h2>
              <div className="space-y-2">
                {templates.map((tpl) => (
                  <div key={tpl._id} className="ps-card-muted rounded-xl p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="font-mono text-[var(--ps-blue)]">{tpl.code}</strong>
                      <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase bg-[var(--ps-badge-gold-bg)] text-[var(--ps-badge-gold-text)]">
                        {tpl.channel} · {tpl.category}
                      </span>
                    </div>
                    <p className="font-semibold text-[var(--ps-text-primary)]">{tpl.name}</p>
                    <p className="text-[var(--ps-text-secondary)]">{tpl.body}</p>
                  </div>
                ))}
              </div>
            </PortalCard>

            <PortalCard className="space-y-3 lg:col-span-5">
              <h2 className="text-sm font-bold text-[var(--ps-text-primary)]">
                Create / Update Template
              </h2>
              <form onSubmit={handleSaveTemplate} className="space-y-2.5">
                <input
                  required
                  value={tplCode}
                  onChange={(e) => setTplCode(e.target.value)}
                  placeholder="Template Code (e.g., MOCK_REMINDER)"
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
                <input
                  required
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  placeholder="Template Name"
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={tplChannel}
                    onChange={(e) =>
                      setTplChannel(e.target.value as "email" | "whatsapp" | "in_app")
                    }
                    className="ps-input rounded-xl px-3 py-2"
                  >
                    <option value="email">Email</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="in_app">In-App</option>
                  </select>
                  <input
                    required
                    value={tplEventType}
                    onChange={(e) => setTplEventType(e.target.value)}
                    placeholder="Event Type"
                    className="ps-input rounded-xl px-3 py-2"
                  />
                </div>
                <input
                  value={tplSubject}
                  onChange={(e) => setTplSubject(e.target.value)}
                  placeholder="Email Subject"
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
                <textarea
                  required
                  rows={3}
                  value={tplBody}
                  onChange={(e) => setTplBody(e.target.value)}
                  placeholder="Template body using {{studentName}} placeholders..."
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
                <button type="submit" className="ps-btn-primary w-full rounded-xl py-2 font-semibold">
                  Save Message Template
                </button>
              </form>
            </PortalCard>
          </div>
        )}

        {/* TAB 4: HISTORY & DELIVERY REPORTS */}
        {tab === "history" && overview && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
              {[
                ["Total Messages", overview.deliverySummary.total],
                ["Sent / Delivered", overview.deliverySummary.sent],
                ["Read by Student", overview.deliverySummary.read],
                ["Pending / Scheduled", overview.deliverySummary.pending],
                ["Failed Queue", overview.deliverySummary.failed],
              ].map(([label, val]) => (
                <div key={String(label)} className="ps-card rounded-2xl p-4">
                  <p className="text-[11px] font-medium text-[var(--ps-text-secondary)] uppercase">
                    {label}
                  </p>
                  <p className="mt-1 font-serif text-2xl font-bold text-[var(--ps-text-primary)]">
                    {val}
                  </p>
                </div>
              ))}
            </div>

            <PortalCard className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--ps-border)] text-[var(--ps-text-secondary)]">
                    <th className="py-2 pr-3">Recipient</th>
                    <th className="py-2 pr-3">Channel</th>
                    <th className="py-2 pr-3">Title &amp; Event</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.history.map((row) => (
                    <tr key={row._id} className="border-b border-[var(--ps-border)]/50">
                      <td className="py-2 pr-3 font-medium">{row.recipientEmail}</td>
                      <td className="py-2 pr-3 uppercase">{row.channel}</td>
                      <td className="py-2 pr-3">
                        <strong className="text-[var(--ps-text-primary)]">{row.title}</strong>
                        <span className="block text-[10px] text-[var(--ps-text-secondary)]">
                          {row.eventType} · {row.category}
                        </span>
                      </td>
                      <td className="py-2 pr-3">
                        <StatusBadge status={row.deliveryStatus} />
                      </td>
                      <td className="py-2 text-[11px] text-[var(--ps-text-muted)]">
                        {row.scheduledFor ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(row.scheduledFor).toLocaleString()}
                          </span>
                        ) : (
                          new Date(row.createdAt).toLocaleString()
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </PortalCard>
          </div>
        )}

        {/* TAB 5: FAILED QUEUE & RETRY */}
        {tab === "failed" && overview && (
          <PortalCard className="space-y-3 text-xs">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <AlertTriangle className="h-4 w-4 text-[var(--ps-rose)]" />
              <span>Failed Message Queue ({overview.failedQueue.length})</span>
            </h2>
            {overview.failedQueue.length === 0 ? (
              <p className="text-[var(--ps-text-secondary)]">No failed deliveries in queue.</p>
            ) : (
              overview.failedQueue.map((item) => (
                <div
                  key={item._id}
                  className="ps-card-muted flex flex-wrap items-center justify-between gap-3 rounded-xl p-3"
                >
                  <div>
                    <strong className="text-[var(--ps-text-primary)]">{item.title}</strong>
                    <p className="text-[11px] text-[var(--ps-text-secondary)]">
                      {item.recipientEmail} · Channel: {item.channel} · Retries: {item.retryCount}
                    </p>
                    {item.lastError && (
                      <p className="text-[11px] text-[var(--ps-rose)]">{item.lastError}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRetryFailed(item._id)}
                    className="ps-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Retry Dispatch
                  </button>
                </div>
              ))
            )}
          </PortalCard>
        )}
      </div>
    </AdminPortalShell>
  );
}
