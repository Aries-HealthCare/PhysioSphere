"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Award, BarChart3, Download, Info, RefreshCw, ShieldCheck } from "lucide-react";
import { apiClient } from "@/lib/apiClient";

const EXAM_CATEGORIES = ["NPTE", "CPTE_WRITTEN", "APC_WRITTEN", "DHA", "DOH", "MOHAP"] as const;

export interface BreakdownItem {
  label: string;
  total: number;
  correct: number;
  accuracyPercent: number;
}

export interface AnalyticsData {
  summary: {
    totalCompletedResults: number;
    authenticCompletedCount: number;
    trainingCompletedCount: number;
    averageAuthenticPercent: number;
    averageTrainingPercent: number;
    overallAverageQuestionTimeSec: number;
  };
  scoreTrend: {
    attemptId: string;
    examCode: string;
    examTitle: string;
    examCategory: string;
    mode: string;
    percentage: number;
    rawScore: number;
    scoredQuestions: number;
    scoredAt: string;
  }[];
  subjectAccuracy: BreakdownItem[];
  clinicalSystemAccuracy: BreakdownItem[];
  difficultyPerformance: BreakdownItem[];
  weakTopics: { topic: string; occurrences: number }[];
}

export interface ReadinessAssessment {
  examCategory: string;
  classification: string;
  compositeIndex: number;
  disclaimer: string;
  factors: {
    completedAttempts: number;
    recentAveragePercent: number;
    blueprintCoveragePercent: number;
    topicAccuracyScore: number;
    timeManagementScore: number;
    completionRatePercent: number;
    improvementDeltaPercent: number;
    consistencyScore: number;
    weakTopics: string[];
    strongTopics: string[];
  };
  factorExplanations: string[];
  mentorAssessment: {
    mentorName: string;
    assessmentLabel: string;
    comments: string;
    assessedAt: string;
  } | null;
}

const CLASSIFICATION_LABELS: Record<string, string> = {
  insufficient_data: "Insufficient Data",
  foundation_required: "Foundation Required",
  needs_improvement: "Needs Improvement",
  progressing: "Progressing",
  approaching_readiness: "Approaching Readiness",
  meets_internal_readiness_benchmark: "Meets Internal Readiness Benchmark",
};

export function PerformanceReadinessView({
  initialAnalytics,
  initialReadiness,
}: {
  initialAnalytics?: AnalyticsData | null;
  initialReadiness?: ReadinessAssessment | null;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("NPTE");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(initialAnalytics ?? null);
  const [readiness, setReadiness] = useState<ReadinessAssessment | null>(initialReadiness ?? null);
  const [loading, setLoading] = useState(!initialAnalytics);

  const loadData = useCallback(async (category: string) => {
    setLoading(true);
    try {
      const [anaRes, readRes] = await Promise.all([
        apiClient.get<AnalyticsData>(`/analytics/me?examCategory=${encodeURIComponent(category)}`),
        apiClient.get<{ assessment: ReadinessAssessment }>(
          `/readiness/me?examCategory=${encodeURIComponent(category)}`
        ),
      ]);
      setAnalytics(anaRes);
      setReadiness(readRes.assessment);
    } catch {
      // Leave null when unauthenticated
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialAnalytics) {
      void loadData(selectedCategory);
    }
  }, [initialAnalytics, loadData, selectedCategory]);

  const handleDownloadReport = async () => {
    try {
      const report = await apiClient.get<Record<string, unknown>>("/reports/student-performance/me");
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `physiosphere-performance-${selectedCategory.toLowerCase()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore silent failure
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-sapphire-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#D4AF37] uppercase">
            Performance &amp; Explainable Readiness
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
            Examination Analytics &amp; Internal Readiness Indicator
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            id="performance-exam-category"
            name="examCategory"
            aria-label="Filter by Examination Category"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              void loadData(e.target.value);
            }}
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
          >
            {EXAM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat.replace("_", " ")}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void loadData(selectedCategory)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Re-evaluate</span>
          </button>
          <button
            type="button"
            onClick={() => void handleDownloadReport()}
            className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Report</span>
          </button>
        </div>
      </div>

      {readiness && (
        <div className="glass-obsidian rounded-3xl border border-[#D4AF37]/30 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/15 px-3 py-1 text-xs font-semibold text-[#FFE5A0]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{CLASSIFICATION_LABELS[readiness.classification] ?? readiness.classification}</span>
              </span>
              <h2 className="mt-2 text-lg font-semibold text-white">
                {readiness.examCategory.replace("_", " ")} Internal Readiness Index:{" "}
                <span className="text-[#38BDF8]">{readiness.compositeIndex}/100</span>
              </h2>
            </div>
            <div className="text-right text-xs text-slate-400">
              Completed Attempts Evaluated: <strong className="text-white">{readiness.factors.completedAttempts}</strong>
            </div>
          </div>

          <div
            role="note"
            className="mt-4 flex items-start gap-2 rounded-xl border border-sky-400/30 bg-sky-950/30 p-3 text-xs text-sky-100"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
            <span>{readiness.disclaimer}</span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              ["Recent Avg", `${readiness.factors.recentAveragePercent}%`],
              ["Blueprint Cov.", `${readiness.factors.blueprintCoveragePercent}%`],
              ["Topic Accuracy", `${readiness.factors.topicAccuracyScore}%`],
              ["Time Pacing", `${readiness.factors.timeManagementScore}%`],
              ["Completion Rate", `${readiness.factors.completionRatePercent}%`],
              ["Consistency", `${readiness.factors.consistencyScore}%`],
            ].map(([label, val]) => (
              <div key={label} className="rounded-xl border border-white/10 bg-[#071426] p-3">
                <p className="text-[11px] text-slate-400">{label}</p>
                <p className="mt-1 text-sm font-semibold text-white">{val}</p>
              </div>
            ))}
          </div>

          <ul className="mt-4 space-y-1.5 text-xs text-slate-300">
            {readiness.factorExplanations.map((exp, idx) => (
              <li key={idx}>• {exp}</li>
            ))}
          </ul>

          {readiness.mentorAssessment && (
            <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-xs">
              <p className="font-semibold text-emerald-300">
                Clinical Mentor Assessment — {readiness.mentorAssessment.mentorName}:{" "}
                {readiness.mentorAssessment.assessmentLabel}
              </p>
              <p className="mt-1 text-slate-200">{readiness.mentorAssessment.comments}</p>
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="glass-obsidian rounded-3xl p-6 text-sm text-slate-400">
          Loading recorded examination analytics...
        </div>
      ) : (
        analytics && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="glass-obsidian rounded-3xl p-6">
              <div className="flex items-center gap-2 text-[#D4AF37]">
                <BarChart3 className="h-5 w-5" />
                <h2 className="text-base font-semibold text-white">
                  Authentic vs Training Summary
                </h2>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-white/10 bg-[#071426] p-3">
                  <p className="text-slate-400">Authentic Completed</p>
                  <p className="mt-1 text-lg font-semibold text-white">
                    {analytics.summary.authenticCompletedCount}
                  </p>
                  <p className="text-[11px] text-[#38BDF8]">
                    Avg Score: {analytics.summary.averageAuthenticPercent}%
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#071426] p-3">
                  <p className="text-slate-400">Training Completed</p>
                  <p className="mt-1 text-lg font-semibold text-white">
                    {analytics.summary.trainingCompletedCount}
                  </p>
                  <p className="text-[11px] text-[#FFE5A0]">
                    Avg Pace: {analytics.summary.overallAverageQuestionTimeSec}s / Q
                  </p>
                </div>
              </div>

              <h3 className="mt-5 text-xs font-semibold text-slate-300 uppercase">
                Score Trend (Completed Attempts)
              </h3>
              {analytics.scoreTrend.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">
                  No completed attempts recorded for this category yet.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {analytics.scoreTrend.map((item) => (
                    <div key={item.attemptId} className="space-y-1 text-xs">
                      <div className="flex justify-between text-slate-300">
                        <span>
                          {item.examCode} ({item.mode})
                        </span>
                        <span className="font-semibold text-white">{item.percentage}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#D4AF37]"
                          style={{ width: `${Math.min(100, Math.max(2, item.percentage))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-obsidian rounded-3xl p-6">
              <div className="flex items-center gap-2 text-[#38BDF8]">
                <Award className="h-5 w-5" />
                <h2 className="text-base font-semibold text-white">
                  Subject Accuracy &amp; Focus Areas
                </h2>
              </div>
              {analytics.subjectAccuracy.length === 0 ? (
                <p className="mt-3 text-xs text-slate-400">
                  Complete a mock exam or diagnostic test to populate subject breakdowns.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5 text-xs">
                  {analytics.subjectAccuracy.map((s) => (
                    <div key={s.label} className="space-y-1">
                      <div className="flex justify-between text-slate-300">
                        <span>{s.label}</span>
                        <span>
                          {s.correct}/{s.total} ({s.accuracyPercent}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#38BDF8]"
                          style={{ width: `${Math.max(3, s.accuracyPercent)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {analytics.weakTopics.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-semibold text-[#FFE5A0]">Priority Revision Topics</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {analytics.weakTopics.map((wt) => (
                      <span
                        key={wt.topic}
                        className="rounded-full border border-amber-400/30 bg-amber-950/30 px-2.5 py-1 text-[11px] text-amber-200"
                      >
                        {wt.topic}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      )}
    </div>
  );
}
