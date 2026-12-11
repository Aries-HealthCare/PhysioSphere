"use client";

import React, { useCallback, useEffect, useState } from "react";
import { HelpCircle, Send } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient } from "@/lib/apiClient";

interface TicketItem {
  _id: string;
  ticketNumber: string;
  category: string;
  priority: string;
  subject: string;
  status: string;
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
  const [message, setMessage] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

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
    await apiClient.post("/support/tickets", {
      category,
      priority: "normal",
      subject,
      message,
    });
    setSubject("");
    setMessage("");
    await loadTickets();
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
      <div className="glass-sapphire-card rounded-3xl p-6">
        <p className="text-xs font-semibold tracking-wider text-[#D4AF37] uppercase">
          Help &amp; Support Desk
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
          Student Support Tickets
        </h1>
        <form onSubmit={handleCreate} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
            >
              <option value="pathway">Licensing Pathway</option>
              <option value="documentation">Documentation &amp; SOP</option>
              <option value="examination">Examination Engine</option>
              <option value="payment">Payments &amp; Invoices</option>
              <option value="technical">Technical Issue</option>
              <option value="other">Other</option>
            </select>
            <input
              type="text"
              required
              placeholder="Ticket Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="sm:col-span-2 rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
            />
          </div>
          <textarea
            required
            rows={3}
            placeholder="Describe your question or issue..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
          />
          <button type="submit" className="btn-gold rounded-xl px-4 py-2 text-xs font-semibold">
            Submit Support Ticket
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {tickets.map((t) => (
          <div key={t._id} className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-[#38BDF8]" />
                <span className="font-mono text-[#D4AF37]">{t.ticketNumber}</span>
                <strong className="text-sm text-white">{t.subject}</strong>
              </div>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] uppercase text-slate-200">
                {t.status.replace("_", " ")}
              </span>
            </div>
            <div className="space-y-2">
              {t.messages.map((m) => (
                <div
                  key={m._id}
                  className={`rounded-xl border p-3 ${
                    m.senderAccountType === "admin"
                      ? "border-[#38BDF8]/30 bg-[#102B50]/40"
                      : "border-white/10 bg-[#071426]"
                  }`}
                >
                  <p className="font-semibold text-[#FFE5A0]">{m.senderName}</p>
                  <p className="mt-1 text-slate-200">{m.body}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2 pt-2">
              <input
                type="text"
                placeholder="Write a reply..."
                value={replyDrafts[t._id] || ""}
                onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [t._id]: e.target.value }))}
                className="flex-1 rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => void handleReply(t._id)}
                className="btn-cerulean inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function StudentSupportPage() {
  return (
    <PageShell
      currentPath="/student/support/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "Help & Support", path: "/student/support/" },
      ]}
    >
      <section className="stage-sapphire-dark min-h-[70vh]">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <SupportContent />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
