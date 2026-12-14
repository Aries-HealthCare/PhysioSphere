"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Cpu,
  HelpCircle,
  Mail,
  Play,
  RotateCcw,
  Send,
  Settings,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { apiClient } from "@/lib/apiClient";

interface AdminTicket {
  _id: string;
  ticketNumber: string;
  studentId: string;
  subject: string;
  status: string;
  messages: { _id: string; senderName: string; body: string; isInternal: boolean }[];
}

interface BackgroundJobItem {
  _id: string;
  jobType: string;
  status: string;
  attempts: number;
  maxAttempts: number;
  lastError: string | null;
}

interface SystemSettingItem {
  key: string;
  value: unknown;
  description: string;
}

interface EmailDiagnostics {
  provider: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUserConfigured: boolean;
  smtpPassConfigured: boolean;
  emailFrom: string;
  fromMatchesSmtpUser: boolean;
  frontendUrl: string;
  warnings: string[];
}

interface TestEmailResult {
  delivered: boolean;
  provider: string;
  to: string;
  messageId: string | null;
  error: string | null;
  diagnostics: EmailDiagnostics;
}

function OperationsContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "tickets");
  const [tickets, setTickets] = useState<AdminTicket[]>([]);
  const [jobs, setJobs] = useState<BackgroundJobItem[]>([]);
  const [settings, setSettings] = useState<SystemSettingItem[]>([]);
  const [emailStatus, setEmailStatus] = useState<EmailDiagnostics | null>(null);
  const [testEmailTo, setTestEmailTo] = useState("");
  const [testEmailSending, setTestEmailSending] = useState(false);
  const [testEmailResult, setTestEmailResult] = useState<TestEmailResult | null>(null);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [replyInternal, setReplyInternal] = useState<Record<string, boolean>>({});
  const [notifRecipient, setNotifRecipient] = useState("");
  const [notifTitle, setNotifTitle] = useState("");
  const [notifBody, setNotifBody] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadAll = useCallback(async () => {
    const [tRes, jRes, sRes, eRes] = await Promise.allSettled([
      apiClient.get<{ tickets: AdminTicket[] }>("/support/tickets"),
      apiClient.get<{ jobs: BackgroundJobItem[] }>("/settings/jobs"),
      apiClient.get<{ settings: SystemSettingItem[] }>("/settings"),
      apiClient.get<{ email: EmailDiagnostics }>("/settings/email-status"),
    ]);
    if (tRes.status === "fulfilled") setTickets(tRes.value.tickets);
    if (jRes.status === "fulfilled") setJobs(jRes.value.jobs);
    if (sRes.status === "fulfilled") setSettings(sRes.value.settings);
    if (eRes.status === "fulfilled") setEmailStatus(eRes.value.email);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleReplyTicket = async (ticketId: string) => {
    const body = replyText[ticketId]?.trim();
    if (!body) return;
    await apiClient.post(`/support/tickets/${ticketId}/reply`, {
      body,
      isInternal: Boolean(replyInternal[ticketId]),
    });
    setReplyText((prev) => ({ ...prev, [ticketId]: "" }));
    setStatusMsg("Ticket reply posted.");
    await loadAll();
  };

  const handleRunJobsNow = async () => {
    const res = await apiClient.post<{ summary: { processed: number; succeeded: number } }>(
      "/settings/jobs/run-now",
      {}
    );
    setStatusMsg(
      `Executed due background jobs: ${res.summary.succeeded}/${res.summary.processed} succeeded.`
    );
    await loadAll();
  };

  const handleRetryJob = async (jobId: string) => {
    await apiClient.post(`/settings/jobs/${jobId}/retry`, {});
    setStatusMsg("Dead-letter job reset to pending queue.");
    await loadAll();
  };

  const handleSendNotification = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!notifRecipient.trim() || !notifTitle.trim() || !notifBody.trim()) return;
    await apiClient.post("/notifications/send", {
      recipientUserId: notifRecipient.trim(),
      channel: "in_app",
      category: "transactional",
      title: notifTitle.trim(),
      body: notifBody.trim(),
    });
    setNotifTitle("");
    setNotifBody("");
    setStatusMsg("Transactional notification dispatched.");
  };

  const handleSendTestEmail = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTestEmailSending(true);
    setTestEmailResult(null);
    try {
      const res = await apiClient.post<TestEmailResult>(
        "/settings/test-email",
        testEmailTo.trim() ? { to: testEmailTo.trim() } : {}
      );
      setTestEmailResult(res);
      setEmailStatus(res.diagnostics);
    } catch (err) {
      setTestEmailResult({
        delivered: false,
        provider: emailStatus?.provider ?? "unknown",
        to: testEmailTo.trim() || "admin",
        messageId: null,
        error: err instanceof Error ? err.message : "Failed to invoke test-email endpoint.",
        diagnostics: emailStatus ?? {
          provider: "unknown",
          smtpHost: "",
          smtpPort: 465,
          smtpSecure: true,
          smtpUserConfigured: false,
          smtpPassConfigured: false,
          emailFrom: "",
          fromMatchesSmtpUser: false,
          frontendUrl: "",
          warnings: [],
        },
      });
    } finally {
      setTestEmailSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            ["tickets", `Support Tickets (${tickets.length})`],
            ["notifications", "Notifications"],
            ["jobs", `Background Jobs (${jobs.length})`],
            ["settings", `System Settings (${settings.length})`],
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
        <button
          type="button"
          onClick={() => void handleRunJobsNow()}
          className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Run Due Background Jobs</span>
        </button>
      </div>

      {statusMsg && <p className="text-xs text-emerald-300">{statusMsg}</p>}

      {tab === "tickets" && (
        <div className="glass-obsidian rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#38BDF8]">
            <HelpCircle className="h-5 w-5" />
            <h2 className="text-base font-semibold text-white">
              Support Tickets ({tickets.length})
            </h2>
          </div>
          {tickets.length === 0 ? (
            <p className="text-xs text-slate-400">No support tickets in the queue.</p>
          ) : (
            tickets.map((t) => (
              <div
                key={t._id}
                className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 text-xs space-y-2"
              >
                <div className="flex justify-between">
                  <strong className="text-white">
                    <span className="font-mono text-[#D4AF37] mr-2">{t.ticketNumber}</span>
                    {t.subject}
                  </strong>
                  <span className="text-slate-400">
                    {t.studentId} · {t.status}
                  </span>
                </div>
                <div className="space-y-1">
                  {t.messages.slice(-3).map((m) => (
                    <p key={m._id} className={m.isInternal ? "text-rose-300" : "text-slate-300"}>
                      <strong>{m.senderName}</strong>
                      {m.isInternal ? " [INTERNAL ONLY]" : ""}: {m.body}
                    </p>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Write reply or internal note..."
                    value={replyText[t._id] || ""}
                    onChange={(e) => setReplyText((prev) => ({ ...prev, [t._id]: e.target.value }))}
                    className="flex-1 rounded-lg border border-white/15 bg-[#071426] px-3 py-1.5 text-white"
                  />
                  <label className="inline-flex items-center gap-1.5 text-rose-200">
                    <input
                      type="checkbox"
                      checked={Boolean(replyInternal[t._id])}
                      onChange={(e) =>
                        setReplyInternal((prev) => ({ ...prev, [t._id]: e.target.checked }))
                      }
                    />
                    <span>Internal Only</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleReplyTicket(t._id)}
                    className="btn-cerulean rounded-lg px-3 py-1.5 font-semibold"
                  >
                    Post Reply
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "notifications" && (
        <div className="glass-obsidian rounded-3xl p-6 space-y-4 text-xs">
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Bell className="h-5 w-5" />
            <h2 className="text-base font-semibold text-white">
              Dispatch Transactional Notification
            </h2>
          </div>
          <form onSubmit={handleSendNotification} className="max-w-xl space-y-3">
            <input
              type="text"
              required
              placeholder="Recipient User ObjectId (from CRM)"
              value={notifRecipient}
              onChange={(e) => setNotifRecipient(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-white"
            />
            <input
              type="text"
              required
              placeholder="Notification Title"
              value={notifTitle}
              onChange={(e) => setNotifTitle(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-white"
            />
            <textarea
              rows={3}
              required
              placeholder="Notification Body..."
              value={notifBody}
              onChange={(e) => setNotifBody(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-white"
            />
            <button
              type="submit"
              className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send Notification</span>
            </button>
          </form>
        </div>
      )}

      {tab === "jobs" && (
        <div className="glass-obsidian rounded-3xl p-6 space-y-3 text-xs">
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Cpu className="h-5 w-5" />
            <h2 className="text-base font-semibold text-white">
              Durable MongoDB Jobs ({jobs.length})
            </h2>
          </div>
          {jobs.map((j) => (
            <div
              key={j._id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#050E1D] px-4 py-2.5"
            >
              <div>
                <strong className="text-white">{j.jobType}</strong>{" "}
                <span className="text-slate-400">
                  · attempts {j.attempts}/{j.maxAttempts}
                </span>
                {j.lastError && <p className="text-[11px] text-rose-300">{j.lastError}</p>}
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 uppercase text-slate-200">
                  {j.status}
                </span>
                {j.status === "dead_letter" && (
                  <button
                    type="button"
                    onClick={() => void handleRetryJob(j._id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-400/40 px-2 py-1 text-amber-200 hover:bg-amber-500/20"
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

      {tab === "settings" && (
        <div className="space-y-6 text-xs">
          <div className="glass-obsidian rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[#D4AF37]">
                <Mail className="h-5 w-5" />
                <h2 className="text-base font-semibold text-white">
                  Email Delivery &amp; Hostinger SMTP Diagnostics
                </h2>
              </div>
              {emailStatus && (
                <span
                  className={`rounded-full px-3 py-1 font-semibold uppercase ${
                    emailStatus.provider === "smtp" && emailStatus.warnings.length === 0
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                      : "bg-amber-500/20 text-amber-200 border border-amber-400/30"
                  }`}
                >
                  Provider: {emailStatus.provider}
                </span>
              )}
            </div>

            {emailStatus ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#050E1D] p-3">
                  <p className="text-[11px] text-slate-400">SMTP Host &amp; Port</p>
                  <p className="mt-1 font-mono text-white">
                    {emailStatus.smtpHost}:{emailStatus.smtpPort} (
                    {emailStatus.smtpSecure ? "SSL" : "STARTTLS"})
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#050E1D] p-3">
                  <p className="text-[11px] text-slate-400">EMAIL_FROM Address</p>
                  <p className="mt-1 font-mono text-white">{emailStatus.emailFrom}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#050E1D] p-3">
                  <p className="text-[11px] text-slate-400">SMTP Credentials &amp; Sender Match</p>
                  <p className="mt-1 text-white">
                    User: {emailStatus.smtpUserConfigured ? "Configured" : "Missing"} · Pass:{" "}
                    {emailStatus.smtpPassConfigured ? "Configured" : "Missing"} · Match:{" "}
                    {emailStatus.fromMatchesSmtpUser ? "Yes" : "No"}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#050E1D] p-3 sm:col-span-2 lg:col-span-3">
                  <p className="text-[11px] text-slate-400">Verification Link Base (FRONTEND_URL)</p>
                  <p className="mt-1 font-mono text-[#38BDF8]">{emailStatus.frontendUrl}</p>
                </div>
              </div>
            ) : (
              <p className="text-slate-400">Loading backend email configuration status...</p>
            )}

            {emailStatus?.warnings.map((w) => (
              <div
                key={w}
                className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-amber-200"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{w}</span>
              </div>
            ))}

            <form
              onSubmit={handleSendTestEmail}
              className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10"
            >
              <input
                type="email"
                placeholder="Recipient email (leave blank to send to your admin email)"
                value={testEmailTo}
                onChange={(e) => setTestEmailTo(e.target.value)}
                className="flex-1 min-w-60 rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-white"
              />
              <button
                type="submit"
                disabled={testEmailSending}
                className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{testEmailSending ? "Sending Test Email..." : "Send Test Email"}</span>
              </button>
            </form>

            {testEmailResult && (
              <div
                className={`flex items-start gap-2 rounded-xl border p-3 ${
                  testEmailResult.delivered
                    ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                    : "border-rose-400/30 bg-rose-500/10 text-rose-200"
                }`}
              >
                {testEmailResult.delivered ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <p className="font-semibold">
                    {testEmailResult.delivered
                      ? `Test email delivered to ${testEmailResult.to} via ${testEmailResult.provider}`
                      : `Test email NOT delivered (${testEmailResult.provider})`}
                  </p>
                  {testEmailResult.messageId && (
                    <p className="font-mono text-[11px] opacity-90">
                      Message-ID: {testEmailResult.messageId}
                    </p>
                  )}
                  {testEmailResult.error && (
                    <p className="text-[11px] opacity-95">{testEmailResult.error}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="glass-obsidian rounded-3xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#38BDF8]">
              <Settings className="h-5 w-5" />
              <h2 className="text-base font-semibold text-white">System Settings</h2>
            </div>
            {settings.map((s) => (
              <div
                key={s.key}
                className="flex flex-wrap justify-between gap-2 rounded-xl border border-white/10 bg-[#050E1D] px-4 py-2.5"
              >
                <div>
                  <code className="text-[#FFE5A0]">{s.key}</code>
                  <p className="text-slate-400">{s.description}</p>
                </div>
                <span className="font-mono text-white">{JSON.stringify(s.value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminOperationsPage() {
  return (
    <AdminPortalShell
      title="Operations, Support & Jobs"
      subtitle="Support Ticket Triage, Transactional Notifications, Background Workers & System Settings"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading operations...</div>}>
        <OperationsContent />
      </Suspense>
    </AdminPortalShell>
  );
}
