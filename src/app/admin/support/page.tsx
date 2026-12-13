"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { HelpCircle, RefreshCcw, Send } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import {
  EmptyState,
  ErrorState,
  FilterBar,
  PortalCard,
  TableSkeleton,
} from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface TicketItem {
  _id: string;
  ticketNumber: string;
  studentId: string;
  category: string;
  priority: string;
  subject: string;
  status: string;
  messages: { _id: string; senderName: string; body: string; isInternal: boolean; createdAt?: string }[];
  createdAt?: string;
}

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [replyInternal, setReplyInternal] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<{ tickets: TicketItem[] }>("/support/tickets");
      setTickets(res.tickets || []);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load support tickets.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const handleReply = async (ticketId: string) => {
    const body = replyText[ticketId]?.trim();
    if (!body) return;
    setFeedback(null);
    try {
      await apiClient.post(`/support/tickets/${ticketId}/reply`, {
        body,
        isInternal: Boolean(replyInternal[ticketId]),
      });
      setReplyText((prev) => ({ ...prev, [ticketId]: "" }));
      setFeedback("Ticket reply recorded.");
      await loadTickets();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to send ticket reply.");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.ticketNumber.toLowerCase().includes(q) ||
        t.studentId.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q)
      );
    });
  }, [tickets, search, statusFilter]);

  return (
    <AdminPortalShell
      title="Support Tickets"
      subtitle="Student Enquiries, Escalations & Bidirectional Resolution Queue"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--ps-text-primary)" }}>
              Support Tickets ({filtered.length})
            </h1>
            <p className="text-xs" style={{ color: "var(--ps-text-secondary)" }}>
              Respond directly to student portal queries or record confidential internal escalation notes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadTickets()}
            className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        <FilterBar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by ticket #, student ID, or subject..."
        >
          <select
            name="ticket-status-filter"
            aria-label="Filter by ticket status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="ps-input rounded-xl px-3 py-2 text-xs font-medium"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="waiting_on_student">Waiting on Student</option>
            <option value="resolved">Resolved</option>
          </select>
        </FilterBar>

        {error && <ErrorState message={error} onRetry={() => void loadTickets()} />}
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

        {loading ? (
          <PortalCard>
            <TableSkeleton rows={4} />
          </PortalCard>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No support tickets in queue"
            description="Student tickets submitted from the Student Portal appear here immediately."
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((t) => (
              <PortalCard key={t._id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4" style={{ color: "var(--ps-blue)" }} />
                    <span className="font-mono text-xs font-bold" style={{ color: "var(--ps-blue)" }}>
                      {t.ticketNumber}
                    </span>
                    <span className="text-xs font-bold">{t.subject}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px]" style={{ color: "var(--ps-text-secondary)" }}>
                      {t.studentId}
                    </span>
                    <StatusBadge status={t.priority} />
                    <StatusBadge status={t.status} />
                  </div>
                </div>

                <div className="space-y-2">
                  {t.messages.map((m) => (
                    <div
                      key={m._id}
                      className="rounded-xl border px-3 py-2 text-xs"
                      style={{
                        backgroundColor: "var(--ps-surface-muted)",
                        borderColor: "var(--ps-border)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong style={{ color: "var(--ps-text-primary)" }}>{m.senderName}</strong>
                        {m.isInternal && <StatusBadge status="draft" customLabel="Internal Note" />}
                      </div>
                      <p className="mt-1" style={{ color: "var(--ps-text-secondary)" }}>
                        {m.body}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <input
                    type="text"
                    name={`reply-${t._id}`}
                    value={replyText[t._id] || ""}
                    onChange={(e) => setReplyText((prev) => ({ ...prev, [t._id]: e.target.value }))}
                    placeholder="Write reply..."
                    className="ps-input flex-1 min-w-[200px] rounded-xl px-3 py-2"
                  />
                  <label className="inline-flex items-center gap-1.5 text-[11px]">
                    <input
                      type="checkbox"
                      checked={Boolean(replyInternal[t._id])}
                      onChange={(e) =>
                        setReplyInternal((prev) => ({ ...prev, [t._id]: e.target.checked }))
                      }
                    />
                    <span>Internal note</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleReply(t._id)}
                    className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Send Reply</span>
                  </button>
                </div>
              </PortalCard>
            ))}
          </div>
        )}
      </div>
    </AdminPortalShell>
  );
}
