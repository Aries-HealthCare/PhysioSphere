"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock, HelpCircle, Send } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface TicketItem {
  _id: string;
  ticketNumber: string;
  category: string;
  priority: string;
  subject: string;
  status: string;
  assignedToName?: string | null;
  slaResponseDueAt?: string | null;
  messages: {
    _id: string;
    senderAccountType: "student" | "admin";
    senderName: string;
    body: string;
    createdAt: string;
  }[];
  updatedAt: string;
}

function SupportContent() {
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("pathway");
  const [priority, setPriority] = useState("normal");
  const [message, setMessage] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    try {
      const res = await apiClient.get<{ tickets: TicketItem[] }>("/support/tickets/me");
      setTickets(res.tickets);
    } catch {
      setTickets([]);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setFeedback(null);
    setError(null);
    try {
      await apiClient.post("/support/tickets", {
        category,
        priority,
        subject,
        message,
      });
      setSubject("");
      setMessage("");
      setFeedback("Support ticket submitted cleanly. Our team will respond within your SLA window.");
      await loadTickets();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not submit ticket.");
    }
  };

  const handleReply = async (ticketId: string) => {
    const body = replyDrafts[ticketId]?.trim();
    if (!body) return;
    await apiClient.post(`/support/tickets/${ticketId}/reply`, { body });
    setReplyDrafts((prev) => ({ ...prev, [ticketId]: "" }));
    await loadTickets();
  };

  return (
    <div className="space-y-6">
      <div className="ps-card rounded-2xl p-6 space-y-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[var(--ps-accent)] uppercase">
            Help &amp; Support Desk
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[var(--ps-text-primary)]">
            Student Support Tickets
          </h1>
          <p className="mt-1 text-xs text-[var(--ps-text-secondary)]">
            Raise pathway, documentation, payment, or examination enquiries and track administrator replies.
          </p>
        </div>

        {feedback && (
          <div className="flex items-center gap-2 rounded-xl border border-[var(--ps-badge-emerald-border)] bg-[var(--ps-badge-emerald-bg)] p-3 text-xs text-[var(--ps-badge-emerald-text)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-[var(--ps-badge-rose-border)] bg-[var(--ps-badge-rose-bg)] p-3 text-xs text-[var(--ps-badge-rose-text)]">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="ps-input rounded-xl px-3 py-2 text-xs"
            >
              <option value="pathway">Licensing Pathway</option>
              <option value="documentation">Documentation &amp; SOP</option>
              <option value="examination">Examination Engine</option>
              <option value="payment">Payments &amp; Invoices</option>
              <option value="technical">Technical Issue</option>
              <option value="other">Other</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="ps-input rounded-xl px-3 py-2 text-xs"
            >
              <option value="normal">Normal Priority (24h SLA)</option>
              <option value="high">High Priority (12h SLA)</option>
              <option value="urgent">Urgent (4h SLA)</option>
              <option value="low">Low Priority (48h SLA)</option>
            </select>
            <input
              type="text"
              required
              placeholder="Ticket Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="ps-input sm:col-span-2 rounded-xl px-3 py-2 text-xs"
            />
          </div>
          <textarea
            required
            rows={3}
            placeholder="Describe your question or issue..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="ps-input w-full rounded-xl px-3 py-2 text-xs"
          />
          <button type="submit" className="ps-btn-accent rounded-xl px-4 py-2 text-xs font-semibold">
            Submit Support Ticket
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {tickets.length === 0 ? (
          <div className="ps-card rounded-2xl p-8 text-center text-xs text-[var(--ps-text-secondary)]">
            No support tickets submitted yet.
          </div>
        ) : (
          tickets.map((t) => (
            <div key={t._id} className="ps-card rounded-2xl p-6 text-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-[var(--ps-blue)]" />
                  <span className="font-mono font-bold text-[var(--ps-accent)]">
                    {t.ticketNumber}
                  </span>
                  <strong className="text-sm text-[var(--ps-text-primary)]">{t.subject}</strong>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {t.slaResponseDueAt && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ps-badge-slate-bg)] px-2.5 py-0.5 text-[10px] text-[var(--ps-badge-slate-text)]">
                      <Clock className="h-3 w-3" /> Response Due:{" "}
                      {new Date(t.slaResponseDueAt).toLocaleString()}
                    </span>
                  )}
                  <span className="rounded-full bg-[var(--ps-badge-blue-bg)] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[var(--ps-badge-blue-text)]">
                    {t.status.replace(/_/g, " ")}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                {t.messages.map((m) => (
                  <div
                    key={m._id}
                    className={`rounded-xl border p-3 ${
                      m.senderAccountType === "admin"
                        ? "border-[var(--ps-badge-blue-border)] bg-[var(--ps-badge-blue-bg)]"
                        : "ps-card-muted"
                    }`}
                  >
                    <p className="font-semibold text-[var(--ps-text-primary)]">
                      {m.senderName}
                      {m.senderAccountType === "admin" && (
                        <span className="ml-2 text-[10px] font-semibold uppercase text-[var(--ps-blue)]">
                          PhysioSphere Team
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-[var(--ps-text-secondary)]">{m.body}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Write a reply..."
                  value={replyDrafts[t._id] || ""}
                  onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [t._id]: e.target.value }))}
                  className="ps-input flex-1 rounded-xl px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => void handleReply(t._id)}
                  className="ps-btn-primary inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function StudentSupportPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Help & Support"
        subtitle="Direct student-to-advisor support tickets and updates"
      >
        <SupportContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
