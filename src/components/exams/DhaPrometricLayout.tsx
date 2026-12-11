"use client";

import React, { useState } from "react";
import { Flag } from "lucide-react";
import { formatClock, type ExamWorkspaceProps } from "./types";

export function DhaPrometricLayout({
  attempt,
  currentQuestion,
  sectionQuestions,
  answersByQid,
  remainingExamSeconds,
  currentQuestionElapsedSeconds,
  saveStatus,
  onSelectOption,
  onToggleFlag,
  onJumpToQuestion,
  onNext,
  onPrev,
  onSubmitExam,
}: ExamWorkspaceProps) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const ans = answersByQid[currentQuestion.questionId];
  const localIdx = sectionQuestions.findIndex(
    (q) => q.questionId === currentQuestion.questionId
  );

  return (
    <div className="min-h-screen bg-[#ECEFF4] text-[#1F2937]">
      {/* Prometric-style minimal toolbar */}
      <header className="flex items-center justify-between border-b border-slate-400 bg-[#0F2C59] px-5 py-2.5 text-white">
        <div className="flex items-center gap-3 text-sm font-semibold">
          <span>DHA Prometric Practice Simulation</span>
          <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-normal">
            PhysioSphere Practice Simulation
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="font-mono font-bold">
            Time Remaining: {formatClock(remainingExamSeconds)}
          </span>
          {attempt.allowQuestionTimerVisibility && (
            <span className="font-mono text-sky-200">
              Q Time: {formatClock(currentQuestionElapsedSeconds)}
            </span>
          )}
          <span className="text-[11px] text-slate-200">
            {saveStatus === "saving" ? "Saving…" : "Saved"}
          </span>
        </div>
      </header>

      <div className="flex items-center justify-between border-b border-slate-300 bg-[#DCE3EC] px-5 py-2 text-xs">
        <span className="font-semibold">
          Item {localIdx + 1} of {sectionQuestions.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFlag(currentQuestion.questionId)}
            className={`inline-flex items-center gap-1 rounded border px-3 py-1 font-medium ${
              ans?.isFlagged
                ? "border-amber-600 bg-amber-100 text-amber-900"
                : "border-slate-400 bg-white text-slate-800"
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>{ans?.isFlagged ? "Flagged" : "Flag"}</span>
          </button>
          <button
            type="button"
            onClick={() => setReviewOpen((o) => !o)}
            className="rounded border border-slate-400 bg-white px-3 py-1 font-medium"
          >
            {reviewOpen ? "Back to Item" : "Review Grid"}
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-4xl px-6 py-8 pb-24">
        {reviewOpen ? (
          <div className="rounded border border-slate-300 bg-white p-6">
            <h2 className="text-sm font-bold">Examination Review</h2>
            <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
              {sectionQuestions.map((q, idx) => {
                const qAns = answersByQid[q.questionId];
                const gIdx = attempt.questions.findIndex(
                  (x) => x.questionId === q.questionId
                );
                return (
                  <button
                    key={q.questionId}
                    type="button"
                    onClick={() => {
                      onJumpToQuestion(gIdx);
                      setReviewOpen(false);
                    }}
                    className="rounded border border-slate-300 p-2 text-xs hover:bg-slate-100"
                  >
                    #{idx + 1} {qAns?.selectedOptionKey ? `(${qAns.selectedOptionKey})` : "(—)"}
                    {qAns?.isFlagged ? " ⚑" : ""}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded border border-slate-300 bg-white p-6">
            <p className="text-base leading-relaxed">{currentQuestion.questionText}</p>
            <div className="mt-5 space-y-2.5">
              {currentQuestion.options.map((opt) => {
                const checked = ans?.selectedOptionKey === opt.key;
                return (
                  <label
                    key={opt.key}
                    className={`flex cursor-pointer items-start gap-3 rounded border p-3 text-sm ${
                      checked
                        ? "border-[#0F2C59] bg-blue-50 font-medium"
                        : "border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`dha-${currentQuestion.questionId}`}
                      checked={checked}
                      onChange={() =>
                        onSelectOption(currentQuestion.questionId, opt.key)
                      }
                      className="mt-1 h-4 w-4 accent-[#0F2C59]"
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

      <footer className="fixed inset-x-0 bottom-0 flex items-center justify-between border-t border-slate-300 bg-[#DCE3EC] px-5 py-3 text-xs">
        <div className="flex gap-2">
          <button
            type="button"
            disabled={localIdx <= 0}
            onClick={onPrev}
            className="rounded border border-slate-400 bg-white px-4 py-2 font-semibold disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={localIdx >= sectionQuestions.length - 1}
            onClick={onNext}
            className="rounded bg-[#0F2C59] px-4 py-2 font-semibold text-white disabled:opacity-40"
          >
            Next
          </button>
        </div>

        {confirmFinish ? (
          <div className="flex items-center gap-2">
            <span className="font-semibold text-rose-700">Confirm final submission?</span>
            <button
              type="button"
              onClick={onSubmitExam}
              className="rounded bg-rose-700 px-3 py-1.5 font-semibold text-white"
            >
              Submit Examination
            </button>
            <button
              type="button"
              onClick={() => setConfirmFinish(false)}
              className="rounded border border-slate-400 bg-white px-3 py-1.5"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmFinish(true)}
            className="rounded bg-emerald-700 px-5 py-2 font-semibold text-white"
          >
            Finish Examination
          </button>
        )}
      </footer>
    </div>
  );
}
