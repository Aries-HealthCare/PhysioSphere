"use client";

import React, { useState } from "react";
import { Flag, Lock, ShieldCheck } from "lucide-react";
import { formatClock, type ExamWorkspaceProps } from "./types";

export function NpteExamLayout({
  attempt,
  currentQuestion,
  sectionQuestions,
  answersByQid,
  remainingExamSeconds,
  remainingSectionSeconds,
  currentQuestionElapsedSeconds,
  saveStatus,
  onSelectOption,
  onToggleFlag,
  onJumpToQuestion,
  onNext,
  onPrev,
  onLockSection,
  onSubmitExam,
}: ExamWorkspaceProps) {
  const [showReview, setShowReview] = useState(false);
  const [confirmLock, setConfirmLock] = useState(false);

  const currentSecState = attempt.sectionsState.find(
    (s) => s.sectionIndex === attempt.currentSectionIndex
  );
  const hasNextSection = attempt.sectionsState.some(
    (s) => s.sectionIndex === attempt.currentSectionIndex + 1
  );
  const ans = answersByQid[currentQuestion.questionId];
  const localIdx = sectionQuestions.findIndex(
    (q) => q.questionId === currentQuestion.questionId
  );

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#111827]">
      {/* FSBPT-inspired top header bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-300 bg-[#1E3A5F] px-5 py-2.5 text-white">
        <div className="flex items-center gap-3">
          <span className="font-semibold tracking-wide text-sm">
            NPTE-PT Practice Simulation
          </span>
          <span className="rounded bg-white/15 px-2 py-0.5 text-[11px]">
            PhysioSphere Practice Simulation
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs">
          <span>
            {currentSecState?.title || `Section ${attempt.currentSectionIndex + 1}`}
          </span>
          <span className="font-mono font-semibold">
            Section Time: {formatClock(remainingSectionSeconds)}
          </span>
          <span className="font-mono font-semibold text-amber-200">
            Total Remaining: {formatClock(remainingExamSeconds)}
          </span>
          {attempt.allowQuestionTimerVisibility && (
            <span className="font-mono text-sky-200">
              Item Time: {formatClock(currentQuestionElapsedSeconds)}
            </span>
          )}
          <span className="text-[11px] text-slate-200">
            {saveStatus === "saving"
              ? "Saving…"
              : saveStatus === "saved"
              ? "Saved"
              : saveStatus === "error"
              ? "Sync Retrying"
              : "Synced"}
          </span>
        </div>
      </header>

      {/* Sub-toolbar */}
      <div className="flex items-center justify-between border-b border-slate-300 bg-[#E5E7EB] px-5 py-2 text-xs">
        <span className="font-medium">
          Question {localIdx + 1} of {sectionQuestions.length} (ID: {currentQuestion.questionCode})
        </span>
        <div className="flex items-center gap-2">
          {attempt.allowFlagging && (
            <button
              type="button"
              onClick={() => onToggleFlag(currentQuestion.questionId)}
              className={`inline-flex items-center gap-1.5 rounded border px-3 py-1 font-medium ${
                ans?.isFlagged
                  ? "border-amber-600 bg-amber-100 text-amber-900"
                  : "border-slate-400 bg-white text-slate-700"
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>{ans?.isFlagged ? "Flagged" : "Flag for Review"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowReview((v) => !v)}
            className="rounded border border-slate-400 bg-white px-3 py-1 font-medium text-slate-800"
          >
            {showReview ? "Return to Question" : "Section Review"}
          </button>
        </div>
      </div>

      {/* Main workspace */}
      <main className="mx-auto max-w-5xl px-6 py-8">
        {showReview ? (
          <div className="rounded border border-slate-300 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">
              Section {attempt.currentSectionIndex + 1} Item Review
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {sectionQuestions.map((q, idx) => {
                const qAns = answersByQid[q.questionId];
                const globalIdx = attempt.questions.findIndex(
                  (item) => item.questionId === q.questionId
                );
                return (
                  <button
                    key={q.questionId}
                    type="button"
                    onClick={() => {
                      onJumpToQuestion(globalIdx);
                      setShowReview(false);
                    }}
                    className="flex items-center justify-between rounded border border-slate-300 px-3 py-2 text-xs hover:bg-slate-100"
                  >
                    <span className="font-semibold">Q{idx + 1}</span>
                    <span className="text-slate-600">
                      {qAns?.selectedOptionKey ? qAns.selectedOptionKey : "—"}
                      {qAns?.isFlagged ? " ⚑" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded border border-slate-300 bg-white p-6 shadow-sm">
            {currentQuestion.clinicalCase && (
              <div className="mb-5 rounded border border-slate-300 bg-slate-50 p-4 text-sm">
                <p className="font-semibold text-slate-900">
                  Clinical Exhibit: {currentQuestion.clinicalCase.title}
                </p>
                <p className="mt-1 text-slate-700">
                  {currentQuestion.clinicalCase.clinicalVignette}
                </p>
              </div>
            )}

            <p className="text-base leading-relaxed text-slate-900">
              {currentQuestion.questionText}
            </p>

            <div className="mt-6 space-y-3">
              {currentQuestion.options.map((opt) => {
                const selected = ans?.selectedOptionKey === opt.key;
                return (
                  <label
                    key={opt.key}
                    className={`flex cursor-pointer items-start gap-3 rounded border p-3.5 text-sm ${
                      selected
                        ? "border-[#1E3A5F] bg-blue-50 font-medium"
                        : "border-slate-300 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`npte-${currentQuestion.questionId}`}
                      checked={selected}
                      onChange={() =>
                        onSelectOption(currentQuestion.questionId, opt.key)
                      }
                      className="mt-1 h-4 w-4 accent-[#1E3A5F]"
                    />
                    <span>
                      <strong>{opt.key}.</strong> {opt.text}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Bottom control bar */}
      <footer className="fixed inset-x-0 bottom-0 flex items-center justify-between border-t border-slate-300 bg-[#E5E7EB] px-5 py-3 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!attempt.allowBackNavigation || localIdx <= 0}
            onClick={onPrev}
            className="rounded border border-slate-400 bg-white px-4 py-2 font-semibold text-slate-800 disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={localIdx >= sectionQuestions.length - 1}
            onClick={onNext}
            className="rounded bg-[#1E3A5F] px-4 py-2 font-semibold text-white disabled:opacity-40"
          >
            Next
          </button>
        </div>

        <div className="flex items-center gap-3">
          {hasNextSection ? (
            confirmLock ? (
              <div className="flex items-center gap-2">
                <span className="font-semibold text-rose-700">
                  Lock Section {attempt.currentSectionIndex + 1} permanently?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmLock(false);
                    onLockSection(attempt.currentSectionIndex);
                  }}
                  className="rounded bg-rose-700 px-3 py-1.5 font-semibold text-white"
                >
                  Confirm Section Lock
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmLock(false)}
                  className="rounded border border-slate-400 bg-white px-3 py-1.5"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmLock(true)}
                className="inline-flex items-center gap-1.5 rounded border border-amber-700 bg-amber-100 px-4 py-2 font-semibold text-amber-900"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Submit &amp; Lock Section</span>
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={onSubmitExam}
              className="inline-flex items-center gap-1.5 rounded bg-emerald-700 px-5 py-2 font-semibold text-white"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>End Examination</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
