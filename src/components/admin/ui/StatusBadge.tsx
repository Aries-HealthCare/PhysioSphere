"use client";

import React from "react";
import {
  AlertTriangle,
  Archive,
  Ban,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

type BadgeTone = "emerald" | "amber" | "rose" | "blue" | "gold" | "slate";

const STATUS_STYLE_MAP: Record<
  string,
  { label: string; tone: BadgeTone; Icon: React.ComponentType<{ className?: string }> }
> = {
  verified: { label: "Verified", tone: "emerald", Icon: CheckCircle2 },
  approved: { label: "Approved", tone: "emerald", Icon: CheckCircle2 },
  active: { label: "Active", tone: "emerald", Icon: CheckCircle2 },
  paid: { label: "Paid", tone: "emerald", Icon: CheckCircle2 },
  captured: { label: "Captured", tone: "emerald", Icon: CheckCircle2 },
  completed: { label: "Completed", tone: "emerald", Icon: CheckCircle2 },
  resolved: { label: "Resolved", tone: "emerald", Icon: CheckCircle2 },
  operational: { label: "Operational", tone: "emerald", Icon: CheckCircle2 },
  published: { label: "Published", tone: "emerald", Icon: CheckCircle2 },
  decided: { label: "Decided", tone: "blue", Icon: CheckCircle2 },

  pending: { label: "Pending", tone: "amber", Icon: Clock },
  pending_verification: { label: "Pending Email", tone: "amber", Icon: Clock },
  not_decided: { label: "Undecided", tone: "amber", Icon: Clock },
  in_progress: { label: "In Progress", tone: "blue", Icon: Sparkles },
  under_review: { label: "Under Review", tone: "blue", Icon: Clock },
  open: { label: "Open", tone: "amber", Icon: AlertTriangle },
  draft: { label: "Draft", tone: "slate", Icon: Clock },

  correction_required: { label: "Correction Required", tone: "amber", Icon: AlertTriangle },
  degraded: { label: "Degraded", tone: "amber", Icon: AlertTriangle },

  rejected: { label: "Rejected", tone: "rose", Icon: Ban },
  suspended: { label: "Suspended", tone: "rose", Icon: ShieldAlert },
  failed: { label: "Failed", tone: "rose", Icon: Ban },
  timed_out: { label: "Timed Out", tone: "rose", Icon: Clock },
  dead_letter: { label: "Dead Letter", tone: "rose", Icon: ShieldAlert },
  urgent: { label: "Urgent", tone: "rose", Icon: AlertTriangle },
  high: { label: "High", tone: "amber", Icon: AlertTriangle },

  archived: { label: "Archived", tone: "slate", Icon: Archive },
  dismissed: { label: "Dismissed", tone: "slate", Icon: Archive },
  unpaid: { label: "Unpaid", tone: "slate", Icon: Clock },
};

const TONE_VARS: Record<BadgeTone, React.CSSProperties> = {
  emerald: {
    backgroundColor: "var(--ps-badge-emerald-bg, rgba(5, 150, 105, 0.12))",
    borderColor: "var(--ps-badge-emerald-border, rgba(5, 150, 105, 0.28))",
    color: "var(--ps-badge-emerald-text, #047857)",
  },
  amber: {
    backgroundColor: "var(--ps-badge-amber-bg, rgba(217, 119, 6, 0.12))",
    borderColor: "var(--ps-badge-amber-border, rgba(217, 119, 6, 0.30))",
    color: "var(--ps-badge-amber-text, #B45309)",
  },
  rose: {
    backgroundColor: "var(--ps-badge-rose-bg, rgba(220, 38, 38, 0.10))",
    borderColor: "var(--ps-badge-rose-border, rgba(220, 38, 38, 0.28))",
    color: "var(--ps-badge-rose-text, #BE123C)",
  },
  blue: {
    backgroundColor: "var(--ps-badge-blue-bg, rgba(37, 99, 235, 0.10))",
    borderColor: "var(--ps-badge-blue-border, rgba(37, 99, 235, 0.26))",
    color: "var(--ps-badge-blue-text, #1D4ED8)",
  },
  gold: {
    backgroundColor: "var(--ps-badge-gold-bg, rgba(184, 154, 88, 0.15))",
    borderColor: "var(--ps-badge-gold-border, rgba(184, 154, 88, 0.36))",
    color: "var(--ps-badge-gold-text, #8B5E10)",
  },
  slate: {
    backgroundColor: "var(--ps-badge-slate-bg, rgba(100, 116, 139, 0.10))",
    borderColor: "var(--ps-badge-slate-border, rgba(100, 116, 139, 0.24))",
    color: "var(--ps-badge-slate-text, #475569)",
  },
};

export function StatusBadge({
  status,
  customLabel,
  className = "",
}: {
  status: string;
  customLabel?: string;
  className?: string;
}) {
  const key = (status || "").toLowerCase().trim();
  const cfg = STATUS_STYLE_MAP[key] ?? {
    label: status ? status.replace(/_/g, " ") : "Unknown",
    tone: "slate" as BadgeTone,
    Icon: Clock,
  };
  const Icon = cfg.Icon;

  return (
    <span
      style={TONE_VARS[cfg.tone]}
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize whitespace-nowrap ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{customLabel ?? cfg.label}</span>
    </span>
  );
}
