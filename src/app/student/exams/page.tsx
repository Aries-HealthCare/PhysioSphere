"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  Play,
  ShieldAlert,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { useAuth } from "@/context/AuthContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface ExamProfileRecord {
  examCategory: string;
  displayName: string;
  testingProvider: string;
  defaultQuestionCount: number;
  defaultDurationMinutes: number;
  navigationRules: string;
  breakPolicy: string;
  permittedTools: string[];
  scopeNote: string;
}

interface PublishedExamRecord {
  examCode: string;
  title: string;
  examCategory: string;
  layoutProfile: string;
  mode: string;
  isFreeDiagnostic: boolean;
  totalQuestions: number;
  totalDurationSeconds: number;
}

interface EntitlementRecord {
  examCategory: string;
  remainingCredits: number;
  validUntil: string;
  status: string;
}

interface ResultSummary {
  attemptId: string;
  examCode: string;
  examTitle: string;
  percentage: number;
  scoredAt: string;
}

type ExamTab = "explore" | "diagnostics" | "purchased" | "history";

function ExamsCentreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { studentProfile } = useAuth();

  const initialTab = (searchParams.get("tab") as ExamTab) || "explore";
  const [tab, setTab] = useState<ExamTab>(
    ["explore", "diagnostics", "purchased", "history"].includes(initialTab)
      ? initialTab
      : "explore"
  );
  const [profiles, setProfiles] = useState<ExamProfileRecord[]>([]);
  const [exams, setExams] = useState<PublishedExamRecord[]>([]);
  const [entitlements, setEntitlements] = useState<EntitlementRecord[]>([]);
  const [results, setResults] = useState<ResultSummary[]>([]);
  const [confirmExam, setConfirmExam] = useState<PublishedExamRecord | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const qTab = searchParams.get("tab") as ExamTab | null;
    if (qTab && ["explore", "diagnostics", "purchased", "history"].includes(qTab)) {
      setTab(qTab);
    }
  }, [searchParams]);

  useEffect(() => {
    Promise.all([
      apiClient.get<{ profiles: ExamProfileRecord[] }>("/examinations/profiles", {
        skipAuth: true,
      }),
      apiClient.get<{ examinations: PublishedExamRecord[] }>("/examinations", {
        skipAuth: true,
      }),
      apiClient.get<{ entitlements: EntitlementRecord[] }>("/entitlements/me"),
      apiClient.get<{ results: ResultSummary[] }>("/exam-results/me"),
    ]).then(([profRes, exRes, entRes, resRes]) => {
      setProfiles(profRes.profiles);
      setExams(exRes.examinations);
      setEntitlements(entRes.entitlements);
      setResults(resRes.results);
    });
  }, []);

  const handleStartExam = async () => {
    if (!confirmExam) return;
    setStarting(true);
    setError(null);
    try {
      const res = await apiClient.post<{
        attempt?: { id: string };
        expiredResult?: { attemptId: string };
      }>("/exam-attempts/start", {
        examCode: confirmExam.examCode,
        confirmedAttemptConsumption: true,
      });
      if (res.attempt) {
        router.push(`/student/exams/attempt/?attemptId=${encodeURIComponent(res.attempt.id)}`);
      } else if (res.expiredResult) {
        router.push(
          `/student/exams/results/?attemptId=${encodeURIComponent(res.expiredResult.attemptId)}`
        );
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to start examination.");
      setConfirmExam(null);
    } finally {
      setStarting(false);
    }
  };

  const creditsByCategory = (cat: string) =>
    entitlements
      .filter((e) => e.examCategory === cat && e.status === "active")
      .reduce((acc, e) => acc + e.remainingCredits, 0);

  const expiryByCategory = (cat: string) => {
    const active = entitlements.find(
      (e) => e.examCategory === cat && e.status === "active" && e.remainingCredits > 0
    );
    return active?.validUntil ? new Date(active.validUntil).toLocaleDateString() : null;
  };

  const filteredProfiles = profiles.filter((prof) => {
    if (tab === "purchased") return creditsByCategory(prof.examCategory) > 0;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="glass-sapphire-card flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] uppercase">
            <GraduationCap className="h-4 w-4" />
            <span>6 Authentic Licensing CBT Environments</span>
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
            PhysioSphere Examination Centre
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            NPTE · CPTE Written · APC Written · DHA · DOH · MOHAP — server-authoritative timers with full review analytics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/student/topics/"
            className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Topic-Wise Practice
          </Link>
          <Link
            href="/student/packages/"
            className="btn-gold rounded-xl px-4 py-2.5 text-xs font-semibold"
          >
            Buy Mock Packages
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "explore", label: "Explore All 6 Examinations" },
          { key: "diagnostics", label: "Free Diagnostic Tests" },
          { key: "purchased", label: "My Purchased Mock Credits" },
          { key: "history", label: `Examination History (${results.length})` },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key as ExamTab)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === item.key
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-950/40 p-3.5 text-xs text-rose-200">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {tab !== "history" && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredProfiles.length === 0 ? (
            <div className="glass-obsidian col-span-full rounded-3xl p-8 text-center text-xs text-slate-400">
              No active paid mock credits found yet. Visit{" "}
              <Link href="/student/packages/" className="text-[#38BDF8] underline">
                Services &amp; Packages
              </Link>{" "}
              to activate a package.
            </div>
          ) : (
            filteredProfiles.map((prof) => {
              const catExams = exams.filter((e) => {
                if (e.examCategory !== prof.examCategory) return false;
                if (tab === "diagnostics") return e.isFreeDiagnostic;
                if (tab === "purchased") return !e.isFreeDiagnostic;
                return true;
              });
              const credits = creditsByCategory(prof.examCategory);
              const expiry = expiryByCategory(prof.examCategory);

              return (
                <div
                  key={prof.examCategory}
                  className="glass-obsidian flex flex-col justify-between rounded-3xl border border-white/10 p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-0.5 text-[11px] font-semibold text-[#FFE5A0]">
                        {prof.testingProvider}
                      </span>
                      <div className="text-right">
                        <span className="font-mono text-xs font-bold text-[#38BDF8]">
                          {credits} Active Credit(s)
                        </span>
                        {expiry && (
                          <p className="text-[10px] text-slate-400">Expires {expiry}</p>
                        )}
                      </div>
                    </div>
                    <h2 className="mt-3 font-serif text-lg font-semibold text-white">
                      {prof.displayName}
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Reference Spec: {prof.defaultQuestionCount} Qs ·{" "}
                      {prof.defaultDurationMinutes} mins
                    </p>
                    {prof.scopeNote && (
                      <p className="mt-2 text-[11px] text-amber-200/80">{prof.scopeNote}</p>
                    )}

                    <div className="mt-4 space-y-2">
                      {catExams.length === 0 ? (
                        <p className="rounded-xl border border-white/10 bg-[#071426] p-3 text-[11px] text-slate-400">
                          No matching papers published under this filter yet.
                        </p>
                      ) : (
                        catExams.map((ex) => (
                          <div
                            key={ex.examCode}
                            className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#071426] p-3 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-white">{ex.title}</p>
                              <p className="text-[11px] text-slate-400">
                                {ex.totalQuestions} Qs · {Math.round(ex.totalDurationSeconds / 60)}{" "}
                                mins · {ex.isFreeDiagnostic ? "Free Diagnostic" : "Paid Mock"}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setConfirmExam(ex)}
                              className="btn-cerulean inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-semibold"
                            >
                              <Play className="h-3 w-3" />
                              <span>Launch</span>
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Past Results */}
      {(tab === "history" || results.length > 0) && (
        <div className="glass-obsidian space-y-3 rounded-3xl border border-white/10 p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Award className="h-5 w-5 text-[#D4AF37]" />
            <span>Completed Examination History</span>
          </h2>
          {results.length === 0 ? (
            <p className="text-xs text-slate-400">No completed examination attempts yet.</p>
          ) : (
            results.map((r) => (
              <div
                key={r.attemptId}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#071426] p-3.5 text-xs"
              >
                <div>
                  <strong className="text-white">{r.examTitle}</strong>
                  <p className="text-slate-400">{new Date(r.scoredAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <strong className="font-mono text-sm text-[#38BDF8]">{r.percentage}%</strong>
                  <Link
                    href={`/student/exams/results/?attemptId=${encodeURIComponent(r.attemptId)}`}
                    className="text-xs font-semibold text-[#FFE5A0] hover:underline"
                  >
                    View Analytics →
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Pre-Exam Confirmation Modal */}
      {confirmExam && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030812]/85 p-4 backdrop-blur-md"
        >
          <div className="w-full max-w-lg rounded-3xl border border-[#D4AF37]/50 bg-[#071426] p-6 text-white shadow-2xl">
            <h2 className="font-serif text-xl font-semibold text-[#FFE5A0]">
              Pre-Examination Briefing &amp; Confirmation
            </h2>
            <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-[#050D1A] p-4 text-xs text-slate-300">
              <p>
                <strong className="text-white">Candidate:</strong> {studentProfile?.fullName} (
                {studentProfile?.studentId})
              </p>
              <p>
                <strong className="text-white">Simulation:</strong> {confirmExam.title}
              </p>
              <p className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>
                  {confirmExam.totalQuestions} question(s) ·{" "}
                  {Math.round(confirmExam.totalDurationSeconds / 60)} minutes server-authoritative timer
                </span>
              </p>
              <p>
                <strong className="text-white">Attempt Rule:</strong>{" "}
                {confirmExam.isFreeDiagnostic
                  ? "Free Diagnostic Practice Simulation (no paid credits consumed)."
                  : "Starting this paid examination consumes 1 active credit. Refreshing or reconnecting resumes the active server timer."}
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmExam(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={starting}
                onClick={() => void handleStartExam()}
                className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-2 text-xs font-semibold"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{starting ? "Starting…" : "Confirm & Begin Examination"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function StudentExamsPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Examination Centre"
        subtitle="6 authentic licensure mock simulation environments, free diagnostics, and test history"
      >
        <Suspense
          fallback={
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
            </div>
          }
        >
          <ExamsCentreContent />
        </Suspense>
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
