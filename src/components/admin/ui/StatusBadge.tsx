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

const TONE_CLASSES: Record<BadgeTone, string> = {
  emerald: "border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  amber: "border-amber-500/40 bg-amber-500/12 text-amber-800 dark:text-amber-200",
  rose: "border-rose-500/35 bg-rose-500/12 text-rose-700 dark:text-rose-200",
  blue: "border-sky-500/35 bg-sky-500/12 text-sky-800 dark:text-sky-200",
  gold: "border-[#D4AF37]/45 bg-[#D4AF37]/15 text-[#8B5E10] dark:text-[#FFE5A0]",
  slate: "border-slate-400/35 bg-slate-500/12 text-slate-600 dark:text-slate-300",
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
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize whitespace-nowrap ${TONE_CLASSES[cfg.tone]} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{customLabel ?? cfg.label}</span>
    </span>
  );
}
