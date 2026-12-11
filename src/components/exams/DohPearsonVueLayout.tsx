"use client";

import React, { useState } from "react";
import { Flag, Highlighter, Strikethrough } from "lucide-react";
import { formatClock, type ExamWorkspaceProps } from "./types";

export function DohPearsonVueLayout({
  attempt,
  currentQuestion,
  sectionQuestions,
  answersByQid,
  remainingExamSeconds,
  currentQuestionElapsedSeconds,
  saveStatus,
  onSelectOption,
  onToggleFlag,
  onToggleEliminate,
  onToggleHighlight,
  onJumpToQuestion,
  onNext,
  onPrev,
  onSubmitExam,
}: ExamWorkspaceProps) {
  const [reviewScreen, setReviewScreen] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);

  const ans = answersByQid[currentQuestion.questionId];
  const localIdx = sectionQuestions.findIndex(
    (q) => q.questionId === currentQuestion.questionId
  );
  const highlighted = (ans?.highlights || []).includes("stem");

  return (
    <div className="min-h-screen bg-white text-[#111827]">
      {/* Pearson VUE-inspired blue top strip */}
      <header className="flex items-center justify-between bg-[#005A9C] px-5 py-2.5 text-white">
        <div className="flex items-center gap-3 text-sm font-semibold">
          <span>DOH Abu Dhabi Practice Simulation</span>
          <span className="rounded bg-white/20 px-2 py-0.5 text-[11px] font-normal">
            PhysioSphere Practice Simulation
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="font-mono font-bold">
            Time Remaining: {formatClock(remainingExamSeconds)}
          </span>
          {attempt.allowQuestionTimerVisibility && (
            <span className="font-mono">
              Item: {formatClock(currentQuestionElapsedSeconds)}
            </span>
          )}
          <span>{saveStatus === "saving" ? "Saving…" : "Saved"}</span>
        </div>
      </header>

      {/* Tool strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-[#E6EFF6] px-5 py-2 text-xs">
        <div className="flex items-center gap-2">
          {attempt.allowHighlight && (
            <button
              type="button"
              onClick={() => onToggleHighlight(currentQuestion.questionId, "stem")}
              className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 ${
                highlighted
                  ? "border-amber-500 bg-yellow-200 font-semibold"
                  : "border-slate-400 bg-white"
              }`}
            >
              <Highlighter className="h-3.5 w-3.5" />
              <span>Highlight Stem</span>
            </button>
          )}
          <span className="text-slate-600">
            Click strikethrough icon next to an option to eliminate distractors
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFlag(currentQuestion.questionId)}
            className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 ${
              ans?.isFlagged ? "border-amber-600 bg-amber-100" : "border-slate-400 bg-white"
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>{ans?.isFlagged ? "Flagged" : "Flag for Review"}</span>
          </button>
          <button
            type="button"
            onClick={() => setReviewScreen((s) => !s)}
            className="rounded border border-slate-400 bg-white px-3 py-1 font-medium"
          >
            {reviewScreen ? "Question View" : "Navigator & Review"}
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-6 py-8 pb-24">
        {reviewScreen ? (
          <div className="rounded border border-slate-300 p-6">
            <h2 className="text-sm font-bold">DOH Question Review Navigator</h2>
            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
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
                      setReviewScreen(false);
                    }}
                    className="rounded border border-slate-300 p-2 text-xs hover:bg-slate-100"
                  >
                    Q{idx + 1} · {qAns?.selectedOptionKey || "Unanswered"}
                    {qAns?.isFlagged ? " ⚑" : ""}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <p
              className={`rounded p-3 text-base leading-relaxed ${
                highlighted ? "bg-yellow-100" : ""
              }`}
            >
              <strong>
                {localIdx + 1}.
              </strong>{" "}
              {currentQuestion.questionText}
            </p>

            <div className="space-y-2.5">
              {currentQuestion.options.map((opt) => {
                const selected = ans?.selectedOptionKey === opt.key;
                const eliminated = (ans?.eliminatedOptions || []).includes(opt.key);
                return (
                  <div
                    key={opt.key}
                    className={`flex items-center justify-between gap-3 rounded border p-3 text-sm ${
                      selected
                        ? "border-[#005A9C] bg-sky-50 font-medium"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    <label className="flex flex-1 cursor-pointer items-start gap-3">
                      <input
                        type="radio"
                        name={`doh-${currentQuestion.questionId}`}
                        checked={selected}
                        onChange={() =>
                          onSelectOption(currentQuestion.questionId, opt.key)
                        }
                        className="mt-1 h-4 w-4 accent-[#005A9C]"
                      />
                      <span className={eliminated ? "line-through text-slate-400" : ""}>
                        <strong>{opt.key}.</strong> {opt.text}
                      </span>
                    </label>
                    {attempt.allowElimination && (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleEliminate(currentQuestion.questionId, opt.key)
                        }
                        title="Eliminate option"
                        className="rounded border border-slate-300 p-1 text-slate-600 hover:bg-slate-100"
                      >
                        <Strikethrough className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <footer className="fixed inset-x-0 bottom-0 flex items-center justify-between border-t border-slate-300 bg-[#005A9C] px-5 py-2.5 text-xs text-white">
        <div className="flex gap-2">
          <button
            type="button"
            disabled={localIdx <= 0}
            onClick={onPrev}
            className="rounded bg-white px-4 py-1.5 font-semibold text-[#005A9C] disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={localIdx >= sectionQuestions.length - 1}
            onClick={onNext}
            className="rounded bg-white px-4 py-1.5 font-semibold text-[#005A9C] disabled:opacity-40"
          >
            Next
          </button>
        </div>

        {confirmEnd ? (
          <div className="flex items-center gap-2">
            <span>End DOH Examination?</span>
            <button
              type="button"
              onClick={onSubmitExam}
              className="rounded bg-rose-600 px-3 py-1.5 font-semibold text-white"
            >
              Confirm End Exam
            </button>
            <button
              type="button"
              onClick={() => setConfirmEnd(false)}
              className="rounded border border-white/40 px-3 py-1.5"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmEnd(true)}
            className="rounded border border-white/50 px-4 py-1.5 font-semibold hover:bg-white/10"
          >
            End Exam
          </button>
        )}
      </footer>
    </div>
  );
}
