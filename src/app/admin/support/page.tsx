"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Clock, HelpCircle, RefreshCcw, Send } from "lucide-react";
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
  assignedToUserId?: string | null;
  assignedToName?: string | null;
  slaResponseDueAt?: string | null;
  escalated?: boolean;
  escalationReason?: string | null;
  resolutionSummary?: string | null;
  messages: {
    _id: string;
    senderName: string;
    body: string;
    isInternal: boolean;
    createdAt?: string;
  }[];
  createdAt?: string;
}

interface StaffOption {
  userId: string;
  fullName: string;
  designation: string;
}

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [staff, setStaff] = useState<StaffOption[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [replyInternal, setReplyInternal] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [tRes, mRes] = await Promise.allSettled([
      apiClient.get<{ tickets: TicketItem[] }>("/support/tickets"),
      apiClient.get<{ mentors: StaffOption[] }>("/mentors"),
    ]);
    if (tRes.status === "fulfilled") {
      setTickets(tRes.value.tickets || []);
    } else {
      setError(
        tRes.reason instanceof ApiClientError
          ? tRes.reason.message
          : "Failed to load support tickets."
      );
    }
    if (mRes.status === "fulfilled") {
      setStaff(mRes.value.mentors || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleReply = async (ticketId: string) => {
    const body = replyText[ticketId]?.trim();
    if (!body) return;
    setFeedback(null);
    setError(null);
    try {
      await apiClient.post(`/support/tickets/${ticketId}/reply`, {
        body,
        isInternal: Boolean(replyInternal[ticketId]),
      });
      setReplyText((prev) => ({ ...prev, [ticketId]: "" }));
      setFeedback(
        replyInternal[ticketId]
          ? "Confidential internal note added (hidden from student)."
          : "Public reply sent to Student Portal."
      );
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to send ticket reply.");
    }
  };

  const handleUpdateTicket = async (
    ticketId: string,
    payload: {
      status?: string;
      assignedToUserId?: string | null;
      escalated?: boolean;
      escalationReason?: string;
      resolutionSummary?: string;
    }
  ) => {
    setFeedback(null);
    setError(null);
    try {
      await apiClient.patch(`/support/tickets/${ticketId}`, payload);
      setFeedback("Ticket assignment / SLA workflow updated.");
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update support ticket.");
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
      subtitle="Student Enquiries, Assignment, SLA Deadlines, Escalations & Bidirectional Resolution"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--ps-text-primary)]">
              Support Tickets ({filtered.length})
            </h1>
            <p className="text-xs text-[var(--ps-text-secondary)]">
              Assign handlers, monitor response SLAs, escalate critical issues, and communicate with students or log internal notes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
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
            <option value="closed">Closed</option>
          </select>
        </FilterBar>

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
                  <div className="flex flex-wrap items-center gap-2">
                    <HelpCircle className="h-4 w-4 text-[var(--ps-blue)]" />
                    <span className="font-mono text-xs font-bold text-[var(--ps-blue)]">
                      {t.ticketNumber}
                    </span>
                    <span className="text-xs font-bold text-[var(--ps-text-primary)]">
                      {t.subject}
                    </span>
                    {t.escalated && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ps-badge-rose-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ps-badge-rose-text)]">
                        <AlertTriangle className="h-3 w-3" /> Escalated
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-[var(--ps-text-secondary)]">
                      {t.studentId}
                    </span>
                    {t.slaResponseDueAt && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ps-badge-slate-bg)] px-2 py-0.5 text-[10px] text-[var(--ps-badge-slate-text)]">
                        <Clock className="h-3 w-3" /> SLA: {new Date(t.slaResponseDueAt).toLocaleString()}
                      </span>
                    )}
                    <StatusBadge status={t.priority} />
                    <StatusBadge status={t.status} />
                  </div>
                </div>

                {/* Staff Controls Bar: Assign, Status, Escalate */}
                <div className="ps-card-muted flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 text-xs">
                  <select
                    aria-label="Assign handler"
                    value={t.assignedToUserId || ""}
                    onChange={(e) =>
                      void handleUpdateTicket(t._id, {
                        assignedToUserId: e.target.value || null,
                      })
                    }
                    className="ps-input rounded-lg px-2.5 py-1 text-[11px]"
                  >
                    <option value="">Unassigned</option>
                    {staff.map((s) => (
                      <option key={s.userId} value={s.userId}>
                        Assign: {s.fullName}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Change ticket status"
                    value={t.status}
                    onChange={(e) => void handleUpdateTicket(t._id, { status: e.target.value })}
                    className="ps-input rounded-lg px-2.5 py-1 text-[11px]"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="waiting_on_student">Waiting on Student</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      void handleUpdateTicket(t._id, {
                        escalated: !t.escalated,
                        escalationReason: !t.escalated ? "Escalated by administrator for SLA review" : "",
                      })
                    }
                    className="ps-btn-secondary rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                  >
                    {t.escalated ? "Clear Escalation" : "Escalate Ticket"}
                  </button>
                </div>

                <div className="space-y-2">
                  {t.messages.map((m) => (
                    <div
                      key={m._id}
                      className="ps-card-muted rounded-xl px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-[var(--ps-text-primary)]">{m.senderName}</strong>
                        {m.isInternal && <StatusBadge status="draft" customLabel="Internal Note" />}
                      </div>
                      <p className="mt-1 text-[var(--ps-text-secondary)]">{m.body}</p>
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
