"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Award, CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface BreakdownItem {
  label: string;
  total: number;
  correct: number;
  accuracyPercent: number;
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
        setError(
          err instanceof ApiClientError ? err.message : "Could not load results."
        )
      );
  }, [attemptId]);

  if (error) {
    return (
      <div className="glass-obsidian rounded-3xl p-8 text-center text-sm text-rose-200">
        {error}
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Link
        href="/student/exams/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#38BDF8] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Examination Centre</span>
      </Link>

      <div className="glass-sapphire-card flex flex-col justify-between gap-6 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] uppercase">
            <Award className="h-4 w-4" />
            <span>{result.examCategory} Performance Report</span>
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
            {result.examTitle}
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Internal Benchmark: {result.internalBenchmarkPercent}% ·{" "}
            {result.meetsInternalBenchmark
              ? "Meets Internal Benchmark"
              : "Below Internal Benchmark"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4AF37]/50 bg-[#071426] px-6 py-4 text-center">
          <p className="text-[11px] text-slate-400 uppercase">Raw Score</p>
          <p className="font-mono text-3xl font-bold text-[#38BDF8]">
            {result.percentage}%
          </p>
          <p className="text-xs text-[#FFE5A0]">
            {result.correctCount} / {result.scoredQuestions} Correct
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="glass-obsidian rounded-2xl p-4 text-xs">
          <p className="text-slate-400">Correct / Incorrect / Unanswered</p>
          <p className="mt-1 font-mono text-base font-bold text-white">
            {result.correctCount} / {result.incorrectCount} / {result.unansweredCount}
          </p>
        </div>
        <div className="glass-obsidian rounded-2xl p-4 text-xs">
          <p className="flex items-center gap-1 text-slate-400">
            <Clock className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>Total Duration</span>
          </p>
          <p className="mt-1 font-mono text-base font-bold text-white">
            {result.totalDurationSeconds}s
          </p>
        </div>
        <div className="glass-obsidian rounded-2xl p-4 text-xs">
          <p className="text-slate-400">Average Question Time</p>
          <p className="mt-1 font-mono text-base font-bold text-white">
            {result.averageQuestionTimeSec}s
          </p>
        </div>
        <div className="glass-obsidian rounded-2xl p-4 text-xs">
          <p className="text-slate-400">Weak Topics</p>
          <p className="mt-1 text-xs font-semibold text-amber-300">
            {result.weakTopics.length > 0 ? result.weakTopics.join(", ") : "None flagged"}
          </p>
        </div>
      </div>

      {/* Subject Breakdown */}
      <div className="glass-obsidian rounded-3xl p-6">
        <h2 className="font-serif text-lg font-semibold text-white">
          Accuracy by Subject
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {result.subjectBreakdown.map((sub) => (
            <div
              key={sub.label}
              className="rounded-xl border border-white/10 bg-[#071426] p-3.5 text-xs"
            >
              <div className="flex justify-between font-semibold text-white">
                <span>{sub.label}</span>
                <span className="text-[#38BDF8]">{sub.accuracyPercent}%</span>
              </div>
              <p className="mt-1 text-slate-400">
                {sub.correct} of {sub.total} correct
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Post-submission Rationales */}
      <div className="glass-obsidian space-y-4 rounded-3xl p-6">
        <h2 className="font-serif text-lg font-semibold text-white">
          Post-Submission Clinical Review &amp; Rationales
        </h2>
        {result.questionReviews.map((qr, idx) => (
          <div
            key={qr.questionCode}
            className="rounded-2xl border border-white/10 bg-[#071426] p-5 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[#D4AF37]">
                Q{idx + 1} · {qr.questionCode} ({qr.subject})
              </span>
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  qr.isCorrect ? "text-emerald-300" : "text-rose-300"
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
            <p className="mt-2 text-sm text-white">{qr.questionText}</p>
            <p className="mt-3 rounded-xl bg-white/5 p-3 text-slate-300">
              <strong className="text-[#38BDF8]">Clinical Rationale:</strong>{" "}
              {qr.correctRationale}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ExamResultsPage() {
  return (
    <PageShell
      currentPath="/student/exams/results/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "Examination Results", path: "/student/exams/results/" },
      ]}
    >
      <section className="stage-sapphire-dark">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <Suspense
              fallback={
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
                </div>
              }
            >
              <ExamResultsClient />
            </Suspense>
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
