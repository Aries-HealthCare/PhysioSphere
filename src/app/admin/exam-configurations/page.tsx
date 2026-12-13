"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCcw,
  ShieldCheck,
  Sliders,
  X,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { EmptyState, ErrorState, PortalCard, TableSkeleton } from "@/components/admin/ui/PortalPrimitives";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface ExamProfileRow {
  _id?: string;
  examCategory: string;
  displayName: string;
  testingProvider: string;
  officialReferenceUrl: string;
  dateReviewed: string;
  layoutProfile: string;
  defaultQuestionCount: number;
  defaultDurationMinutes: number;
  defaultSectionsCount: number;
  defaultPaperCount: number;
  navigationRules: string;
  breakPolicy: string;
  permittedTools: string[];
  scopeNote: string;
}

interface AdminAttemptRow {
  _id: string;
  attemptCode: string;
  studentId: string;
  examCode: string;
  examCategory: string;
  layoutProfile: string;
  mode: string;
  status: string;
  currentSectionIndex: number;
  answeredCount: number;
  startedAt: string;
  deadlineAt: string;
  submittedAt: string | null;
}

interface AttemptsSummary {
  total: number;
  inProgress: number;
  submitted: number;
  expired: number;
}

const PROFILE_COUNTRY_BADGE: Record<string, string> = {
  NPTE: "USA · FSBPT",
  CPTE_WRITTEN: "Canada · CAPR",
  APC_WRITTEN: "Australia · APC",
  DHA: "Dubai · DHA",
  DOH: "Abu Dhabi · DOH",
  MOHAP: "UAE · MOHAP",
};

export default function AdminExamConfigurationsPage() {
  const [profiles, setProfiles] = useState<ExamProfileRow[]>([]);
  const [attempts, setAttempts] = useState<AdminAttemptRow[]>([]);
  const [attemptsSummary, setAttemptsSummary] = useState<AttemptsSummary>({
    total: 0,
    inProgress: 0,
    submitted: 0,
    expired: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [reconciling, setReconciling] = useState(false);

  // Edit profile modal state
  const [editingProfile, setEditingProfile] = useState<ExamProfileRow | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    defaultQuestionCount: 200,
    defaultDurationMinutes: 240,
    defaultSectionsCount: 4,
    defaultPaperCount: 1,
    navigationRules: "",
    breakPolicy: "",
    permittedToolsCsv: "",
    scopeNote: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profRes, attRes] = await Promise.all([
        apiClient.get<{ profiles: ExamProfileRow[] }>("/examinations/profiles"),
        apiClient
          .get<{ summary: AttemptsSummary; attempts: AdminAttemptRow[] }>("/exam-attempts/admin/list")
          .catch(() => ({
            summary: { total: 0, inProgress: 0, submitted: 0, expired: 0 },
            attempts: [],
          })),
      ]);
      setProfiles(profRes.profiles || []);
      setAttemptsSummary(attRes.summary || { total: 0, inProgress: 0, submitted: 0, expired: 0 });
      setAttempts(attRes.attempts || []);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to load examination profiles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openEditModal = (p: ExamProfileRow) => {
    setEditingProfile(p);
    setEditForm({
      defaultQuestionCount: p.defaultQuestionCount,
      defaultDurationMinutes: p.defaultDurationMinutes,
      defaultSectionsCount: p.defaultSectionsCount || 1,
      defaultPaperCount: p.defaultPaperCount || 1,
      navigationRules: p.navigationRules || "",
      breakPolicy: p.breakPolicy || "",
      permittedToolsCsv: (p.permittedTools || []).join(", "),
      scopeNote: p.scopeNote || "",
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile) return;
    setEditSaving(true);
    setFeedback(null);
    setError(null);
    try {
      await apiClient.patch(`/examinations/profiles/${editingProfile.examCategory}`, {
        defaultQuestionCount: Number(editForm.defaultQuestionCount),
        defaultDurationMinutes: Number(editForm.defaultDurationMinutes),
        defaultSectionsCount: Number(editForm.defaultSectionsCount),
        defaultPaperCount: Number(editForm.defaultPaperCount),
        navigationRules: editForm.navigationRules.trim(),
        breakPolicy: editForm.breakPolicy.trim(),
        permittedTools: editForm.permittedToolsCsv
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        scopeNote: editForm.scopeNote.trim(),
      });
      setFeedback(`Updated configuration rules for ${editingProfile.displayName} (${editingProfile.examCategory}).`);
      setEditingProfile(null);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update examination profile.");
    } finally {
      setEditSaving(false);
    }
  };

  const handleReconcileExpired = async () => {
    setReconciling(true);
    setFeedback(null);
    try {
      const res = await apiClient.post<{ finalizedCount: number }>(
        "/exam-attempts/admin/reconcile-expired",
        {}
      );
      setFeedback(`Reconciled ${res.finalizedCount} expired examination attempt(s) automatically.`);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to reconcile expired attempts.");
    } finally {
      setReconciling(false);
    }
  };

  return (
    <AdminPortalShell
      title="Exam Configurations & Engine Monitor"
      subtitle="Independent Examination Profiles, Timing Rules, Navigation Policies & Attempt Telemetry"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--ps-text-primary)]">
              Independent Examination Configuration Profiles ({profiles.length})
            </h1>
            <p className="text-xs text-[var(--ps-text-secondary)]">
              Each licensing examination maintains independent section counts, break policies, tools, and dedicated simulation layouts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/admin/exams/?tab=builder" className="ps-btn-primary px-4 py-2 text-xs font-semibold">
              Open Examination Builder →
            </Link>
            <button
              type="button"
              onClick={() => void loadData()}
              className="ps-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Non-fabrication regulatory disclosure banner */}
        <div className="ps-card rounded-2xl border border-amber-500/35 bg-amber-500/5 p-4 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-[var(--ps-text-primary)]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Regulatory Accuracy Guarantee:</strong> United Kingdom (HCPC) and Ireland (CORU) assess physiotherapists via dossier &amp; Standards of Proficiency scrutiny — no written CBT exams exist or are fabricated here.
            </span>
          </div>
          <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-600 uppercase">
            Verified Profiles Only
          </span>
        </div>

        {feedback && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-600">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {error && <ErrorState message={error} onRetry={() => void loadData()} />}

        {loading ? (
          <PortalCard>
            <TableSkeleton rows={5} />
          </PortalCard>
        ) : profiles.length === 0 ? (
          <EmptyState
            title="No examination profiles found"
            description="Seed or configure examination profiles in the backend to manage NPTE, CPTE, APC, DHA, DOH, and MOHAP rules."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {profiles.map((p) => (
              <PortalCard key={p.examCategory} className="flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                        style={{ backgroundColor: "var(--ps-blue-soft)", color: "var(--ps-blue)" }}
                      >
                        <Sliders className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-[var(--ps-text-primary)]">
                          {p.displayName}
                        </h2>
                        <p className="text-[11px] text-[var(--ps-text-secondary)]">
                          {PROFILE_COUNTRY_BADGE[p.examCategory] || p.testingProvider} ·{" "}
                          <code className="font-mono text-[var(--ps-accent)]">{p.layoutProfile}</code>
                        </p>
                      </div>
                    </div>
                    <StatusBadge status="active" customLabel={p.examCategory} />
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface-muted)] p-3 text-xs">
                    <div>
                      <span className="block text-[10px] text-[var(--ps-text-secondary)]">
                        Questions
                      </span>
                      <strong className="tabular-nums text-[var(--ps-text-primary)]">
                        {p.defaultQuestionCount}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[var(--ps-text-secondary)]">
                        Duration
                      </span>
                      <strong className="tabular-nums text-[var(--ps-text-primary)]">
                        {p.defaultDurationMinutes} min
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[var(--ps-text-secondary)]">
                        Sections / Papers
                      </span>
                      <strong className="tabular-nums text-[var(--ps-text-primary)]">
                        {p.defaultSectionsCount || 1}S · {p.defaultPaperCount || 1}P
                      </strong>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-[11px] text-[var(--ps-text-secondary)]">
                    <p>
                      <strong className="text-[var(--ps-text-primary)]">Navigation:</strong>{" "}
                      {p.navigationRules}
                    </p>
                    <p>
                      <strong className="text-[var(--ps-text-primary)]">Break Policy:</strong>{" "}
                      {p.breakPolicy}
                    </p>
                    {p.scopeNote && (
                      <p className="text-[11px] text-[var(--ps-accent)]">{p.scopeNote}</p>
                    )}
                  </div>

                  {p.permittedTools && p.permittedTools.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 text-[10px]">
                      {p.permittedTools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-full border border-[var(--ps-border)] bg-[var(--ps-surface-muted)] px-2.5 py-0.5 font-medium text-[var(--ps-text-primary)]"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-[var(--ps-border)] pt-3 text-[11px]">
                  <a
                    href={p.officialReferenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--ps-blue)] hover:underline"
                  >
                    <span>Official Spec ({p.dateReviewed})</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="ps-btn-secondary px-3 py-1 text-[11px] font-semibold"
                  >
                    Configure Rules
                  </button>
                </div>
              </PortalCard>
            ))}
          </div>
        )}

        {/* Active & Recent Examination Attempts Monitor */}
        <PortalCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-[var(--ps-text-primary)]">
                <Activity className="h-4 w-4 text-[var(--ps-blue)]" />
                <span>Examination Attempts &amp; Server-Timer Monitor ({attemptsSummary.total})</span>
              </h2>
              <p className="text-xs text-[var(--ps-text-secondary)]">
                Authoritative server deadlines prevent client clock tampering and preserve progress on reconnect.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="ps-card-muted rounded-lg px-2.5 py-1 font-semibold text-amber-600">
                In Progress: {attemptsSummary.inProgress}
              </span>
              <span className="ps-card-muted rounded-lg px-2.5 py-1 font-semibold text-emerald-600">
                Submitted: {attemptsSummary.submitted}
              </span>
              <span className="ps-card-muted rounded-lg px-2.5 py-1 font-semibold text-[var(--ps-text-secondary)]">
                Expired/Auto: {attemptsSummary.expired}
              </span>
              <button
                type="button"
                disabled={reconciling}
                onClick={() => void handleReconcileExpired()}
                className="ps-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>{reconciling ? "Reconciling..." : "Reconcile Expired"}</span>
              </button>
            </div>
          </div>

          {attempts.length === 0 ? (
            <p className="text-xs text-[var(--ps-text-secondary)]">
              No student examination attempts recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--ps-border)]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--ps-surface-muted)] text-[10px] font-bold uppercase text-[var(--ps-text-secondary)] border-b border-[var(--ps-border)]">
                  <tr>
                    <th className="px-3 py-2.5">Attempt Code</th>
                    <th className="px-3 py-2.5">Student ID</th>
                    <th className="px-3 py-2.5">Exam / Blueprint</th>
                    <th className="px-3 py-2.5">Layout Profile</th>
                    <th className="px-3 py-2.5">Answered</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5">Started / Deadline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ps-border)]">
                  {attempts.map((a) => (
                    <tr key={a._id}>
                      <td className="px-3 py-2.5 font-mono font-semibold text-[var(--ps-accent)]">
                        {a.attemptCode}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[var(--ps-text-primary)]">
                        {a.studentId}
                      </td>
                      <td className="px-3 py-2.5">
                        <strong className="text-[var(--ps-text-primary)]">{a.examCode}</strong>
                        <span className="ml-1.5 text-[11px] text-[var(--ps-text-secondary)]">
                          ({a.examCategory})
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--ps-text-secondary)]">
                        {a.layoutProfile}
                      </td>
                      <td className="px-3 py-2.5 text-[var(--ps-text-primary)]">
                        {a.answeredCount} items
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge
                          status={a.status === "submitted" ? "completed" : "pending"}
                          customLabel={a.status}
                        />
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-[var(--ps-text-secondary)]">
                        {new Date(a.startedAt).toLocaleDateString()} · Due{" "}
                        {new Date(a.deadlineAt).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </PortalCard>
      </div>

      {/* Configure Rules Modal */}
      {editingProfile && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="ps-card w-full max-w-xl rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--ps-border)] pb-3">
              <div>
                <h2 className="font-serif text-lg font-bold text-[var(--ps-text-primary)]">
                  Configure Rules — {editingProfile.displayName}
                </h2>
                <p className="text-xs text-[var(--ps-text-secondary)]">
                  {editingProfile.examCategory} · Layout: {editingProfile.layoutProfile}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingProfile(null)}
                className="ps-btn-secondary p-1.5"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Questions</span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={editForm.defaultQuestionCount}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, defaultQuestionCount: Number(e.target.value) || 1 }))
                    }
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Duration (min)</span>
                  <input
                    type="number"
                    min={5}
                    max={600}
                    value={editForm.defaultDurationMinutes}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, defaultDurationMinutes: Number(e.target.value) || 5 }))
                    }
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Sections</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={editForm.defaultSectionsCount}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, defaultSectionsCount: Number(e.target.value) || 1 }))
                    }
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Papers</span>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={editForm.defaultPaperCount}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, defaultPaperCount: Number(e.target.value) || 1 }))
                    }
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-semibold text-[var(--ps-text-secondary)]">Navigation Rules</span>
                <input
                  required
                  value={editForm.navigationRules}
                  onChange={(e) => setEditForm((f) => ({ ...f, navigationRules: e.target.value }))}
                  className="ps-input w-full px-3 py-2"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-[var(--ps-text-secondary)]">Break Policy</span>
                <input
                  required
                  value={editForm.breakPolicy}
                  onChange={(e) => setEditForm((f) => ({ ...f, breakPolicy: e.target.value }))}
                  className="ps-input w-full px-3 py-2"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-[var(--ps-text-secondary)]">
                  Permitted Exam Tools (comma-separated)
                </span>
                <input
                  value={editForm.permittedToolsCsv}
                  onChange={(e) => setEditForm((f) => ({ ...f, permittedToolsCsv: e.target.value }))}
                  className="ps-input w-full px-3 py-2"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-[var(--ps-text-secondary)]">Scope / Readiness Note</span>
                <textarea
                  rows={2}
                  value={editForm.scopeNote}
                  onChange={(e) => setEditForm((f) => ({ ...f, scopeNote: e.target.value }))}
                  className="ps-input w-full px-3 py-2"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProfile(null)}
                  className="ps-btn-secondary px-4 py-2 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="ps-btn-primary px-5 py-2 font-semibold"
                >
                  {editSaving ? "Saving..." : "Save Configuration"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminPortalShell>
  );
}
