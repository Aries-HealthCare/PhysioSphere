"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  Compass,
  CreditCard,
  ExternalLink,
  FileWarning,
  FolderLock,
  GraduationCap,
  Layers,
  Loader2,
  MessageSquare,
  Package,
  Route,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  DigitalStudentIdCard,
  type StudentIdCardData,
} from "@/components/student/DigitalStudentIdCard";
import { COUNTRY_META } from "@/components/student/StudentPortalLayout";
import { useAuth } from "@/context/AuthContext";
import { apiClient, ApiClientError } from "@/lib/apiClient";
import {
  STUDENT_GOALS,
  STUDENT_GOAL_LABELS,
  type PersonalisedStudentExperience,
  type StudentGoal,
} from "@/types/personalisation";

export interface StudentDashboardSummaryPayload {
  student: {
    studentId: string;
    fullName: string;
    firstName: string;
    email: string;
    emailVerified: boolean;
    avatarDataUrl: string | null;
    destinationDecision: "decided" | "not_decided";
    targetCountryCode: string | null;
    targetAuthorityCode: string | null;
    targetExamCode: string | null;
    targetState: string | null;
    targetExamDate: string | null;
    daysToTargetExam: number | null;
    shortlistedCountries: string[];
    bookmarkedQuestionCount: number;
    profileVerificationStatus: string;
    academicVerificationStatus: string;
    registrationVerificationStatus: string;
    profileCompletionPercent: number;
    memberSince: string;
    qrVerificationCode: string;
  };
  pathway: {
    name: string;
    countryCode: string;
    authorityCode: string;
    completionPercent: number;
    completedStagesCount: number;
    totalApplicableStages: number;
    currentStage: {
      stageKey: string;
      name: string;
      order: number;
      stageStatus: string;
      paymentStatus: string;
      estimatedDuration: string;
      studentVisibleNotes: string;
    } | null;
    stages: {
      stageKey: string;
      name: string;
      order: number;
      category: string;
      stageStatus: string;
      paymentStatus: string;
      serviceStatus: string;
      regulatoryOutcomeStatus: string;
    }[];
  } | null;
  documents: {
    totalUploaded: number;
    approvedCount: number;
    pendingReviewCount: number;
    correctionRequiredCount: number;
    missingRequiredCategories: string[];
  };
  commerce: {
    activeEntitlementsCount: number;
    remainingMockCredits: number;
    activePackages: {
      itemCode: string;
      entitlementType: string;
      examCategory: string | null;
      remainingCredits: number;
      totalCredits: number;
      validUntil: string;
    }[];
    pendingOrdersCount: number;
    paidOrdersCount: number;
  };
  examinations: {
    inProgressCount: number;
    inProgressAttempts: {
      attemptCode: string;
      examCode: string;
      examCategory: string;
      mode: string;
      deadlineAt: string;
    }[];
    completedAttemptsCount: number;
    latestScorePercent: number | null;
    latestExamTitle: string | null;
    averageScorePercent: number | null;
    readiness: {
      classification: string;
      compositeIndex: number;
      weakTopics: string[];
      strongTopics: string[];
      disclaimer: string;
      evaluatedAt: string;
    } | null;
  };
  studyAndCoaching: {
    hasActiveStudyPlan: boolean;
    pendingStudyTasksCount: number;
    nextStudyTask: {
      title: string;
      topic: string;
      dueDate: string;
      priority: string;
    } | null;
    upcomingAppointmentsCount: number;
    upcomingAppointments: {
      _id: string;
      hostName: string;
      hostRole: string;
      topic: string;
      scheduledFor: string;
      durationMinutes: number;
    }[];
    upcomingCoachingSessions: {
      programmeCode: string;
      programmeTitle: string;
      title: string;
      topic: string;
      scheduledAt: string;
    }[];
    latestGuidance: {
      authorName: string;
      category: string;
      title: string;
      body: string;
      recommendedExamCode: string | null;
      createdAt: string;
    } | null;
    assignedMentor: {
      fullName: string;
      designation: string;
      department: string;
    } | null;
    consultationsCount: number;
    latestConsultationStatus: string | null;
  };
  operations: {
    unreadNotificationsCount: number;
    openSupportTicketsCount: number;
  };
  personalisation?: PersonalisedStudentExperience;
  nextRecommendedAction: {
    type: string;
    title: string;
    description: string;
    ctaLabel: string;
    ctaHref: string;
    priority: "urgent" | "high" | "normal";
  };
}

interface CountryItem {
  code: string;
  name: string;
  region: string;
  summary: string;
  careerOverview?: string;
  authorities: {
    code: string;
    name: string;
    examName: string | null;
    academicEligibility?: string;
    experienceRequirements?: string;
    englishRequirements?: string;
    examinationRequirements?: string;
    documentationRequirements?: string;
    officialAuthorityFees?: string;
    physioSphereServiceSummary?: string;
    estimatedTimeline: string;
    serviceScopeNote: string;
    lastReviewedAt?: string;
    officialLinks?: { label: string; url: string }[];
  }[];
}

const READINESS_LABELS: Record<string, string> = {
  insufficient_data: "Insufficient Data",
  foundation_required: "Foundation Required",
  needs_improvement: "Needs Improvement",
  progressing: "Progressing",
  approaching_readiness: "Approaching Readiness",
  meets_internal_readiness_benchmark: "Meets Internal Readiness Benchmark",
};

export function StudentDashboardView({
  initialSummary,
  initialCard,
  initialCountries,
}: {
  initialSummary?: StudentDashboardSummaryPayload;
  initialCard?: StudentIdCardData | null;
  initialCountries?: CountryItem[];
}) {
  const { refreshProfile } = useAuth();
  const [summary, setSummary] = useState<StudentDashboardSummaryPayload | null>(
    initialSummary ?? null
  );
  const [card, setCard] = useState<StudentIdCardData | null>(initialCard ?? null);
  const [countries, setCountries] = useState<CountryItem[]>(initialCountries ?? []);
  const [loading, setLoading] = useState(!initialSummary);
  const [selectingCode, setSelectingCode] = useState<string | null>(null);
  const [shortlistingCode, setShortlistingCode] = useState<string | null>(null);
  const [usStateInput, setUsStateInput] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  // Career Goal customizer modal
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [draftPrimaryGoal, setDraftPrimaryGoal] = useState<StudentGoal>(
    initialSummary?.personalisation?.primaryGoal || "complete_licensing"
  );
  const [draftSecondaryGoals, setDraftSecondaryGoals] = useState<StudentGoal[]>(
    initialSummary?.personalisation?.secondaryGoals || []
  );
  const [savingGoals, setSavingGoals] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const sumRes = await apiClient.get<{ summary: StudentDashboardSummaryPayload }>(
        "/students/me/dashboard-summary"
      );
      setSummary(sumRes.summary);
      if (sumRes.summary.personalisation?.primaryGoal) {
        setDraftPrimaryGoal(sumRes.summary.personalisation.primaryGoal);
      }
      if (sumRes.summary.personalisation?.secondaryGoals) {
        setDraftSecondaryGoals(sumRes.summary.personalisation.secondaryGoals);
      }

      const isUndecidedNow = sumRes.summary.student.destinationDecision === "not_decided";
      if (isUndecidedNow) {
        const cRes = await apiClient
          .get<{ countries: CountryItem[] }>("/countries", { skipAuth: true })
          .catch(() => ({ countries: [] }));
        setCountries(cRes.countries);
      } else {
        const idRes = await apiClient
          .get<{ card: StudentIdCardData }>("/students/me/id-card")
          .catch(() => ({ card: null }));
        setCard(idRes.card);
      }
    } catch (err) {
      setActionError(
        err instanceof ApiClientError ? err.message : "Could not load your student dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialSummary) {
      void loadDashboard();
    }
  }, [initialSummary, loadDashboard]);

  const handleSelectDestination = async (
    targetCountryCode: string,
    targetAuthorityCode?: string
  ) => {
    setSelectingCode(`${targetCountryCode}-${targetAuthorityCode || ""}`);
    setActionError(null);
    try {
      await apiClient.post("/students/me/destination", {
        targetCountryCode,
        ...(targetAuthorityCode ? { targetAuthorityCode } : {}),
        ...(targetCountryCode === "US" && usStateInput.trim()
          ? { targetState: usStateInput.trim() }
          : {}),
      });
      await refreshProfile();
      await loadDashboard();
      window.dispatchEvent(new Event("ps:personalisation-updated"));
    } catch (err) {
      setActionError(
        err instanceof ApiClientError ? err.message : "Failed to select destination."
      );
    } finally {
      setSelectingCode(null);
    }
  };

  const handleSaveGoals = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGoals(true);
    setActionError(null);
    try {
      await apiClient.patch("/students/me/goals", {
        primaryGoal: draftPrimaryGoal,
        secondaryGoals: draftSecondaryGoals.filter((g) => g !== draftPrimaryGoal),
      });
      await refreshProfile();
      await loadDashboard();
      setGoalModalOpen(false);
      window.dispatchEvent(new Event("ps:personalisation-updated"));
    } catch (err) {
      setActionError(err instanceof ApiClientError ? err.message : "Could not update goals.");
    } finally {
      setSavingGoals(false);
    }
  };

  const handleToggleShortlist = async (countryCode: string) => {
    if (!summary) return;
    setShortlistingCode(countryCode);
    const current = new Set(summary.student.shortlistedCountries || []);
    if (current.has(countryCode)) {
      current.delete(countryCode);
    } else {
      current.add(countryCode);
    }
    const nextList = Array.from(current);
    try {
      const res = await apiClient.patch<{ shortlistedCountries: string[] }>(
        "/students/me/shortlist",
        { countryCodes: nextList }
      );
      setSummary((prev) =>
        prev
          ? {
              ...prev,
              student: { ...prev.student, shortlistedCountries: res.shortlistedCountries },
            }
          : prev
      );
    } finally {
      setShortlistingCode(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-36 animate-pulse rounded-3xl bg-white/5" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/5" />
          ))}
        </div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="glass-obsidian rounded-3xl p-8 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-amber-400" />
        <p className="mt-3 text-sm text-rose-200">{actionError || "Unable to load dashboard."}</p>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="btn-gold mt-4 rounded-xl px-5 py-2 text-xs font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  const {
    student,
    pathway,
    documents,
    commerce,
    examinations,
    studyAndCoaching,
    personalisation,
    nextRecommendedAction,
  } = summary;

  const isUndecided = student.destinationDecision === "not_decided";
  const variant =
    personalisation?.dashboardVariant ||
    (isUndecided ? "destination_undecided" : "complete_licensing");

  const showExamStats = personalisation
    ? personalisation.showExamStats
    : examinations.completedAttemptsCount > 0 || commerce.remainingMockCredits > 0;
  const showDocumentationChecklist = personalisation
    ? personalisation.showDocumentationChecklist
    : !isUndecided;
  const showJourney = personalisation ? personalisation.showJourney : !isUndecided;
  const activeServices = personalisation?.activeServices || [];
  const activeFeatures = new Set(personalisation?.activeFeatures || []);

  const countryMeta = student.targetCountryCode
    ? COUNTRY_META[student.targetCountryCode]
    : null;

  const actionBorder =
    nextRecommendedAction.priority === "urgent"
      ? "border-rose-400/50 bg-rose-950/20"
      : nextRecommendedAction.priority === "high"
      ? "border-[#D4AF37]/60 bg-[#D4AF37]/10"
      : "border-[#38BDF8]/40 bg-[#102B50]/60";

  const heroSubtitleByVariant: Record<string, string> = {
    destination_undecided:
      "Compare official licensing authorities, documentation scope, exam formats, and timelines before selecting your destination.",
    mock_exam_prep:
      "Focused server-timed CBT mock simulations, credit balance, and domain performance tailored to your exam track.",
    documentation_assistance:
      "Streamlined regulatory documentation checklist, internal review status, and authority filing steps.",
    coaching_prep:
      "Live clinical coaching cohorts, structured weekly study plan, and topic mastery workspace.",
    topic_practice:
      "Clinical subject drills, revision bookmarks, and targeted preparation roadmap.",
    custom_package:
      "Personalised workspace built directly from your selected standalone services and entitlements.",
    complete_licensing: `${pathway?.name || "International Licensing Track"} · Manage documentation, preparation, and milestones from one streamlined workspace.`,
  };

  const activeGoalLabel = personalisation?.primaryGoal
    ? STUDENT_GOAL_LABELS[personalisation.primaryGoal]?.title
    : isUndecided
    ? "Country Exploration"
    : "Complete Licensing Assistance";

  return (
    <div className="space-y-6">
      {actionError && (
        <div className="rounded-2xl border border-rose-400/40 bg-rose-950/30 p-4 text-xs text-rose-200">
          {actionError}
        </div>
      )}

      {/* Personalised Hero Header */}
      <div className="ps-dark-surface relative overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#071426] via-[#102B50] to-[#0B1C35] p-6 text-white shadow-xl sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[#D4AF37] uppercase">
              <span>{student.studentId}</span>
              <span>·</span>
              <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold tracking-normal text-[#FFE5A0] normal-case">
                Goal: {activeGoalLabel}
              </span>
              {!isUndecided && (
                <>
                  <span>·</span>
                  <span className="text-[#7DD3FC]">
                    {countryMeta?.flag} {student.targetAuthorityCode || countryMeta?.label}
                    {student.targetState ? ` (${student.targetState})` : ""}
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-2 font-serif text-2xl font-semibold text-white sm:text-3xl">
              {isUndecided
                ? "Discover the Right Country for Your Physiotherapy Career."
                : `Welcome, ${student.firstName}. Your Global Physiotherapy Journey Starts Here.`}
            </h1>
            <p className="mt-1.5 max-w-2xl text-xs text-slate-300 sm:text-sm">
              {heroSubtitleByVariant[variant] || heroSubtitleByVariant.complete_licensing}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {student.daysToTargetExam !== null && !isUndecided && (
              <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#071426]/80 px-4 py-2 text-center">
                <p className="text-[10px] font-bold text-[#D4AF37] uppercase">Target Countdown</p>
                <p className="font-mono text-lg font-bold text-white">
                  {student.daysToTargetExam} Days
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setGoalModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Personalise Goal</span>
            </button>
            <Link
              href={
                isUndecided
                  ? "/student/countries/"
                  : variant === "mock_exam_prep" || activeFeatures.has("exam_centre")
                  ? "/student/exams/"
                  : "/student/packages/"
              }
              className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
            >
              <span>
                {isUndecided
                  ? "Compare Countries"
                  : variant === "mock_exam_prep" || activeFeatures.has("exam_centre")
                  ? "Open Exam Centre"
                  : "Explore Packages"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Prominent Next Recommended Action */}
      <div className={`rounded-2xl border p-5 ${actionBorder}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/20 text-[#FFE5A0]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#D4AF37] uppercase">
                Your Next Recommended Action
              </p>
              <h2 className="mt-0.5 text-base font-semibold text-white">
                {nextRecommendedAction.title}
              </h2>
              <p className="mt-1 text-xs text-slate-300">{nextRecommendedAction.description}</p>
            </div>
          </div>
          <Link
            href={nextRecommendedAction.ctaHref}
            className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap"
          >
            <span>{nextRecommendedAction.ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Onboarding state if no services purchased yet */}
      {!isUndecided && activeServices.length === 0 && commerce.activeEntitlementsCount === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#38BDF8]/35 bg-[#102B50]/45 p-5 text-xs">
          <div className="flex items-start gap-3">
            <Package className="mt-0.5 h-5 w-5 shrink-0 text-[#D4AF37]" />
            <div>
              <p className="font-semibold text-white">
                Ready to unlock standalone services or build your own package?
              </p>
              <p className="mt-0.5 text-slate-300">
                Purchase only what you need — individual mock tests, CIF/SOP mapping, coaching, or mentorship — without buying an entire country bundle.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/student/packages/" className="btn-cerulean rounded-xl px-3.5 py-2 font-semibold">
              Browse Services
            </Link>
            <Link href="/student/custom-package/" className="btn-gold rounded-xl px-3.5 py-2 font-semibold">
              Build Custom Package
            </Link>
          </div>
        </div>
      )}

      {/* Pending Payment Alert */}
      {commerce.pendingOrdersCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-950/25 px-5 py-3 text-xs text-amber-100">
          <span className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-amber-300" />
            You have {commerce.pendingOrdersCount} order(s) awaiting payment confirmation.
          </span>
          <Link href="/student/payments/" className="font-semibold text-[#FFE5A0] underline hover:text-white">
            View My Purchases →
          </Link>
        </div>
      )}

      {/* VARIANT 1: UNDECIDED DASHBOARD */}
      {isUndecided ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-semibold text-white">
                Explore International Destinations ({countries.length})
              </h2>
              <p className="text-xs text-slate-400">
                Shortlisted: {student.shortlistedCountries.length} country(ies) · Official authority fees are strictly separate from PhysioSphere charges.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/student/countries/"
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                Side-by-Side Comparison Tool
              </Link>
              <Link
                href="/student/consultation/"
                className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <Compass className="h-3.5 w-3.5" />
                Request Country Consultation
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {countries.map((country) => {
              const meta = COUNTRY_META[country.code];
              const isShortlisted = student.shortlistedCountries.includes(country.code);
              const primaryAuth = country.authorities[0];

              return (
                <div
                  key={country.code}
                  className="glass-obsidian flex flex-col justify-between rounded-3xl border border-white/10 p-6 transition-all hover:border-[#D4AF37]/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold tracking-wider text-[#38BDF8] uppercase">
                          {meta?.flag || "🌍"} {country.region}
                        </p>
                        <h3 className="mt-1 font-serif text-xl font-semibold text-white">
                          {country.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        disabled={shortlistingCode === country.code}
                        onClick={() => void handleToggleShortlist(country.code)}
                        aria-label={`Shortlist ${country.name}`}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          isShortlisted
                            ? "border-[#D4AF37]/60 bg-[#D4AF37]/20 text-[#FFE5A0]"
                            : "border-white/15 bg-white/5 text-slate-300 hover:text-white"
                        }`}
                      >
                        {isShortlisted ? (
                          <BookmarkCheck className="h-3.5 w-3.5" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" />
                        )}
                        <span>{isShortlisted ? "Shortlisted" : "Shortlist"}</span>
                      </button>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-slate-300">{country.summary}</p>

                    {primaryAuth && (
                      <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-[#071426]/65 p-3.5 text-[11px]">
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">Authority</span>
                          <span className="text-right font-semibold text-white">
                            {primaryAuth.code} — {primaryAuth.name}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">Exam</span>
                          <span className="text-right text-[#7DD3FC]">
                            {primaryAuth.examName || "No Written Exam"}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-400">Timeline</span>
                          <span className="text-right text-slate-200">
                            {primaryAuth.estimatedTimeline}
                          </span>
                        </div>
                        {primaryAuth.officialLinks && primaryAuth.officialLinks.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {primaryAuth.officialLinks.slice(0, 2).map((lnk) => (
                              <a
                                key={lnk.url}
                                href={lnk.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] text-[#38BDF8] hover:underline"
                              >
                                <span>{lnk.label}</span>
                                <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {country.code === "US" && (
                      <div className="mt-3">
                        <input
                          type="text"
                          value={usStateInput}
                          onChange={(e) => setUsStateInput(e.target.value)}
                          placeholder="Optional target US State (e.g. New York)"
                          className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-1.5 text-xs text-white placeholder:text-slate-500"
                        />
                      </div>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
                    {country.code === "AE" ? (
                      <div className="grid grid-cols-3 gap-2">
                        {["DHA", "DOH", "MOHAP"].map((auth) => (
                          <button
                            key={auth}
                            type="button"
                            disabled={selectingCode !== null}
                            onClick={() => void handleSelectDestination("AE", auth)}
                            className="btn-cerulean rounded-xl px-2 py-2 text-[11px] font-semibold disabled:opacity-50"
                          >
                            {selectingCode === `AE-${auth}` ? "..." : `Select ${auth}`}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={selectingCode !== null}
                        onClick={() => void handleSelectDestination(country.code)}
                        className="btn-gold flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-50"
                      >
                        {selectingCode === `${country.code}-` && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        )}
                        <span>Select {country.name} &amp; Activate Pathway</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="rounded-2xl border border-white/10 bg-[#071426]/60 px-4 py-3 text-[11px] text-slate-400">
            Regulatory Disclaimer: PhysioSphere provides structured education, documentation preparation, and exam training. Final eligibility, credential equivalency, visas, employment, and licensure remain under the authority of the respective national regulators.
          </p>
        </div>
      ) : (
        /* PERSONALISED DECIDED DASHBOARDS (6 VARIANTS) */
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Digital Membership ID Card */}
            <div className="lg:col-span-5">
              {card ? (
                <DigitalStudentIdCard card={card} />
              ) : (
                <div className="glass-obsidian flex h-full min-h-[240px] flex-col justify-between rounded-3xl p-6">
                  <div>
                    <p className="text-[11px] font-bold tracking-widest text-[#D4AF37] uppercase">
                      Digital Academic Membership
                    </p>
                    <h2 className="mt-2 font-serif text-xl font-semibold text-white">
                      {student.fullName}
                    </h2>
                    <p className="font-mono text-sm text-[#38BDF8]">{student.studentId}</p>
                  </div>
                  <Link
                    href="/student/id-card/"
                    className="btn-cerulean inline-flex w-fit items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    Open Interactive 3D ID Card →
                  </Link>
                </div>
              )}
            </div>

            {/* Goal-Relevant KPI Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {showJourney && (
                <div className="glass-obsidian flex flex-col justify-between rounded-2xl border border-white/10 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                        Administrative Pathway
                      </p>
                      <p className="mt-1 font-serif text-3xl font-bold text-[#38BDF8]">
                        {pathway ? `${pathway.completionPercent}%` : "0%"}
                      </p>
                    </div>
                    <Route className="h-5 w-5 text-[#38BDF8]" />
                  </div>
                  <div className="mt-3">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-emerald-400"
                        style={{ width: `${pathway?.completionPercent ?? 0}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-300">
                      {pathway
                        ? `${pathway.completedStagesCount}/${pathway.totalApplicableStages} milestones · Current: ${pathway.currentStage?.name || "Complete"}`
                        : "Licensing roadmap ready"}
                    </p>
                  </div>
                </div>
              )}

              {showDocumentationChecklist && (
                <div className="glass-obsidian flex flex-col justify-between rounded-2xl border border-white/10 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                        Document Vault
                      </p>
                      <p className="mt-1 font-serif text-3xl font-bold text-[#FFE5A0]">
                        {documents.approvedCount}/{documents.totalUploaded}
                      </p>
                    </div>
                    <FolderLock className="h-5 w-5 text-[#D4AF37]" />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                    <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-slate-300">
                      {documents.pendingReviewCount} Under Review
                    </span>
                    {documents.correctionRequiredCount > 0 && (
                      <span className="rounded-full bg-rose-950/60 px-2.5 py-0.5 font-semibold text-rose-300">
                        {documents.correctionRequiredCount} Correction Req
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="glass-obsidian flex flex-col justify-between rounded-2xl border border-white/10 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      Active Services &amp; Credits
                    </p>
                    <p className="mt-1 font-serif text-3xl font-bold text-emerald-300">
                      {activeServices.length || commerce.activeEntitlementsCount}
                    </p>
                  </div>
                  <Layers className="h-5 w-5 text-emerald-400" />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
                  <span>{commerce.remainingMockCredits} mock credit(s)</span>
                  <Link href="/student/my-services/" className="text-[#38BDF8] hover:underline">
                    Manage Services →
                  </Link>
                </div>
              </div>

              {showExamStats && (
                <div className="glass-obsidian flex flex-col justify-between rounded-2xl border border-white/10 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                        Preparation &amp; Readiness
                      </p>
                      <p className="mt-1 font-serif text-3xl font-bold text-white">
                        {examinations.latestScorePercent !== null
                          ? `${examinations.latestScorePercent}%`
                          : "—"}
                      </p>
                    </div>
                    <TrendingUp className="h-5 w-5 text-[#D4AF37]" />
                  </div>
                  <div className="mt-3 text-[11px]">
                    <p className="font-semibold text-[#FFE5A0]">
                      {examinations.readiness
                        ? READINESS_LABELS[examinations.readiness.classification] ||
                          examinations.readiness.classification
                        : "Ready for your first mock simulation"}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      Internal preparation indicator only — not an official pass guarantee.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Goal-Focused Operational Modules */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Main Card: Active Purchased Services (custom/all) OR Licensing Pathway Milestones */}
            <div className="space-y-6 lg:col-span-7">
              {activeServices.length > 0 && (
                <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-lg font-semibold text-white">
                      My Active Services ({activeServices.length})
                    </h2>
                    <Link
                      href="/student/my-services/"
                      className="text-xs font-semibold text-[#38BDF8] hover:underline"
                    >
                      View Delivery &amp; Validity →
                    </Link>
                  </div>
                  <div className="mt-4 space-y-2.5">
                    {activeServices.slice(0, 4).map((svc) => (
                      <div
                        key={svc.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#071426]/65 px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-white">{svc.serviceName}</p>
                          <p className="text-[11px] text-slate-400">
                            Valid until {new Date(svc.validUntil).toLocaleDateString()} ·{" "}
                            Credits: {svc.remainingCredits}/{svc.totalCredits}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#163D73] px-2.5 py-0.5 text-[10px] font-semibold text-[#7DD3FC] capitalize">
                          {svc.deliveryStatus.replace(/_/g, " ")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {showJourney && (
                <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-serif text-lg font-semibold text-white">
                        Licensing Pathway ({pathway?.authorityCode || student.targetAuthorityCode})
                      </h2>
                      <p className="text-xs text-slate-400">
                        Payment, service delivery, and official regulator outcomes remain tracked separately.
                      </p>
                    </div>
                    <Link
                      href="/student/journey/"
                      className="text-xs font-semibold text-[#38BDF8] hover:underline"
                    >
                      Open Interactive Flowchart →
                    </Link>
                  </div>

                  {pathway && pathway.stages.length > 0 ? (
                    <div className="mt-4 space-y-2.5">
                      {pathway.stages.slice(0, 5).map((stage) => (
                        <div
                          key={stage.stageKey}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#071426]/65 px-4 py-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-white">
                              {stage.order}. {stage.name}
                            </p>
                            <p className="text-[11px] text-slate-400 capitalize">
                              {stage.category.replace(/_/g, " ")} · Payment: {stage.paymentStatus}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              stage.stageStatus === "Completed" || stage.stageStatus === "Verified"
                                ? "bg-emerald-950/60 text-emerald-300"
                                : stage.stageStatus === "Correction Required"
                                ? "bg-rose-950/60 text-rose-300"
                                : "bg-[#163D73] text-[#7DD3FC]"
                            }`}
                          >
                            {stage.stageStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 text-xs text-slate-400">
                      Visit My Journey for your step-by-step regulatory checklist.
                    </p>
                  )}
                </div>
              )}

              {variant === "mock_exam_prep" && (
                <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-white">
                      <GraduationCap className="h-5 w-5 text-[#D4AF37]" />
                      <span>{student.targetExamCode || "Licensing"} Mock Examinations</span>
                    </h2>
                    <Link
                      href="/student/exams/"
                      className="btn-cerulean rounded-xl px-3.5 py-1.5 text-xs font-semibold"
                    >
                      Launch Simulation →
                    </Link>
                  </div>
                  <p className="mt-2 text-xs text-slate-300">
                    Active Exam Credits: <strong className="text-[#FFE5A0]">{commerce.remainingMockCredits}</strong> ·
                    Completed Mock Attempts: <strong className="text-white">{examinations.completedAttemptsCount}</strong>
                  </p>
                </div>
              )}
            </div>

            {/* Right Sidebar Stack: Mentor/Appointments + Study Focus */}
            <div className="space-y-6 lg:col-span-5">
              {(studyAndCoaching.assignedMentor ||
                studyAndCoaching.latestGuidance ||
                activeFeatures.has("mentor_guidance") ||
                activeFeatures.has("appointments")) && (
                <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-lg font-semibold text-white">
                      Mentorship &amp; Appointments
                    </h2>
                    <Link
                      href="/student/appointments/"
                      className="text-xs font-semibold text-[#38BDF8] hover:underline"
                    >
                      Schedule →
                    </Link>
                  </div>

                  {studyAndCoaching.assignedMentor && (
                    <div className="mt-3 rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 p-3 text-xs">
                      <p className="text-[10px] font-bold text-[#D4AF37] uppercase">
                        Assigned Mentor
                      </p>
                      <p className="mt-0.5 font-semibold text-white">
                        {studyAndCoaching.assignedMentor.fullName}
                      </p>
                      <p className="text-[11px] text-slate-300">
                        {studyAndCoaching.assignedMentor.designation} ·{" "}
                        {studyAndCoaching.assignedMentor.department}
                      </p>
                    </div>
                  )}

                  {studyAndCoaching.latestGuidance ? (
                    <div className="mt-3 rounded-2xl border border-white/10 bg-[#071426]/65 p-3.5 text-xs">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#38BDF8] uppercase">
                        <MessageSquare className="h-3 w-3" />
                        <span>Latest Mentor Note · {studyAndCoaching.latestGuidance.authorName}</span>
                      </div>
                      <p className="mt-1 font-semibold text-white">
                        {studyAndCoaching.latestGuidance.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[11px] text-slate-300">
                        {studyAndCoaching.latestGuidance.body}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-slate-400">
                      No mentor guidance notes posted yet.
                    </p>
                  )}
                </div>
              )}

              {(activeFeatures.has("study_planner") ||
                activeFeatures.has("topic_practice") ||
                showExamStats) && (
                <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-lg font-semibold text-white">
                      Study Focus &amp; Topics
                    </h2>
                    <Link
                      href="/student/topics/"
                      className="text-xs font-semibold text-[#38BDF8] hover:underline"
                    >
                      Topic Practice →
                    </Link>
                  </div>

                  {studyAndCoaching.nextStudyTask ? (
                    <div className="mt-3 rounded-2xl border border-white/10 bg-[#071426]/65 p-3.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#D4AF37] uppercase">
                          <Calendar className="h-3 w-3" /> Next Study Task ({studyAndCoaching.pendingStudyTasksCount} pending)
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Due {new Date(studyAndCoaching.nextStudyTask.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-white">
                        {studyAndCoaching.nextStudyTask.title}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-slate-400">
                      Open{" "}
                      <Link href="/student/study-planner/" className="text-[#38BDF8] underline">
                        Study Planner
                      </Link>{" "}
                      to structure your weekly revision hours.
                    </p>
                  )}

                  {showExamStats &&
                    examinations.readiness?.weakTopics &&
                    examinations.readiness.weakTopics.length > 0 && (
                      <div className="mt-3">
                        <p className="text-[10px] font-bold text-amber-300 uppercase">
                          Priority Revision Topics
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {examinations.readiness.weakTopics.slice(0, 4).map((wt) => (
                            <span
                              key={wt}
                              className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-950/35 px-2.5 py-0.5 text-[11px] text-amber-200"
                            >
                              <FileWarning className="h-3 w-3" />
                              {wt}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              )}

              {/* Customise Packages Shortcut */}
              <div className="glass-obsidian rounded-3xl border border-[#D4AF37]/30 p-5 text-xs">
                <p className="font-bold text-[#D4AF37] uppercase">Flexible Packages</p>
                <p className="mt-1 font-serif text-base font-semibold text-white">
                  Tailor Your Own Service Bundle
                </p>
                <p className="mt-1 text-slate-300">
                  Combine standalone documentation, mock tests, or mentorship credits without paying for services you do not need.
                </p>
                <Link
                  href="/student/custom-package/"
                  className="btn-gold mt-3 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
                >
                  <span>Build Custom Package</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Personalise Career Goal Modal */}
      {goalModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSaveGoals}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#D4AF37]/40 bg-[#071426] p-6 text-xs text-white shadow-2xl"
          >
            <h2 className="font-serif text-xl font-semibold text-[#FFE5A0]">
              Personalise Your Student Portal &amp; Career Goals
            </h2>
            <p className="mt-1 text-slate-300">
              Choose your primary goal so your sidebar and dashboard show only the tools relevant to you. Compatible secondary goals are optional.
            </p>

            <div className="mt-4 space-y-2">
              <p className="font-semibold text-[#38BDF8] uppercase">Primary Career Goal</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {STUDENT_GOALS.map((goalKey) => {
                  const meta = STUDENT_GOAL_LABELS[goalKey];
                  const checked = draftPrimaryGoal === goalKey;
                  return (
                    <button
                      key={goalKey}
                      type="button"
                      onClick={() => setDraftPrimaryGoal(goalKey)}
                      className={`rounded-2xl border p-3 text-left transition-colors ${
                        checked
                          ? "border-[#D4AF37] bg-[#D4AF37]/15 text-white"
                          : "border-white/10 bg-[#0B1C35] text-slate-300 hover:border-white/25"
                      }`}
                    >
                      <p className="font-semibold">{meta.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">{meta.subtitle}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <p className="font-semibold text-slate-300 uppercase">
                Additional Compatible Goals (Optional)
              </p>
              <div className="flex flex-wrap gap-2">
                {STUDENT_GOALS.filter((g) => g !== draftPrimaryGoal).map((g) => {
                  const selected = draftSecondaryGoals.includes(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() =>
                        setDraftSecondaryGoals((prev) =>
                          prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
                        )
                      }
                      className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                        selected
                          ? "border-[#38BDF8] bg-[#38BDF8]/20 text-[#7DD3FC]"
                          : "border-white/15 bg-white/5 text-slate-300"
                      }`}
                    >
                      {STUDENT_GOAL_LABELS[g].title}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setGoalModalOpen(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingGoals}
                className="btn-gold rounded-xl px-5 py-2 font-semibold disabled:opacity-50"
              >
                {savingGoals ? "Applying..." : "Save & Personalise Workspace"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
