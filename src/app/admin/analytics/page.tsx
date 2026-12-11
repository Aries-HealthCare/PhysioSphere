"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Activity, AlertTriangle, BarChart3, CheckCircle2, RefreshCcw, TrendingUp } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient } from "@/lib/apiClient";

const EXAM_CATEGORIES = ["ALL", "NPTE", "CPTE_WRITTEN", "APC_WRITTEN", "DHA", "DOH", "MOHAP"] as const;

interface ExamAnalyticsData {
  publishedExamsCount: number;
  attemptsSummary: {
    started: number;
    submitted: number;
    timedOut: number;
    inProgress: number;
    completionRatePercent: number;
    abandonmentRatePercent: number;
  };
  scoreStats: {
    evaluatedResults: number;
    meanScorePercent: number;
    medianScorePercent: number;
    distribution: {
      under50: number;
      band50to59: number;
      band60to69: number;
      band70to79: number;
      band80plus: number;
    };
  };
  subjectDifficulty: { label: string; total: number; correct: number; accuracyPercent: number }[];
  questionPerformance: {
    questionCode: string;
    subject: string;
    topic: string;
    attempts: number;
    successRatePercent: number;
    unansweredRatePercent: number;
    averageTimeSec: number;
    requiresReview: boolean;
  }[];
}

interface InterventionRow {
  _id: string;
  studentUserId: string;
  studentId: string;
  studentName: string;
  reason: string;
  category: string;
  classification: string;
  priority: "low" | "medium" | "high" | "urgent";
  recommendedAction: string;
  status: "open" | "in_progress" | "resolved" | "dismissed";
  followUps: { _id?: string; authorName: string; note: string; createdAt: string }[];
  createdAt: string;
}

function AnalyticsContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "bi");
  const [category, setCategory] = useState<string>("ALL");
  const [report, setReport] = useState<ExamAnalyticsData | null>(null);
  const [interventions, setInterventions] = useState<InterventionRow[]>([]);
  const [intStatusFilter, setIntStatusFilter] = useState<string>("all");
  const [scanResultMsg, setScanResultMsg] = useState<string | null>(null);
  const [followUpInputs, setFollowUpInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadAnalytics = useCallback(async (cat: string) => {
    const qs = cat !== "ALL" ? `?examCategory=${encodeURIComponent(cat)}` : "";
    try {
      const res = await apiClient.get<ExamAnalyticsData>(`/analytics/examinations${qs}`);
      setReport(res);
    } catch {
      setReport(null);
    }
  }, []);

  const loadInterventions = useCallback(async () => {
    const qs = intStatusFilter !== "all" ? `?status=${encodeURIComponent(intStatusFilter)}` : "";
    try {
      const res = await apiClient.get<{ interventions: InterventionRow[] }>(
        `/admin/interventions${qs}`
      );
      setInterventions(res.interventions);
    } catch {
      setInterventions([]);
    }
  }, [intStatusFilter]);

  useEffect(() => {
    void loadAnalytics(category);
  }, [category, loadAnalytics]);

  useEffect(() => {
    void loadInterventions();
  }, [loadInterventions]);

  const handleScanInterventions = async () => {
    setScanResultMsg(null);
    const res = await apiClient.post<{ scannedCandidates: number; createdCount: number }>(
      "/admin/interventions/scan",
      {}
    );
    setScanResultMsg(
      `Scanned ${res.scannedCandidates} signal(s) · created ${res.createdCount} new intervention task(s).`
    );
    await loadInterventions();
  };

  const handleUpdateIntervention = async (
    id: string,
    updates: { status?: string; followUpNote?: string }
  ) => {
    await apiClient.patch(`/admin/interventions/${id}`, updates);
    if (updates.followUpNote) {
      setFollowUpInputs((prev) => ({ ...prev, [id]: "" }));
    }
    await loadInterventions();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            ["bi", "Business Intelligence"],
            ["readiness", "Readiness & Outcomes"],
            ["attempts", "Attempt Funnel"],
            ["results", "Item Difficulty & Regrade Queue"],
            ["interventions", `Intervention Centre (${interventions.length})`],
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

        <select
          aria-label="Filter analytics by examination"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
        >
          {EXAM_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>

      {tab === "interventions" && (
        <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <AlertTriangle className="h-5 w-5 text-[#D4AF37]" />
                <span>Student Intervention Centre ({interventions.length})</span>
              </h2>
              <p className="mt-0.5 text-slate-400">
                Supportive outreach queue for low scores, timed-out attempts, document corrections, and missed study goals.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleScanInterventions()}
              className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              <span>Run Automated Scan</span>
            </button>
          </div>

          {scanResultMsg && (
            <p className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-emerald-300">
              {scanResultMsg}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5">
            {["all", "open", "in_progress", "resolved", "dismissed"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setIntStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 font-semibold capitalize ${
                  intStatusFilter === st
                    ? "bg-[#071426] text-[#FFE5A0]"
                    : "border border-white/15 text-slate-400 hover:bg-slate-500/10"
                }`}
              >
                {st.replace(/_/g, " ")}
              </button>
            ))}
          </div>

          {interventions.length === 0 ? (
            <p className="text-slate-400">No intervention tasks match the current filter.</p>
          ) : (
            <div className="space-y-3">
              {interventions.map((task) => (
                <div
                  key={task._id}
                  className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="font-mono font-semibold text-[#38BDF8]">
                          {task.studentId}
                        </code>
                        <strong className="text-sm text-white">{task.studentName}</strong>
                        <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#FFE5A0]">
                          {task.classification}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-200">{task.reason}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Recommended Action: {task.recommendedAction}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={task.priority} />
                      <StatusBadge status={task.status} />
                    </div>
                  </div>

                  {task.followUps && task.followUps.length > 0 && (
                    <div className="space-y-1 border-t border-white/10 pt-2">
                      {task.followUps.slice(-3).map((fu, i) => (
                        <p key={fu._id ?? i} className="text-[11px] text-slate-300">
                          <strong>{fu.authorName}:</strong> {fu.note}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={followUpInputs[task._id] || ""}
                      onChange={(e) =>
                        setFollowUpInputs((prev) => ({ ...prev, [task._id]: e.target.value }))
                      }
                      placeholder="Add mentor follow-up note..."
                      className="flex-1 min-w-[200px] rounded-lg border border-white/15 bg-[#071426] px-3 py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const note = followUpInputs[task._id]?.trim();
                        if (note) void handleUpdateIntervention(task._id, { followUpNote: note });
                      }}
                      className="rounded-lg border border-white/15 px-3 py-1.5 font-semibold"
                    >
                      Save Note
                    </button>
                    {task.status === "open" && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleUpdateIntervention(task._id, { status: "in_progress" })
                        }
                        className="btn-cerulean rounded-lg px-3 py-1.5 font-semibold"
                      >
                        Start Progress
                      </button>
                    )}
                    {task.status !== "resolved" && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleUpdateIntervention(task._id, { status: "resolved" })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Resolve</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab !== "interventions" && report && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-xs">
            {[
              ["Published Exams", String(report.publishedExamsCount)],
              ["Attempts Started", String(report.attemptsSummary.started)],
              ["Completion Rate", `${report.attemptsSummary.completionRatePercent}%`],
              ["Mean / Median Score", `${report.scoreStats.meanScorePercent}% / ${report.scoreStats.medianScorePercent}%`],
            ].map(([label, val]) => (
              <div key={label} className="glass-obsidian rounded-2xl p-4">
                <p className="text-slate-400">{label}</p>
                <p className="mt-1.5 text-xl font-semibold text-white">{val}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 text-xs">
            <div className="glass-obsidian rounded-3xl p-6 space-y-3">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <BarChart3 className="h-5 w-5 text-[#D4AF37]" />
                <span>Score Distribution ({report.scoreStats.evaluatedResults} evaluated)</span>
              </h2>
              {[
                ["< 50%", report.scoreStats.distribution.under50],
                ["50% – 59%", report.scoreStats.distribution.band50to59],
                ["60% – 69%", report.scoreStats.distribution.band60to69],
                ["70% – 79%", report.scoreStats.distribution.band70to79],
                ["80% +", report.scoreStats.distribution.band80plus],
              ].map(([band, count]) => {
                const denom = Math.max(1, report.scoreStats.evaluatedResults);
                const pct = Math.round(((count as number) / denom) * 100);
                return (
                  <div key={String(band)} className="space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>{band}</span>
                      <span>
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-[#38BDF8]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="glass-obsidian rounded-3xl p-6 space-y-3">
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <TrendingUp className="h-5 w-5 text-[#38BDF8]" />
                <span>Subject Accuracy Across Cohorts</span>
              </h2>
              {report.subjectDifficulty.length === 0 ? (
                <p className="text-slate-400">No scored examination submissions recorded yet.</p>
              ) : (
                report.subjectDifficulty.map((s) => (
                  <div key={s.label} className="space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>{s.label}</span>
                      <span>
                        {s.correct}/{s.total} ({s.accuracyPercent}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#D4AF37]"
                        style={{ width: `${Math.max(3, s.accuracyPercent)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="glass-obsidian rounded-3xl p-6 text-xs space-y-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <Activity className="h-5 w-5 text-[#D4AF37]" />
              <span>Question Item Analysis ({report.questionPerformance.length})</span>
            </h2>
            {report.questionPerformance.length === 0 ? (
              <p className="text-slate-400">Item-level statistics appear after student submissions.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                      <th className="py-2 pr-3">Code</th>
                      <th className="py-2 pr-3">Subject / Topic</th>
                      <th className="py-2 pr-3">Attempts</th>
                      <th className="py-2 pr-3">Success %</th>
                      <th className="py-2">Review Flag</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {report.questionPerformance.slice(0, 25).map((q) => (
                      <tr key={q.questionCode}>
                        <td className="py-2 pr-3 font-mono text-[#FFE5A0]">{q.questionCode}</td>
                        <td className="py-2 pr-3 text-slate-300">
                          {q.subject} · {q.topic}
                        </td>
                        <td className="py-2 pr-3 text-white">{q.attempts}</td>
                        <td className="py-2 pr-3 text-[#38BDF8]">{q.successRatePercent}%</td>
                        <td className="py-2">
                          {q.requiresReview ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-amber-200">
                              <AlertTriangle className="h-3 w-3" /> Needs Review
                            </span>
                          ) : (
                            <span className="text-slate-400">OK</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  return (
    <AdminPortalShell
      title="Analytics, Attempts & BI"
      subtitle="Cohort Score Distributions, Item Psychometrics & Readiness Oversight"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading analytics...</div>}>
        <AnalyticsContent />
      </Suspense>
    </AdminPortalShell>
  );
}
