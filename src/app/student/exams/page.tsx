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

const COUNTRY_ALLOWED_EXAM_CATS: Record<string, string[]> = {
  US: ["NPTE"],
  CA: ["CPTE_WRITTEN"],
  AU: ["APC_WRITTEN"],
  AE: ["DHA", "DOH", "MOHAP"],
  UK: [],
  IE: [],
};

type ExamTab = "explore" | "purchased" | "history";

function ExamsCentreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { studentProfile } = useAuth();

  const initialTab = (searchParams.get("tab") as ExamTab) || "explore";
  const [tab, setTab] = useState<ExamTab>(
    ["explore", "purchased", "history"].includes(initialTab)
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
    if (qTab && ["explore", "purchased", "history"].includes(qTab)) {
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

  const decidedCountry =
    studentProfile?.destinationDecision === "decided" && studentProfile?.targetCountryCode
      ? studentProfile.targetCountryCode.toUpperCase()
      : null;

  const allowedForCountry = decidedCountry
    ? COUNTRY_ALLOWED_EXAM_CATS[decidedCountry] ?? null
    : null;

  const filteredProfiles = profiles.filter((prof) => {
    if (allowedForCountry !== null && !allowedForCountry.includes(prof.examCategory)) {
      return false;
    }
    if (tab === "purchased") return creditsByCategory(prof.examCategory) > 0;
    return true;
  });

  const isNoExamDestination =
    decidedCountry !== null && allowedForCountry !== null && allowedForCountry.length === 0;

  return (
    <div className="space-y-6">
      <div className="ps-card flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ps-accent)] uppercase">
            <GraduationCap className="h-4 w-4" />
            <span>
              {decidedCountry
                ? `${decidedCountry} Destination Exam Environment`
                : "6 Authentic Licensing CBT Environments"}
            </span>
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-[var(--ps-text-primary)]">
            PhysioSphere Examination Centre
          </h1>
          <p className="mt-1 text-xs text-[var(--ps-text-secondary)]">
            Discreet PhysioSphere Practice Simulations — server-authoritative timers with full review analytics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/student/topics/"
            className="ps-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Topic-Wise Practice
          </Link>
          <Link href="/student/packages/" className="ps-btn-primary px-4 py-2 text-xs font-semibold">
            Buy Mock Packages
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "explore", label: decidedCountry ? `Available ${decidedCountry} Exams` : "Explore All 6 Examinations" },
          { key: "purchased", label: "My Purchased Mock Credits" },
          { key: "history", label: `Examination History (${results.length})` },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key as ExamTab)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === item.key ? "ps-btn-primary" : "ps-btn-secondary"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs font-medium text-rose-600">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {tab !== "history" && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {isNoExamDestination ? (
            <div className="ps-card col-span-full rounded-2xl p-8 text-center text-xs text-[var(--ps-text-secondary)] space-y-2">
              <p className="font-semibold text-[var(--ps-text-primary)]">
                Your destination ({decidedCountry}) evaluates applications through competency scrutiny and SOP/portfolio documentation — no written licensure exam is required.
              </p>
              <Link href="/student/journey/" className="inline-block font-semibold text-[var(--ps-blue)] underline">
                Continue your documentation pathway →
              </Link>
            </div>
          ) : filteredProfiles.length === 0 ? (
            <div className="ps-card col-span-full rounded-2xl p-8 text-center text-xs text-[var(--ps-text-secondary)]">
              No active paid mock credits found yet. Visit{" "}
              <Link href="/student/packages/" className="font-semibold text-[var(--ps-blue)] underline">
                Services &amp; Packages
              </Link>{" "}
              to activate a package.
            </div>
          ) : (
            filteredProfiles.map((prof) => {
              const catExams = exams.filter(
                (e) => e.examCategory === prof.examCategory && !e.isFreeDiagnostic
              );
              const credits = creditsByCategory(prof.examCategory);
              const expiry = expiryByCategory(prof.examCategory);

              return (
                <div
                  key={prof.examCategory}
                  className="ps-card flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-[var(--ps-accent)]/40 bg-[var(--ps-accent)]/10 px-3 py-0.5 text-[11px] font-semibold text-[var(--ps-accent)]">
                        {prof.testingProvider}
                      </span>
                      <div className="text-right">
                        <span className="font-mono text-xs font-bold text-[var(--ps-blue)]">
                          {credits} Active Credit(s)
                        </span>
                        {expiry && (
                          <p className="text-[10px] text-[var(--ps-text-secondary)]">Expires {expiry}</p>
                        )}
                      </div>
                    </div>
                    <h2 className="mt-3 font-serif text-lg font-bold text-[var(--ps-text-primary)]">
                      {prof.displayName}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--ps-text-secondary)]">
                      Reference Spec: {prof.defaultQuestionCount} Qs ·{" "}
                      {prof.defaultDurationMinutes} mins
                    </p>
                    {prof.scopeNote && (
                      <p className="mt-2 text-[11px] text-[var(--ps-accent)]">{prof.scopeNote}</p>
                    )}

                    <div className="mt-4 space-y-2">
                      {catExams.length === 0 ? (
                        <p className="ps-card-muted rounded-xl p-3 text-[11px] text-[var(--ps-text-secondary)]">
                          No matching papers published under this filter yet.
                        </p>
                      ) : (
                        catExams.map((ex) => (
                          <div
                            key={ex.examCode}
                            className="ps-card-muted flex items-center justify-between gap-2 rounded-xl p-3 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-[var(--ps-text-primary)]">{ex.title}</p>
                              <p className="text-[11px] text-[var(--ps-text-secondary)]">
                                {ex.totalQuestions} Qs · {Math.round(ex.totalDurationSeconds / 60)}{" "}
                                mins · Paid Mock
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setConfirmExam(ex)}
                              className="ps-btn-primary inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-semibold"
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
        <div className="ps-card space-y-3 rounded-2xl p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-[var(--ps-text-primary)]">
            <Award className="h-5 w-5 text-[var(--ps-accent)]" />
            <span>Completed Examination History</span>
          </h2>
          {results.length === 0 ? (
            <p className="text-xs text-[var(--ps-text-secondary)]">No completed examination attempts yet.</p>
          ) : (
            results.map((r) => (
              <div
                key={r.attemptId}
                className="ps-card-muted flex items-center justify-between rounded-xl p-3.5 text-xs"
              >
                <div>
                  <strong className="text-[var(--ps-text-primary)]">{r.examTitle}</strong>
                  <p className="text-[var(--ps-text-secondary)]">{new Date(r.scoredAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <strong className="font-mono text-sm text-[var(--ps-blue)]">{r.percentage}%</strong>
                  <Link
                    href={`/student/exams/results/?attemptId=${encodeURIComponent(r.attemptId)}`}
                    className="text-xs font-semibold text-[var(--ps-accent)] hover:underline"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <div className="ps-card w-full max-w-lg rounded-2xl border border-[var(--ps-accent)]/50 p-6 shadow-2xl">
            <h2 className="font-serif text-xl font-bold text-[var(--ps-accent)]">
              Pre-Examination Briefing &amp; Confirmation
            </h2>
            <div className="ps-card-muted mt-4 space-y-2 rounded-xl p-4 text-xs text-[var(--ps-text-secondary)]">
              <p>
                <strong className="text-[var(--ps-text-primary)]">Candidate:</strong> {studentProfile?.fullName} (
                {studentProfile?.studentId})
              </p>
              <p>
                <strong className="text-[var(--ps-text-primary)]">Simulation:</strong> {confirmExam.title}
              </p>
              <p className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[var(--ps-blue)]" />
                <span>
                  {confirmExam.totalQuestions} question(s) ·{" "}
                  {Math.round(confirmExam.totalDurationSeconds / 60)} minutes server-authoritative timer
                </span>
              </p>
              <p>
                <strong className="text-[var(--ps-text-primary)]">Attempt Rule:</strong>{" "}
                Starting this paid examination consumes 1 active credit. Refreshing or reconnecting resumes the active server timer.
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmExam(null)}
                className="ps-btn-secondary px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={starting}
                onClick={() => void handleStartExam()}
                className="ps-btn-primary inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold"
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
        subtitle="Country-isolated licensing mock simulation environments and test history"
      >
        <Suspense
          fallback={
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[var(--ps-blue)]" />
            </div>
          }
        >
          <ExamsCentreContent />
        </Suspense>
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
