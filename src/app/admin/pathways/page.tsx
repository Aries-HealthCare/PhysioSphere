"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Globe2,
  Layers,
  Plus,
  Route,
  Search,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { PathwayBuilderFlow } from "@/components/admin/PathwayBuilderFlow";
import { KpiCard } from "@/components/admin/ui/KpiCard";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface AuthorityRow {
  code: string;
  name: string;
  examName: string | null;
  serviceScopeNote?: string;
  estimatedTimeline?: string;
}

interface CountryRow {
  code: string;
  name: string;
  estimatedTimeline?: string;
  authorities: AuthorityRow[];
}

interface StudentStageAdmin {
  stageKey: string;
  name: string;
  order: number;
  category: string;
  stageStatus: string;
  paymentStatus: string;
  serviceStatus: string;
  regulatoryOutcomeStatus: string;
  deadlineAt?: string | null;
  studentVisibleNotes?: string;
  confidentialInternalNotes?: string;
}

interface AdminStudentPathwayItem {
  _id: string;
  studentUserId: string;
  studentId: string;
  fullName: string;
  email: string;
  countryCode: string;
  authorityCode: string;
  name: string;
  status: string;
  totalStages: number;
  completedStages: number;
  progressPercent: number;
  currentStageName: string;
  blockedStagesCount: number;
  overdueStagesCount: number;
  overdueStages: {
    stageKey: string;
    name: string;
    stageStatus: string;
    deadlineAt: string;
  }[];
  stages: StudentStageAdmin[];
}

interface PathwaysSummary {
  totalPathways: number;
  activeCount: number;
  totalOverdueStages: number;
  totalBlockedStages: number;
  averageProgressPercent: number;
}

const STAGE_STATUS_OPTIONS = [
  "Not Started",
  "Prerequisite Pending",
  "Available",
  "Payment Required",
  "Payment Completed",
  "Documents Required",
  "Documents Submitted",
  "Under Review",
  "Correction Required",
  "In Progress",
  "External Authority Pending",
  "Completed",
  "Verified",
  "Not Applicable",
  "On Hold",
  "Cancelled",
];

function AdminPathwaysContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "builder");

  const [countries, setCountries] = useState<CountryRow[]>([]);
  const [pathways, setPathways] = useState<AdminStudentPathwayItem[]>([]);
  const [summary, setSummary] = useState<PathwaysSummary | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [loadingPathways, setLoadingPathways] = useState(false);

  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [selectedStageKey, setSelectedStageKey] = useState<string>("");
  const [stageForm, setStageForm] = useState({
    stageStatus: "Completed",
    paymentStatus: "not_required",
    serviceStatus: "in_progress",
    regulatoryOutcomeStatus: "not_applicable",
    deadlineAt: "",
    studentVisibleNotes: "",
    confidentialInternalNotes: "",
    reason: "",
  });

  const [newStageName, setNewStageName] = useState("");
  const [newStageReason, setNewStageReason] = useState("");
  const [savingStage, setSavingStage] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(
    null
  );

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  useEffect(() => {
    void apiClient
      .get<{ countries: CountryRow[] }>("/countries")
      .then((res) => setCountries(res.countries || []))
      .catch(() => setCountries([]));
  }, []);

  const syncStageForm = useCallback((stage: StudentStageAdmin | undefined) => {
    if (!stage) return;
    setSelectedStageKey(stage.stageKey);
    setStageForm({
      stageStatus: stage.stageStatus,
      paymentStatus: stage.paymentStatus,
      serviceStatus: stage.serviceStatus,
      regulatoryOutcomeStatus: stage.regulatoryOutcomeStatus,
      deadlineAt: stage.deadlineAt ? stage.deadlineAt.slice(0, 10) : "",
      studentVisibleNotes: stage.studentVisibleNotes || "",
      confidentialInternalNotes: stage.confidentialInternalNotes || "",
      reason: "",
    });
  }, []);

  const loadStudentPathways = useCallback(async () => {
    setLoadingPathways(true);
    try {
      const qs = new URLSearchParams();
      if (countryFilter) qs.set("countryCode", countryFilter);
      if (searchQuery.trim()) qs.set("search", searchQuery.trim());
      if (tab === "overdue") qs.set("overdueOnly", "true");

      const res = await apiClient.get<{
        pathways: AdminStudentPathwayItem[];
        summary: PathwaysSummary;
      }>(`/pathways/admin/student-pathways?${qs.toString()}`);

      const list = res.pathways || [];
      setPathways(list);
      setSummary(res.summary || null);

      if (list.length > 0) {
        const current = list.find((p) => p.studentId === selectedStudentId) || list[0];
        setSelectedStudentId(current.studentId);
        const matchingStage =
          current.stages.find((s) => s.stageKey === selectedStageKey) || current.stages[0];
        syncStageForm(matchingStage);
      } else {
        setSelectedStudentId("");
        setSelectedStageKey("");
      }
    } catch {
      setPathways([]);
    } finally {
      setLoadingPathways(false);
    }
  }, [countryFilter, searchQuery, selectedStageKey, selectedStudentId, syncStageForm, tab]);

  useEffect(() => {
    if (tab === "student-pathways" || tab === "overdue") {
      void loadStudentPathways();
    }
  }, [tab, loadStudentPathways]);

  const activeStudentPathway =
    pathways.find((p) => p.studentId === selectedStudentId) || null;

  const handleSelectStudentPathway = (item: AdminStudentPathwayItem) => {
    setFeedback(null);
    setSelectedStudentId(item.studentId);
    syncStageForm(item.stages[0]);
  };

  const handleSaveStageUpdate = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeStudentPathway || !selectedStageKey) return;
    if (stageForm.reason.trim().length < 3) {
      setFeedback({
        tone: "error",
        text: "Please enter an audit reason (at least 3 characters) to update this milestone.",
      });
      return;
    }

    setSavingStage(true);
    setFeedback(null);
    try {
      await apiClient.patch(
        `/pathways/students/${encodeURIComponent(activeStudentPathway.studentId)}/stages/${encodeURIComponent(selectedStageKey)}`,
        {
          stageStatus: stageForm.stageStatus,
          paymentStatus: stageForm.paymentStatus,
          serviceStatus: stageForm.serviceStatus,
          regulatoryOutcomeStatus: stageForm.regulatoryOutcomeStatus,
          deadlineAt: stageForm.deadlineAt
            ? new Date(`${stageForm.deadlineAt}T23:59:59.000Z`).toISOString()
            : null,
          studentVisibleNotes: stageForm.studentVisibleNotes,
          confidentialInternalNotes: stageForm.confidentialInternalNotes,
          reason: stageForm.reason.trim(),
        }
      );
      setFeedback({
        tone: "success",
        text: `Updated milestone "${selectedStageKey}" for ${activeStudentPathway.studentId} & notified student.`,
      });
      await loadStudentPathways();
    } catch (err) {
      setFeedback({
        tone: "error",
        text: err instanceof ApiClientError ? err.message : "Failed to update milestone.",
      });
    } finally {
      setSavingStage(false);
    }
  };

  const handleAddCustomStage = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeStudentPathway || !newStageName.trim() || newStageReason.trim().length < 3) {
      return;
    }
    setSavingStage(true);
    setFeedback(null);
    try {
      const nextOrder = (activeStudentPathway.stages.length || 0) + 1;
      const slug = `custom_${newStageName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "")}_${Date.now().toString(36)}`;
      await apiClient.post(
        `/pathways/students/${encodeURIComponent(activeStudentPathway.studentId)}/stages`,
        {
          stage: {
            stageKey: slug,
            name: newStageName.trim(),
            order: nextOrder,
            description: "Customised milestone stage added by operations team.",
            category: "documentation",
            position: { x: (nextOrder - 1) * 260, y: 120 },
          },
          reason: newStageReason.trim(),
        }
      );
      setNewStageName("");
      setNewStageReason("");
      setFeedback({ tone: "success", text: "Added custom milestone to student pathway." });
      await loadStudentPathways();
    } catch (err) {
      setFeedback({
        tone: "error",
        text: err instanceof ApiClientError ? err.message : "Failed to add stage.",
      });
    } finally {
      setSavingStage(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            ["builder", "Pathway Builder"],
            ["countries", "Countries & Authorities"],
            ["student-pathways", "Student Pathways & Milestones"],
            ["overdue", "Overdue Activities"],
          ].map(([key, label]) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className="rounded-xl border px-4 py-2 font-semibold transition-colors"
                style={{
                  borderColor: active ? "var(--ps-primary)" : "var(--ps-border)",
                  background: active ? "var(--ps-primary)" : "var(--ps-surface)",
                  color: active ? "#FFFFFF" : "var(--ps-text)",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <Link
          href="/admin/compliance/"
          className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Open Compliance &amp; Document Vault →</span>
        </Link>
      </div>

      {tab === "builder" && (
        <div className="ps-card rounded-2xl p-5">
          <PathwayBuilderFlow />
        </div>
      )}

      {tab === "countries" && (
        <div className="ps-card rounded-2xl p-6 text-xs space-y-5">
          <div className="flex items-center gap-2">
            <Globe2 className="h-5 w-5" style={{ color: "var(--ps-blue)" }} />
            <h2 className="text-base font-semibold" style={{ color: "var(--ps-text)" }}>
              Configured Destination Countries &amp; Licensing Authorities ({countries.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {countries.map((c) => (
              <div
                key={c.code}
                className="ps-card-muted rounded-2xl p-4 space-y-3"
              >
                <div
                  className="flex items-center justify-between border-b pb-2.5"
                  style={{ borderColor: "var(--ps-border)" }}
                >
                  <strong className="text-sm" style={{ color: "var(--ps-text)" }}>
                    {c.name}
                  </strong>
                  <span
                    className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold"
                    style={{
                      background: "var(--ps-accent-soft)",
                      color: "var(--ps-accent)",
                    }}
                  >
                    {c.code}
                  </span>
                </div>

                {(c.authorities ?? []).length === 0 ? (
                  <p style={{ color: "var(--ps-text-muted)" }}>
                    No active regulatory authorities configured.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {c.authorities.map((auth) => (
                      <div key={auth.code} className="ps-card rounded-xl p-3 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold" style={{ color: "var(--ps-text)" }}>
                            {auth.name}
                          </span>
                          <span
                            className="font-mono text-[11px] font-bold"
                            style={{ color: "var(--ps-blue)" }}
                          >
                            {auth.code}
                          </span>
                        </div>
                        <p style={{ color: "var(--ps-text-muted)" }}>
                          Exam:{" "}
                          <strong style={{ color: "var(--ps-text)" }}>
                            {auth.examName || "No licensing exam — Portfolio / SOP review"}
                          </strong>
                        </p>
                        {auth.estimatedTimeline && (
                          <p className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                            Timeline: {auth.estimatedTimeline}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {(tab === "student-pathways" || tab === "overdue") && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <KpiCard
              label="Total Active Pathways"
              value={summary?.totalPathways ?? pathways.length}
              tone="navy"
            />
            <KpiCard
              label="Avg Completion %"
              value={`${summary?.averageProgressPercent ?? 0}%`}
              tone="emerald"
            />
            <KpiCard
              label="Blocked Milestones"
              value={summary?.totalBlockedStages ?? 0}
              tone="amber"
            />
            <KpiCard
              label="Overdue Stages"
              value={summary?.totalOverdueStages ?? 0}
              tone="rose"
              onClick={() => setTab("overdue")}
            />
          </div>

          <div className="ps-card rounded-2xl p-4 flex flex-wrap items-center gap-3 text-xs">
            <div className="relative flex-1 min-w-55">
              <Search
                className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5"
                style={{ color: "var(--ps-text-muted)" }}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student ID (PS-...), name, authority..."
                className="ps-input w-full rounded-xl py-2 pr-3 pl-9"
              />
            </div>

            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="ps-input rounded-xl px-3 py-2"
            >
              <option value="">All Countries</option>
              <option value="CA">Canada (CAPR)</option>
              <option value="AU">Australia (APC)</option>
              <option value="UK">United Kingdom (HCPC)</option>
              <option value="US">United States (FSBPT)</option>
              <option value="IE">Ireland (CORU)</option>
              <option value="AE">UAE (DHA/DOH/MOHAP)</option>
            </select>

            <button
              type="button"
              onClick={() => void loadStudentPathways()}
              className="ps-btn-primary rounded-xl px-4 py-2 font-semibold"
            >
              Refresh Queue
            </button>
          </div>

          {feedback && (
            <div
              className="flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium"
              style={{
                borderColor:
                  feedback.tone === "success" ? "var(--ps-emerald)" : "var(--ps-rose)",
                background:
                  feedback.tone === "success" ? "var(--ps-emerald-soft)" : "var(--ps-rose-soft)",
                color: feedback.tone === "success" ? "var(--ps-emerald)" : "var(--ps-rose)",
              }}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Student Pathways List */}
            <div className="ps-card rounded-2xl p-5 lg:col-span-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--ps-text)" }}>
                  {tab === "overdue" ? (
                    <AlertTriangle className="h-4 w-4" style={{ color: "var(--ps-rose)" }} />
                  ) : (
                    <Route className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
                  )}
                  <span>
                    {tab === "overdue"
                      ? `Overdue Milestones (${pathways.length})`
                      : `Student Pathways (${pathways.length})`}
                  </span>
                </h2>
              </div>

              {loadingPathways ? (
                <p className="py-6 text-center" style={{ color: "var(--ps-text-muted)" }}>
                  Loading pathways...
                </p>
              ) : pathways.length === 0 ? (
                <p className="py-6 text-center" style={{ color: "var(--ps-text-muted)" }}>
                  {tab === "overdue"
                    ? "No overdue milestone deadlines right now."
                    : "No matching student pathways found."}
                </p>
              ) : (
                <div className="max-h-135 space-y-2.5 overflow-y-auto pr-1">
                  {pathways.map((item) => {
                    const isSelected = selectedStudentId === item.studentId;
                    return (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => handleSelectStudentPathway(item)}
                        className="w-full rounded-xl border p-3.5 text-left transition-all"
                        style={{
                          borderColor: isSelected ? "var(--ps-accent)" : "var(--ps-border)",
                          background: isSelected
                            ? "var(--ps-accent-soft)"
                            : "var(--ps-surface-muted)",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-mono text-[11px] font-bold"
                            style={{ color: "var(--ps-blue)" }}
                          >
                            {item.studentId}
                          </span>
                          <span
                            className="font-mono text-[11px] font-bold"
                            style={{ color: "var(--ps-emerald)" }}
                          >
                            {item.progressPercent}% ({item.completedStages}/{item.totalStages})
                          </span>
                        </div>
                        <p className="mt-1 font-semibold" style={{ color: "var(--ps-text)" }}>
                          {item.fullName} — {item.countryCode} ({item.authorityCode})
                        </p>
                        <p className="mt-0.5 truncate" style={{ color: "var(--ps-text-muted)" }}>
                          Next: {item.currentStageName}
                        </p>
                        {item.overdueStagesCount > 0 && (
                          <p
                            className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold"
                            style={{ color: "var(--ps-rose)" }}
                          >
                            <Clock className="h-3 w-3" />
                            <span>{item.overdueStagesCount} overdue stage(s)</span>
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Stage Approval & Milestone Editor */}
            <div className="ps-card rounded-2xl p-6 lg:col-span-7 text-xs space-y-5">
              {!activeStudentPathway ? (
                <p className="py-10 text-center" style={{ color: "var(--ps-text-muted)" }}>
                  Select a student pathway from the list to approve milestones, set deadlines, or add custom steps.
                </p>
              ) : (
                <>
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
                    style={{ borderColor: "var(--ps-border)" }}
                  >
                    <div>
                      <p className="font-mono font-semibold" style={{ color: "var(--ps-blue)" }}>
                        {activeStudentPathway.studentId} · {activeStudentPathway.countryCode} (
                        {activeStudentPathway.authorityCode})
                      </p>
                      <h3 className="text-base font-semibold" style={{ color: "var(--ps-text)" }}>
                        {activeStudentPathway.fullName} — {activeStudentPathway.name}
                      </h3>
                    </div>
                    <Link
                      href={`/admin/crm/?search=${encodeURIComponent(activeStudentPathway.studentId)}`}
                      className="ps-btn-secondary rounded-xl px-3 py-1.5 font-semibold"
                    >
                      Open 360° CRM
                    </Link>
                  </div>

                  {/* Stage Selector Pills */}
                  <div className="space-y-1.5">
                    <label className="font-semibold" style={{ color: "var(--ps-text)" }}>
                      Select Milestone Stage to Update / Approve:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {activeStudentPathway.stages.map((st) => {
                        const isStageSelected = selectedStageKey === st.stageKey;
                        return (
                          <button
                            key={st.stageKey}
                            type="button"
                            onClick={() => syncStageForm(st)}
                            className="rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold"
                            style={{
                              borderColor: isStageSelected
                                ? "var(--ps-primary)"
                                : "var(--ps-border)",
                              background: isStageSelected
                                ? "var(--ps-primary)"
                                : "var(--ps-surface-muted)",
                              color: isStageSelected ? "#FFFFFF" : "var(--ps-text)",
                            }}
                          >
                            {st.order}. {st.name} ({st.stageStatus})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <form onSubmit={handleSaveStageUpdate} className="ps-card-muted rounded-2xl p-4 space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Milestone Stage Status
                        </label>
                        <select
                          aria-label="Milestone Stage Status"
                          value={stageForm.stageStatus}
                          onChange={(e) =>
                            setStageForm((f) => ({ ...f, stageStatus: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          {STAGE_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Payment Status
                        </label>
                        <select
                          value={stageForm.paymentStatus}
                          onChange={(e) =>
                            setStageForm((f) => ({ ...f, paymentStatus: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          <option value="not_required">Not Required</option>
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Service Delivery Status
                        </label>
                        <select
                          value={stageForm.serviceStatus}
                          onChange={(e) =>
                            setStageForm((f) => ({ ...f, serviceStatus: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          <option value="not_started">Not Started</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          External Regulatory Outcome
                        </label>
                        <select
                          value={stageForm.regulatoryOutcomeStatus}
                          onChange={(e) =>
                            setStageForm((f) => ({ ...f, regulatoryOutcomeStatus: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          <option value="not_applicable">Not Applicable</option>
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                          <option value="appeal">Appeal</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Target Deadline (Optional)
                        </label>
                        <input
                          type="date"
                          value={stageForm.deadlineAt}
                          onChange={(e) =>
                            setStageForm((f) => ({ ...f, deadlineAt: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Audit Reason (Required)
                        </label>
                        <input
                          type="text"
                          required
                          minLength={3}
                          placeholder="e.g. Verified documents and approved milestone"
                          value={stageForm.reason}
                          onChange={(e) =>
                            setStageForm((f) => ({ ...f, reason: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Student-Visible Note
                        </label>
                        <input
                          type="text"
                          value={stageForm.studentVisibleNotes}
                          onChange={(e) =>
                            setStageForm((f) => ({ ...f, studentVisibleNotes: e.target.value }))
                          }
                          placeholder="Guidance note displayed to student on Flight to Your Future..."
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={savingStage}
                        className="ps-btn-accent rounded-xl px-4 py-2 font-semibold disabled:opacity-60"
                      >
                        {savingStage ? "Saving..." : "Save & Approve Milestone"}
                      </button>
                    </div>
                  </form>

                  {/* Quick Custom Stage Addition */}
                  <form
                    onSubmit={handleAddCustomStage}
                    className="flex flex-wrap items-center gap-2 border-t pt-4"
                    style={{ borderColor: "var(--ps-border)" }}
                  >
                    <input
                      type="text"
                      value={newStageName}
                      onChange={(e) => setNewStageName(e.target.value)}
                      placeholder="Custom milestone title..."
                      className="ps-input flex-1 min-w-40 rounded-xl px-3 py-1.5"
                    />
                    <input
                      type="text"
                      value={newStageReason}
                      onChange={(e) => setNewStageReason(e.target.value)}
                      placeholder="Reason to add custom step..."
                      className="ps-input flex-1 min-w-40 rounded-xl px-3 py-1.5"
                    />
                    <button
                      type="submit"
                      disabled={savingStage}
                      className="ps-btn-secondary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-semibold"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Custom Step</span>
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminPathwaysPage() {
  return (
    <AdminPortalShell
      title="Paths & Steps Operations"
      subtitle="Country Authorities, Pathway Builder, Milestone Approvals & Overdue Tracking"
    >
      <Suspense
        fallback={
          <div className="text-xs" style={{ color: "var(--ps-text-muted)" }}>
            Loading pathways...
          </div>
        }
      >
        <AdminPathwaysContent />
      </Suspense>
    </AdminPortalShell>
  );
}
