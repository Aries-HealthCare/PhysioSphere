"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Award, CheckCircle2, Clock, Loader2, Sparkles, XCircle } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface BreakdownItem {
  label: string;
  total: number;
  correct: number;
  accuracyPercent: number;
}

interface CoachingRecItem {
  serviceCode: string;
  name: string;
  category: string;
  countryCode: string;
  validityDays: number;
  prices?: { currency: string; amountMinorUnits: number }[];
  rationale: string;
}

interface ExamResultFull {
  attemptId: string;
  examTitle: string;
  examCategory: string;
  totalQuestions: number;
  scoredQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  rawScore: number;
  percentage: number;
  internalBenchmarkPercent: number;
  meetsInternalBenchmark: boolean;
  totalDurationSeconds: number;
  averageQuestionTimeSec: number;
  fastestQuestionTimeSec: number;
  slowestQuestionTimeSec: number;
  subjectBreakdown: BreakdownItem[];
  clinicalSystemBreakdown: BreakdownItem[];
  sectionBreakdown: BreakdownItem[];
  weakTopics: string[];
  coachingRecommendations?: CoachingRecItem[];
  readinessDisclaimer?: string;
  questionReviews: {
    questionCode: string;
    subject: string;
    topic: string;
    questionText: string;
    options: { key: string; text: string }[];
    selectedOptionKey: string | null;
    correctOptionKey: string;
    isCorrect: boolean;
    correctRationale: string;
    timeSpentSec: number;
  }[];
}

function ExamResultsClient() {
  const params = useSearchParams();
  const attemptId = params.get("attemptId") || "";
  const [result, setResult] = useState<ExamResultFull | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    apiClient
      .get<{ result: ExamResultFull }>(`/exam-results/${encodeURIComponent(attemptId)}`)
      .then((res) => setResult(res.result))
      .catch((err) =>
        setError(err instanceof ApiClientError ? err.message : "Could not load results.")
      );
  }, [attemptId]);

  if (error) {
    return (
      <div className="ps-card rounded-2xl border border-rose-500/35 p-8 text-center text-sm text-rose-600">
        {error}
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--ps-blue)]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/student/exams/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ps-blue)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Examination Centre</span>
      </Link>

      <div className="ps-card flex flex-col justify-between gap-6 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ps-accent)] uppercase">
            <Award className="h-4 w-4" />
            <span>{result.examCategory} Performance Report</span>
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-[var(--ps-text-primary)]">
            {result.examTitle}
          </h1>
          <p className="mt-1 text-xs text-[var(--ps-text-secondary)]">
            Internal Benchmark: {result.internalBenchmarkPercent}% ·{" "}
            {result.meetsInternalBenchmark
              ? "Meets Internal Benchmark"
              : "Below Internal Benchmark"}
          </p>
        </div>

        <div className="ps-card-muted rounded-2xl border border-[var(--ps-accent)]/40 px-6 py-4 text-center">
          <p className="text-[11px] font-semibold text-[var(--ps-text-secondary)] uppercase">
            Raw Score
          </p>
          <p className="font-mono text-3xl font-bold text-[var(--ps-blue)]">
            {result.percentage}%
          </p>
          <p className="text-xs font-semibold text-[var(--ps-accent)]">
            {result.correctCount} / {result.scoredQuestions} Correct
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="ps-card rounded-2xl p-4 text-xs">
          <p className="text-[var(--ps-text-secondary)]">Correct / Incorrect / Unanswered</p>
          <p className="mt-1 font-mono text-base font-bold text-[var(--ps-text-primary)]">
            {result.correctCount} / {result.incorrectCount} / {result.unansweredCount}
          </p>
        </div>
        <div className="ps-card rounded-2xl p-4 text-xs">
          <p className="flex items-center gap-1 text-[var(--ps-text-secondary)]">
            <Clock className="h-3.5 w-3.5 text-[var(--ps-blue)]" />
            <span>Total Duration</span>
          </p>
          <p className="mt-1 font-mono text-base font-bold text-[var(--ps-text-primary)]">
            {result.totalDurationSeconds}s
          </p>
        </div>
        <div className="ps-card rounded-2xl p-4 text-xs">
          <p className="text-[var(--ps-text-secondary)]">Average Question Time</p>
          <p className="mt-1 font-mono text-base font-bold text-[var(--ps-text-primary)]">
            {result.averageQuestionTimeSec}s
          </p>
        </div>
        <div className="ps-card rounded-2xl p-4 text-xs">
          <p className="text-[var(--ps-text-secondary)]">Weak Topics</p>
          <p className="mt-1 text-xs font-semibold text-amber-600">
            {result.weakTopics.length > 0 ? result.weakTopics.join(", ") : "None flagged"}
          </p>
        </div>
      </div>

      {/* Subject Breakdown */}
      <div className="ps-card rounded-2xl p-6">
        <h2 className="font-serif text-lg font-bold text-[var(--ps-text-primary)]">
          Accuracy by Subject
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {result.subjectBreakdown.map((sub) => (
            <div key={sub.label} className="ps-card-muted rounded-xl p-3.5 text-xs">
              <div className="flex justify-between font-semibold text-[var(--ps-text-primary)]">
                <span>{sub.label}</span>
                <span className="text-[var(--ps-blue)]">{sub.accuracyPercent}%</span>
              </div>
              <p className="mt-1 text-[var(--ps-text-secondary)]">
                {sub.correct} of {sub.total} correct
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Evidence-Based Readiness & Coaching Recommendations */}
      {result.coachingRecommendations && result.coachingRecommendations.length > 0 && (
        <div className="ps-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-[var(--ps-text-primary)]">
                <Sparkles className="h-4 w-4 text-[var(--ps-accent)]" />
                <span>Targeted Study &amp; Coaching Recommendations</span>
              </h2>
              {result.readinessDisclaimer && (
                <p className="mt-0.5 text-[11px] text-[var(--ps-text-secondary)]">
                  {result.readinessDisclaimer}
                </p>
              )}
            </div>
            <Link href="/student/custom-package/" className="ps-btn-primary px-4 py-2 text-xs font-semibold">
              Build Custom Study Plan →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {result.coachingRecommendations.map((rec) => (
              <div key={rec.serviceCode} className="ps-card-muted rounded-xl p-4 text-xs space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <strong className="text-[var(--ps-text-primary)]">{rec.name}</strong>
                    <p className="text-[11px] text-[var(--ps-text-secondary)]">
                      {rec.category} · {rec.validityDays} days validity
                    </p>
                  </div>
                  {rec.prices && rec.prices.length > 0 && (
                    <span className="shrink-0 font-mono font-bold text-[var(--ps-accent)]">
                      {rec.prices
                        .map((p) =>
                          p.currency === "INR"
                            ? `₹${(p.amountMinorUnits / 100).toLocaleString("en-IN")}`
                            : `$${(p.amountMinorUnits / 100).toFixed(0)}`
                        )
                        .join(" / ")}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[var(--ps-text-secondary)]">{rec.rationale}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Post-submission Rationales */}
      <div className="ps-card space-y-4 rounded-2xl p-6">
        <h2 className="font-serif text-lg font-bold text-[var(--ps-text-primary)]">
          Post-Submission Clinical Review &amp; Rationales
        </h2>
        {result.questionReviews.length === 0 ? (
          <p className="text-xs text-[var(--ps-text-secondary)]">
            Question-by-question review is available once you complete a live CBT mock attempt.
          </p>
        ) : (
          result.questionReviews.map((qr, idx) => (
            <div key={qr.questionCode} className="ps-card-muted rounded-xl p-5 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-bold text-[var(--ps-accent)]">
                  Q{idx + 1} · {qr.questionCode} ({qr.subject}) · {qr.timeSpentSec}s
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    qr.isCorrect ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {qr.isCorrect ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  <span>
                    Selected: {qr.selectedOptionKey || "Unanswered"} · Correct:{" "}
                    {qr.correctOptionKey}
                  </span>
                </span>
              </div>
              <p className="text-sm text-[var(--ps-text-primary)]">{qr.questionText}</p>
              <p className="rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface)] p-3 text-[var(--ps-text-secondary)]">
                <strong className="text-[var(--ps-blue)]">Clinical Rationale:</strong>{" "}
                {qr.correctRationale}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function ExamResultsPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Examination Results & Review"
        subtitle="Detailed domain accuracy, timing analytics, and question-by-question rationales"
      >
        <Suspense
          fallback={
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[var(--ps-blue)]" />
            </div>
          }
        >
          <ExamResultsClient />
        </Suspense>
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
