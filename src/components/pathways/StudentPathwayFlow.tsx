"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  FolderLock,
  IndianRupee,
  Package,
  Plane,
  ShieldCheck,
} from "lucide-react";

export interface StudentStageNodeData {
  stageKey: string;
  name: string;
  order: number;
  description: string;
  category: string;
  stageStatus: string;
  paymentStatus: string;
  serviceStatus: string;
  regulatoryOutcomeStatus: string;
  servicePriceMinorUnits: number;
  regulatorFeeDisplay: string;
  currency: string;
  estimatedDuration: string;
  requiredDocuments: string[];
  studentInstructions: string;
  studentVisibleNotes: string;
  position: { x: number; y: number };
  deadlineAt?: string | null;
  completionCriteria?: string;
  assignedDepartment?: string;
}

interface StudentPathwayFlowProps {
  stages: StudentStageNodeData[];
  dependencies: { fromStageKey: string; toStageKey: string; condition?: string }[];
  countryCode?: string;
  authorityCode?: string;
  pathwayName?: string;
}

const BLOCKED_STATUSES = new Set([
  "Correction Required",
  "Prerequisite Pending",
  "On Hold",
  "Documents Required",
  "Payment Required",
]);

const FLIGHT_LEVELS = [
  { level: "Level 01", title: "Check-in", detail: "Registration & Eligibility", minPct: 0 },
  {
    level: "Level 02",
    title: "Destination Confirmed",
    detail: "Authority Pathway Active",
    minPct: 1,
  },
  {
    level: "Level 03",
    title: "Boarding Preparation",
    detail: "Documents & Verification",
    minPct: 25,
  },
  {
    level: "Level 04",
    title: "Take-off",
    detail: "Exam Prep & Applications",
    minPct: 50,
  },
  {
    level: "Level 05",
    title: "International Journey",
    detail: "Assessment & Review",
    minPct: 75,
  },
  {
    level: "Level 06",
    title: "Arrival",
    detail: "Licensing & Career Launch",
    minPct: 100,
  },
] as const;

function isDone(status: string) {
  return status === "Completed" || status === "Verified";
}

function getStatusBadgeStyle(status: string): {
  bg: string;
  color: string;
  border: string;
} {
  if (isDone(status) || status === "paid" || status === "approved" || status === "completed") {
    return {
      bg: "var(--ps-emerald-soft)",
      color: "var(--ps-emerald)",
      border: "var(--ps-emerald)",
    };
  }
  if (BLOCKED_STATUSES.has(status) || status === "rejected" || status === "refunded") {
    return {
      bg: "var(--ps-rose-soft)",
      color: "var(--ps-rose)",
      border: "var(--ps-rose)",
    };
  }
  if (status === "In Progress" || status === "in_progress" || status === "Available" || status === "pending") {
    return {
      bg: "var(--ps-blue-soft)",
      color: "var(--ps-blue)",
      border: "var(--ps-blue)",
    };
  }
  return {
    bg: "var(--ps-surface-muted)",
    color: "var(--ps-text-muted)",
    border: "var(--ps-border)",
  };
}

export function StudentPathwayFlow({
  stages,
  dependencies,
  countryCode,
  authorityCode,
  pathwayName,
}: StudentPathwayFlowProps) {
  const sortedStages = useMemo(
    () => [...stages].sort((a, b) => a.order - b.order),
    [stages]
  );

  const firstPending = useMemo(
    () => sortedStages.find((s) => !isDone(s.stageStatus)) || sortedStages[0] || null,
    [sortedStages]
  );

  const [selectedStageKey, setSelectedStageKey] = useState<string>(
    firstPending?.stageKey || ""
  );

  const selectedStage =
    sortedStages.find((s) => s.stageKey === selectedStageKey) ||
    firstPending ||
    sortedStages[0] ||
    null;

  const completedStages = useMemo(
    () => sortedStages.filter((s) => isDone(s.stageStatus)),
    [sortedStages]
  );

  const blockedStages = useMemo(
    () => sortedStages.filter((s) => BLOCKED_STATUSES.has(s.stageStatus)),
    [sortedStages]
  );

  const pendingDocuments = useMemo(() => {
    const docs = new Set<string>();
    for (const s of sortedStages) {
      if (!isDone(s.stageStatus)) {
        for (const d of s.requiredDocuments ?? []) {
          docs.add(d);
        }
      }
    }
    return Array.from(docs);
  }, [sortedStages]);

  const completionPercent =
    sortedStages.length > 0
      ? Math.round((completedStages.length / sortedStages.length) * 100)
      : 0;

  // Determine current active flight level based on actual verified milestone percentage
  const activeLevelIndex = useMemo(() => {
    if (sortedStages.length === 0) return 0;
    if (completionPercent >= 100) return 5;
    if (completionPercent >= 75) return 4;
    if (completionPercent >= 50) return 3;
    if (completionPercent >= 20) return 2;
    return 1; // Level 02 Destination Confirmed when pathway exists & Check-in done
  }, [completionPercent, sortedStages.length]);

  const stageDeps = useMemo(() => {
    if (!selectedStage) return [];
    return dependencies.filter((d) => d.toStageKey === selectedStage.stageKey);
  }, [dependencies, selectedStage]);

  return (
    <div className="space-y-6">
      {/* Flight to Your Future Horizontal Sequential Experience */}
      <section className="ps-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p
              className="text-[11px] font-bold tracking-[0.18em] uppercase"
              style={{ color: "var(--ps-accent)" }}
            >
              Flight to Your Future {countryCode ? `· ${countryCode}` : ""}{" "}
              {authorityCode ? `(${authorityCode})` : ""}
            </p>
            <h2
              className="mt-1 font-serif text-xl font-semibold"
              style={{ color: "var(--ps-text)" }}
            >
              {pathwayName || "International Physiotherapy Career Progression"}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                Verified Milestone Progress
              </p>
              <p
                className="font-mono text-lg font-bold"
                style={{ color: "var(--ps-blue)" }}
              >
                {completionPercent}% ({completedStages.length}/{sortedStages.length})
              </p>
            </div>
          </div>
        </div>

        {/* Runway / Aeroplane Progress Track */}
        <div className="ps-card-muted relative rounded-2xl p-5">
          <div className="relative h-3 w-full rounded-full" style={{ background: "var(--ps-border)" }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${completionPercent}%`,
                background: "linear-gradient(90deg, var(--ps-primary) 0%, var(--ps-accent) 100%)",
              }}
            />
            <div
              data-testid="flight-progress-plane"
              data-progress={String(completionPercent)}
              title={`Verified Progress: ${completionPercent}%`}
              className="ps-preserve-white absolute -top-3.5 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border-2 shadow-md transition-all duration-500"
              style={{
                left: `${Math.max(4, Math.min(96, completionPercent))}%`,
                backgroundColor: "var(--ps-primary)",
                borderColor: "var(--ps-accent)",
                color: "#FFFFFF",
              }}
            >
              <Plane className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {FLIGHT_LEVELS.map((lvl, idx) => {
              const isCompleted =
                idx < activeLevelIndex || (idx === 5 && completionPercent >= 100);
              const isCurrent = idx === activeLevelIndex && completionPercent < 100;
              const statusText = isCompleted
                ? "Completed"
                : isCurrent
                ? "Current Level"
                : "Next";

              return (
                <div
                  key={lvl.level}
                  className="rounded-xl border p-3 text-xs transition-all"
                  style={{
                    borderColor: isCurrent
                      ? "var(--ps-accent)"
                      : isCompleted
                      ? "var(--ps-emerald)"
                      : "var(--ps-border)",
                    background: isCurrent
                      ? "var(--ps-accent-soft)"
                      : isCompleted
                      ? "var(--ps-emerald-soft)"
                      : "var(--ps-surface)",
                  }}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="font-mono text-[10px] font-bold uppercase"
                      style={{ color: "var(--ps-text-muted)" }}
                    >
                      {lvl.level}
                    </span>
                    <span
                      className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase"
                      style={{
                        background: "var(--ps-surface)",
                        color: isCompleted
                          ? "var(--ps-emerald)"
                          : isCurrent
                          ? "var(--ps-accent)"
                          : "var(--ps-text-muted)",
                      }}
                    >
                      {statusText}
                    </span>
                  </div>
                  <p className="mt-1.5 font-semibold" style={{ color: "var(--ps-text)" }}>
                    {lvl.title}
                  </p>
                  <p className="mt-0.5 text-[10px]" style={{ color: "var(--ps-text-muted)" }}>
                    {lvl.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4-Card Operational Summary Strip */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="ps-card-muted rounded-xl p-3.5">
            <div className="flex items-center gap-1.5 font-semibold" style={{ color: "var(--ps-emerald)" }}>
              <CheckCircle2 className="h-4 w-4" />
              <span>Completed Milestones</span>
            </div>
            <p className="mt-1 font-mono text-lg font-bold" style={{ color: "var(--ps-text)" }}>
              {completedStages.length} of {sortedStages.length}
            </p>
          </div>

          <div className="ps-card-muted rounded-xl p-3.5">
            <div className="flex items-center gap-1.5 font-semibold" style={{ color: "var(--ps-blue)" }}>
              <Clock className="h-4 w-4" />
              <span>Current Milestone</span>
            </div>
            <p className="mt-1 truncate font-semibold" style={{ color: "var(--ps-text)" }}>
              {firstPending ? firstPending.name : "All Milestones Completed"}
            </p>
          </div>

          <div className="ps-card-muted rounded-xl p-3.5">
            <div className="flex items-center gap-1.5 font-semibold" style={{ color: "var(--ps-rose)" }}>
              <AlertTriangle className="h-4 w-4" />
              <span>Blocked Requirements</span>
            </div>
            <p className="mt-1 font-mono text-lg font-bold" style={{ color: "var(--ps-text)" }}>
              {blockedStages.length}
            </p>
          </div>

          <div className="ps-card-muted rounded-xl p-3.5">
            <div className="flex items-center gap-1.5 font-semibold" style={{ color: "var(--ps-accent)" }}>
              <FolderLock className="h-4 w-4" />
              <span>Pending Documents</span>
            </div>
            <p className="mt-1 font-mono text-lg font-bold" style={{ color: "var(--ps-text)" }}>
              {pendingDocuments.length}
            </p>
          </div>
        </div>
      </section>

      {/* Country-Specific Sequential Milestones & Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sequential Step List */}
        <div className="ps-card rounded-2xl p-5 lg:col-span-5 space-y-3">
          <h3 className="text-sm font-semibold" style={{ color: "var(--ps-text)" }}>
            Country-Specific Milestones ({sortedStages.length})
          </h3>
          <div className="space-y-2.5 max-h-135 overflow-y-auto pr-1">
            {sortedStages.map((stage) => {
              const isSelected = selectedStage?.stageKey === stage.stageKey;
              const badgeStyle = getStatusBadgeStyle(stage.stageStatus);
              return (
                <button
                  key={stage.stageKey}
                  type="button"
                  onClick={() => setSelectedStageKey(stage.stageKey)}
                  className="w-full rounded-xl border p-3.5 text-left text-xs transition-all"
                  style={{
                    borderColor: isSelected ? "var(--ps-accent)" : "var(--ps-border)",
                    background: isSelected ? "var(--ps-accent-soft)" : "var(--ps-surface-muted)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-[10px] font-bold uppercase"
                      style={{ color: "var(--ps-blue)" }}
                    >
                      Step {stage.order} · {stage.category.replace(/_/g, " ")}
                    </span>
                    <span
                      className="rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        background: badgeStyle.bg,
                        color: badgeStyle.color,
                        borderColor: badgeStyle.border,
                      }}
                    >
                      {stage.stageStatus}
                    </span>
                  </div>
                  <p className="mt-1.5 font-semibold" style={{ color: "var(--ps-text)" }}>
                    {stage.name}
                  </p>
                  <p className="mt-0.5 text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                    {stage.estimatedDuration} ·{" "}
                    {stage.servicePriceMinorUnits > 0
                      ? `${stage.currency} ${(stage.servicePriceMinorUnits / 100).toLocaleString()}`
                      : "Included / Configurable"}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detailed Stage Inspector */}
        <div className="ps-card rounded-2xl p-6 lg:col-span-7">
          {!selectedStage ? (
            <p className="text-xs" style={{ color: "var(--ps-text-muted)" }}>
              Select any milestone on the left to inspect its checklist, statuses, and deliverables.
            </p>
          ) : (
            <div className="space-y-5 text-xs">
              <div
                className="flex flex-wrap items-start justify-between gap-3 border-b pb-4"
                style={{ borderColor: "var(--ps-border)" }}
              >
                <div>
                  <span
                    className="font-mono text-[11px] font-bold uppercase"
                    style={{ color: "var(--ps-accent)" }}
                  >
                    Milestone {selectedStage.order} · {selectedStage.category.replace(/_/g, " ")}
                  </span>
                  <h3
                    className="mt-1 font-serif text-xl font-semibold"
                    style={{ color: "var(--ps-text)" }}
                  >
                    {selectedStage.name}
                  </h3>
                  <p className="mt-1 leading-relaxed" style={{ color: "var(--ps-text-muted)" }}>
                    {selectedStage.description}
                  </p>
                </div>
                {selectedStage.deadlineAt && (
                  <span
                    className="rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      borderColor: "var(--ps-amber)",
                      background: "var(--ps-amber-soft)",
                      color: "var(--ps-amber)",
                    }}
                  >
                    Target: {new Date(selectedStage.deadlineAt).toLocaleDateString()}
                  </span>
                )}
              </div>

              {/* 4 Separate Non-Collapsed Statuses */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    ["Milestone Status", selectedStage.stageStatus],
                    ["Payment Status", selectedStage.paymentStatus],
                    ["Service Delivery", selectedStage.serviceStatus],
                    ["External Regulator", selectedStage.regulatoryOutcomeStatus],
                  ] as const
                ).map(([label, val]) => {
                  const st = getStatusBadgeStyle(val);
                  return (
                    <div key={label} className="ps-card-muted rounded-xl p-3">
                      <p className="text-[10px] uppercase" style={{ color: "var(--ps-text-muted)" }}>
                        {label}
                      </p>
                      <p
                        className="mt-1 font-semibold capitalize"
                        style={{ color: st.color }}
                      >
                        {val.replace(/_/g, " ")}
                      </p>
                    </div>
                  );
                })}
              </div>

              {stageDeps.length > 0 && (
                <div className="ps-card-muted rounded-xl p-3.5">
                  <p className="font-semibold" style={{ color: "var(--ps-text)" }}>
                    Prerequisites
                  </p>
                  <ul className="mt-1 list-disc pl-4 space-y-0.5" style={{ color: "var(--ps-text-muted)" }}>
                    {stageDeps.map((dep) => {
                      const pre = sortedStages.find((s) => s.stageKey === dep.fromStageKey);
                      return (
                        <li key={`${dep.fromStageKey}-${dep.toStageKey}-${dep.condition ?? ""}`}>
                          {pre ? `Step ${pre.order}: ${pre.name}` : dep.fromStageKey}
                          {dep.condition ? ` (${dep.condition})` : ""}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="ps-card-muted rounded-xl p-4 space-y-2">
                  <h4
                    className="flex items-center gap-1.5 font-semibold"
                    style={{ color: "var(--ps-text)" }}
                  >
                    <FileText className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
                    <span>Required Documents Checklist</span>
                  </h4>
                  {(selectedStage.requiredDocuments ?? []).length === 0 ? (
                    <p style={{ color: "var(--ps-text-muted)" }}>
                      No document upload required for this milestone.
                    </p>
                  ) : (
                    <ul className="list-disc space-y-1 pl-4" style={{ color: "var(--ps-text)" }}>
                      {selectedStage.requiredDocuments.map((doc) => (
                        <li key={doc}>{doc.replace(/_/g, " ")}</li>
                      ))}
                    </ul>
                  )}
                  <Link
                    href="/student/documents/"
                    className="inline-flex items-center gap-1.5 pt-1 font-semibold hover:underline"
                    style={{ color: "var(--ps-blue)" }}
                  >
                    <FolderLock className="h-3.5 w-3.5" />
                    <span>Open Secure Document Vault →</span>
                  </Link>
                </div>

                <div className="ps-card-muted rounded-xl p-4 space-y-2">
                  <h4
                    className="flex items-center gap-1.5 font-semibold"
                    style={{ color: "var(--ps-text)" }}
                  >
                    <IndianRupee className="h-4 w-4" style={{ color: "var(--ps-emerald)" }} />
                    <span>Services &amp; Official Fee Separation</span>
                  </h4>
                  <p style={{ color: "var(--ps-text-muted)" }}>
                    PhysioSphere Assistance:{" "}
                    <strong style={{ color: "var(--ps-text)" }}>
                      {selectedStage.servicePriceMinorUnits > 0
                        ? `${selectedStage.currency} ${(selectedStage.servicePriceMinorUnits / 100).toLocaleString()}`
                        : "Included in Qualifying Package"}
                    </strong>
                  </p>
                  <p style={{ color: "var(--ps-text-muted)" }}>
                    Official Regulator Fee:{" "}
                    <strong style={{ color: "var(--ps-amber)" }}>
                      {selectedStage.regulatorFeeDisplay}
                    </strong>
                  </p>
                  <Link
                    href="/student/packages/"
                    className="ps-btn-primary mt-1 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11px] font-semibold"
                  >
                    <Package className="h-3.5 w-3.5" />
                    <span>Explore Relevant Services</span>
                  </Link>
                </div>
              </div>

              {(selectedStage.studentInstructions || selectedStage.studentVisibleNotes) && (
                <div
                  className="rounded-xl border p-4 space-y-1.5"
                  style={{
                    borderColor: "var(--ps-blue)",
                    background: "var(--ps-blue-soft)",
                  }}
                >
                  <p className="font-semibold" style={{ color: "var(--ps-text)" }}>
                    Guidance &amp; Student Action Instructions
                  </p>
                  {selectedStage.studentInstructions && (
                    <p style={{ color: "var(--ps-text)" }}>
                      {selectedStage.studentInstructions}
                    </p>
                  )}
                  {selectedStage.studentVisibleNotes && (
                    <p style={{ color: "var(--ps-blue)" }}>
                      Staff Note: {selectedStage.studentVisibleNotes}
                    </p>
                  )}
                </div>
              )}

              <div
                className="flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-[11px]"
                style={{
                  borderColor: "var(--ps-border)",
                  background: "var(--ps-surface-muted)",
                  color: "var(--ps-text-muted)",
                }}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" style={{ color: "var(--ps-accent)" }} />
                <span>
                  Internal milestone progression only — does not represent an official licensing decision or examination pass probability.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
