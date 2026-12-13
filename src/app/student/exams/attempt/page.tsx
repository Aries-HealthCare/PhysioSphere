"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, Loader2 } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { ApcPaperLayout } from "@/components/exams/ApcPaperLayout";
import { CpteRisrLayout } from "@/components/exams/CpteRisrLayout";
import { DhaPrometricLayout } from "@/components/exams/DhaPrometricLayout";
import { DohPearsonVueLayout } from "@/components/exams/DohPearsonVueLayout";
import { ExamSecurityGuard } from "@/components/exams/ExamSecurityGuard";
import { MohapPrometricLayout } from "@/components/exams/MohapPrometricLayout";
import { NpteExamLayout } from "@/components/exams/NpteExamLayout";
import type {
  AttemptAnswerState,
  ExamAttemptPayload,
  ExamWorkspaceProps,
} from "@/components/exams/types";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface AttemptStateApiResponse extends ExamAttemptPayload {
  answers?: AttemptAnswerState[];
  timing?: {
    remainingExamSeconds: number;
    remainingSectionSeconds: number;
  };
  result?: { attemptId: string };
}

function ExamAttemptClient() {
  const params = useSearchParams();
  const router = useRouter();
  const { studentProfile } = useAuth();
  const attemptId = params.get("attemptId") || "";

  const [attempt, setAttempt] = useState<ExamAttemptPayload | null>(null);
  const [answersByQid, setAnswersByQid] = useState<Record<string, AttemptAnswerState>>({});
  const [globalIdx, setGlobalIdx] = useState(0);
  const [remainingExamSeconds, setRemainingExamSeconds] = useState(0);
  const [remainingSectionSeconds, setRemainingSectionSeconds] = useState(0);
  const [questionElapsedSeconds, setQuestionElapsedSeconds] = useState(0);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [tabConflict, setTabConflict] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lastTickRef = useRef<number>(Date.now());

  const hydrateAttempt = useCallback(async () => {
    if (!attemptId) return;
    try {
      const state = await apiClient.get<AttemptStateApiResponse>(
        `/exam-attempts/${encodeURIComponent(attemptId)}/state`
      );
      if (state.status !== "in_progress") {
        router.replace(`/student/exams/results/?attemptId=${encodeURIComponent(attemptId)}`);
        return;
      }
      setAttempt(state);
      const map: Record<string, AttemptAnswerState> = {};
      for (const a of state.answers || []) {
        map[a.questionId] = a;
      }
      setAnswersByQid(map);
      setGlobalIdx(state.currentQuestionIndex || 0);
      setRemainingExamSeconds(state.timing?.remainingExamSeconds ?? 0);
      setRemainingSectionSeconds(state.timing?.remainingSectionSeconds ?? 0);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not load examination session."
      );
    }
  }, [attemptId, router]);

  useEffect(() => {
    void hydrateAttempt();
  }, [hydrateAttempt]);

  // 1-second local display tick synced periodically with authoritative backend state
  useEffect(() => {
    if (!attempt) return;
    const timer = setInterval(() => {
      setRemainingExamSeconds((s) => Math.max(0, s - 1));
      setRemainingSectionSeconds((s) => Math.max(0, s - 1));
      setQuestionElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [attempt]);

  const currentQuestion = attempt?.questions[globalIdx] || null;
  const sectionQuestions = attempt
    ? attempt.questions.filter((q) => q.sectionIndex === attempt.currentSectionIndex)
    : [];

  const syncAnswerToServer = useCallback(
    async (
      questionId: string,
      sectionIndex: number,
      patch: Partial<AttemptAnswerState>,
      nextGlobalIdx?: number
    ) => {
      if (!attempt) return;
      setSaveStatus("saving");
      const now = Date.now();
      const deltaMs = Math.min(120000, Math.max(0, now - lastTickRef.current));
      lastTickRef.current = now;

      try {
        const res = await apiClient.patch<{
          answer: AttemptAnswerState;
          timing: { remainingExamSeconds: number; remainingSectionSeconds: number };
        }>(`/exam-attempts/${attempt.id}/answers`, {
          sessionToken: attempt.activeSessionToken,
          questionId,
          sectionIndex,
          ...patch,
          questionTimeDeltaMs: deltaMs,
          ...(nextGlobalIdx !== undefined ? { currentQuestionIndex: nextGlobalIdx } : {}),
        });
        setAnswersByQid((prev) => ({ ...prev, [questionId]: res.answer }));
        setRemainingExamSeconds(res.timing.remainingExamSeconds);
        setRemainingSectionSeconds(res.timing.remainingSectionSeconds);
        setSaveStatus("saved");
      } catch (err) {
        if (err instanceof ApiClientError && err.code === "SESSION_SUPERSEDED") {
          setTabConflict(true);
        } else if (err instanceof ApiClientError && err.code === "ATTEMPT_EXPIRED") {
          router.replace(`/student/exams/results/?attemptId=${encodeURIComponent(attempt.id)}`);
        } else {
          setSaveStatus("error");
        }
      }
    },
    [attempt, router]
  );

  const handleSelectOption = (questionId: string, optionKey: string) => {
    if (!currentQuestion) return;
    setAnswersByQid((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || {
          questionId,
          sectionIndex: currentQuestion.sectionIndex,
          isFlagged: false,
          eliminatedOptions: [],
          highlights: [],
          noteText: "",
          cumulativeQuestionTimeMs: 0,
        }),
        selectedOptionKey: optionKey,
      },
    }));
    void syncAnswerToServer(questionId, currentQuestion.sectionIndex, {
      selectedOptionKey: optionKey,
    });
  };

  const handleToggleFlag = (questionId: string) => {
    if (!currentQuestion) return;
    const nextVal = !(answersByQid[questionId]?.isFlagged ?? false);
    setAnswersByQid((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || {
          questionId,
          sectionIndex: currentQuestion.sectionIndex,
          selectedOptionKey: null,
          eliminatedOptions: [],
          highlights: [],
          noteText: "",
          cumulativeQuestionTimeMs: 0,
        }),
        isFlagged: nextVal,
      },
    }));
    void syncAnswerToServer(questionId, currentQuestion.sectionIndex, {
      isFlagged: nextVal,
    });
  };

  const handleToggleEliminate = (questionId: string, optionKey: string) => {
    if (!currentQuestion) return;
    const cur = answersByQid[questionId]?.eliminatedOptions || [];
    const next = cur.includes(optionKey)
      ? cur.filter((k) => k !== optionKey)
      : [...cur, optionKey];
    setAnswersByQid((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || {
          questionId,
          sectionIndex: currentQuestion.sectionIndex,
          selectedOptionKey: null,
          isFlagged: false,
          highlights: [],
          noteText: "",
          cumulativeQuestionTimeMs: 0,
        }),
        eliminatedOptions: next,
      },
    }));
    void syncAnswerToServer(questionId, currentQuestion.sectionIndex, {
      eliminatedOptions: next,
    });
  };

  const handleToggleHighlight = (questionId: string, phrase: string) => {
    if (!currentQuestion) return;
    const cur = answersByQid[questionId]?.highlights || [];
    const next = cur.includes(phrase)
      ? cur.filter((p) => p !== phrase)
      : [...cur, phrase];
    setAnswersByQid((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || {
          questionId,
          sectionIndex: currentQuestion.sectionIndex,
          selectedOptionKey: null,
          isFlagged: false,
          eliminatedOptions: [],
          noteText: "",
          cumulativeQuestionTimeMs: 0,
        }),
        highlights: next,
      },
    }));
    void syncAnswerToServer(questionId, currentQuestion.sectionIndex, {
      highlights: next,
    });
  };

  const handleUpdateNote = (questionId: string, noteText: string) => {
    if (!currentQuestion) return;
    setAnswersByQid((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || {
          questionId,
          sectionIndex: currentQuestion.sectionIndex,
          selectedOptionKey: null,
          isFlagged: false,
          eliminatedOptions: [],
          highlights: [],
          cumulativeQuestionTimeMs: 0,
        }),
        noteText,
      },
    }));
    void syncAnswerToServer(questionId, currentQuestion.sectionIndex, { noteText });
  };

  const handleJump = (nextIdx: number) => {
    if (!attempt || !currentQuestion) return;
    setQuestionElapsedSeconds(0);
    setGlobalIdx(nextIdx);
    void syncAnswerToServer(
      currentQuestion.questionId,
      currentQuestion.sectionIndex,
      {},
      nextIdx
    );
  };

  const handleLockSection = async (sectionIndex: number) => {
    if (!attempt) return;
    const res = await apiClient.post<{
      currentSectionIndex: number;
      currentQuestionIndex: number;
      sectionsState: ExamAttemptPayload["sectionsState"];
      timing: { remainingExamSeconds: number; remainingSectionSeconds: number };
    }>(`/exam-attempts/${attempt.id}/sections/${sectionIndex}/lock`, {
      sessionToken: attempt.activeSessionToken,
    });
    setAttempt((prev) =>
      prev
        ? {
            ...prev,
            currentSectionIndex: res.currentSectionIndex,
            sectionsState: res.sectionsState,
          }
        : null
    );
    setGlobalIdx(res.currentQuestionIndex);
    setQuestionElapsedSeconds(0);
    setRemainingExamSeconds(res.timing.remainingExamSeconds);
    setRemainingSectionSeconds(res.timing.remainingSectionSeconds);
  };

  const handleSubmitExam = async () => {
    if (!attempt) return;
    await apiClient.post(`/exam-attempts/${attempt.id}/submit`);
    router.replace(`/student/exams/results/?attemptId=${encodeURIComponent(attempt.id)}`);
  };

  const handleTakeover = async () => {
    if (!attempt) return;
    const res = await apiClient.post<{ activeSessionToken: string }>(
      `/exam-attempts/${attempt.id}/takeover-session`
    );
    setAttempt((prev) =>
      prev ? { ...prev, activeSessionToken: res.activeSessionToken } : null
    );
    setTabConflict(false);
  };

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F4F6] p-6 text-slate-900">
        <div className="max-w-md rounded-xl border border-rose-300 bg-white p-6 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-rose-600" />
          <p className="mt-3 text-sm font-medium">{error}</p>
        </div>
      </div>
    );
  }

  if (!attempt || !currentQuestion) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F4F6] text-slate-800">
        <Loader2 className="h-8 w-8 animate-spin text-[#1E3A5F]" />
      </div>
    );
  }

  const workspaceProps: ExamWorkspaceProps = {
    attempt,
    currentQuestion,
    currentQuestionGlobalIndex: globalIdx,
    sectionQuestions,
    answersByQid,
    remainingExamSeconds,
    remainingSectionSeconds,
    currentQuestionElapsedSeconds: questionElapsedSeconds,
    saveStatus,
    onSelectOption: handleSelectOption,
    onToggleFlag: handleToggleFlag,
    onToggleEliminate: handleToggleEliminate,
    onUpdateNote: handleUpdateNote,
    onToggleHighlight: handleToggleHighlight,
    onJumpToQuestion: handleJump,
    onNext: () => {
      const localIdx = sectionQuestions.findIndex(
        (q) => q.questionId === currentQuestion.questionId
      );
      const nextQ = sectionQuestions[localIdx + 1];
      if (nextQ) {
        const idx = attempt.questions.findIndex((q) => q.questionId === nextQ.questionId);
        handleJump(idx);
      }
    },
    onPrev: () => {
      const localIdx = sectionQuestions.findIndex(
        (q) => q.questionId === currentQuestion.questionId
      );
      const prevQ = sectionQuestions[localIdx - 1];
      if (prevQ) {
        const idx = attempt.questions.findIndex((q) => q.questionId === prevQ.questionId);
        handleJump(idx);
      }
    },
    onLockSection: (secIdx) => void handleLockSection(secIdx),
    onSubmitExam: () => void handleSubmitExam(),
  };

  return (
    <ExamSecurityGuard
      attemptId={attempt.id}
      attemptCode={attempt.attemptCode}
      studentId={attempt.studentId || studentProfile?.studentId || "CANDIDATE"}
      sessionToken={attempt.activeSessionToken}
    >
      {tabConflict && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-w-md rounded-xl bg-white p-6 text-slate-900 shadow-2xl">
            <h2 className="text-base font-bold">Multiple Active Session Warning</h2>
            <p className="mt-2 text-xs text-slate-600">
              This examination was opened in another browser tab. Take over control here to continue saving answers.
            </p>
            <button
              type="button"
              onClick={() => void handleTakeover()}
              className="mt-4 w-full rounded bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white"
            >
              Resume Examination in This Tab
            </button>
          </div>
        </div>
      )}

      {attempt.layoutProfile === "npte_fsbpt" && <NpteExamLayout {...workspaceProps} />}
      {attempt.layoutProfile === "dha_prometric" && (
        <DhaPrometricLayout {...workspaceProps} />
      )}
      {attempt.layoutProfile === "doh_pearson_vue" && (
        <DohPearsonVueLayout {...workspaceProps} />
      )}
      {attempt.layoutProfile === "cpte_risr" && <CpteRisrLayout {...workspaceProps} />}
      {attempt.layoutProfile === "apc_case_papers" && (
        <ApcPaperLayout {...workspaceProps} />
      )}
      {attempt.layoutProfile === "mohap_prometric" && (
        <MohapPrometricLayout {...workspaceProps} />
      )}
    </ExamSecurityGuard>
  );
}

export default function ExamAttemptPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#F3F4F6]">
            <Loader2 className="h-8 w-8 animate-spin text-[#1E3A5F]" />
          </div>
        }
      >
        <ExamAttemptClient />
      </Suspense>
    </ProtectedRoute>
  );
}
