"use client";

import React, { useState } from "react";
import { Lock } from "lucide-react";
import { formatClock, type ExamWorkspaceProps } from "./types";

export function ApcPaperLayout({
  attempt,
  currentQuestion,
  sectionQuestions,
  answersByQid,
  remainingExamSeconds,
  remainingSectionSeconds,
  saveStatus,
  onSelectOption,
  onJumpToQuestion,
  onNext,
  onPrev,
  onLockSection,
  onSubmitExam,
}: ExamWorkspaceProps) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const currentPaper = attempt.sectionsState.find(
    (s) => s.sectionIndex === attempt.currentSectionIndex
  );
  const hasNextPaper = attempt.sectionsState.some(
    (s) => s.sectionIndex === attempt.currentSectionIndex + 1
  );
  const ans = answersByQid[currentQuestion.questionId];
  const localIdx = sectionQuestions.findIndex(
    (q) => q.questionId === currentQuestion.questionId
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FAFB] text-[#111827]">
      {/* APC Written Assessment Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-300 bg-[#0A3642] px-5 py-2.5 text-white">
        <div className="flex items-center gap-3 text-sm font-semibold">
          <span>APC Written Assessment Practice Simulation (Theory Only)</span>
          <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-normal">
            PhysioSphere Practice Simulation
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span>{currentPaper?.title || `Paper ${attempt.currentSectionIndex + 1}`}</span>
          <span className="font-mono font-bold">
            Paper Timer: {formatClock(remainingSectionSeconds)}
          </span>
          <span className="font-mono text-teal-200">
            Total: {formatClock(remainingExamSeconds)}
          </span>
          <span>{saveStatus === "saving" ? "Saving…" : "Saved"}</span>
        </div>
      </header>

      {/* Split view: Left Persistent Clinical Case | Right Associated Questions */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-12">
        <section className="border-r border-slate-300 bg-white p-6 lg:col-span-6">
          <h2 className="border-b border-slate-200 pb-2 text-xs font-bold tracking-wider text-[#0A3642] uppercase">
            Clinical Case History, Findings &amp; Investigations
          </h2>
          {currentQuestion.clinicalCase ? (
            <div className="mt-4 space-y-3 text-sm">
              <p className="text-base font-bold text-slate-900">
                {currentQuestion.clinicalCase.title}
              </p>
              <p className="text-xs font-medium text-slate-600">
                {currentQuestion.clinicalCase.patientDemographics}
              </p>
              <p className="leading-relaxed">
                {currentQuestion.clinicalCase.clinicalVignette}
              </p>
              {currentQuestion.clinicalCase.clinicalFindings && (
                <div className="rounded border border-slate-200 bg-slate-50 p-3 text-xs">
                  <strong>Clinical Findings:</strong>{" "}
                  {currentQuestion.clinicalCase.clinicalFindings}
                </div>
              )}
              {currentQuestion.clinicalCase.investigations && (
                <div className="rounded border border-slate-200 bg-slate-50 p-3 text-xs">
                  <strong>Investigations:</strong>{" "}
                  {currentQuestion.clinicalCase.investigations}
                </div>
              )}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-600">
              Professional practice / standalone written theory item.
            </p>
          )}
        </section>

        <section className="bg-slate-50 p-6 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-slate-300 pb-2 text-xs">
            <span className="font-semibold">
              Question {localIdx + 1} of {sectionQuestions.length}
            </span>
            <button
              type="button"
              onClick={() => setReviewOpen((v) => !v)}
              className="rounded border border-slate-400 bg-white px-3 py-1 font-medium"
            >
              {reviewOpen ? "Return to Question" : "Review Paper"}
            </button>
          </div>

          {reviewOpen ? (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {sectionQuestions.map((q, idx) => {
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
                    className="rounded border border-slate-300 bg-white p-2 text-xs"
                  >
                    Q{idx + 1} ({answersByQid[q.questionId]?.selectedOptionKey || "—"})
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <p className="text-sm font-medium leading-relaxed text-slate-900">
                {currentQuestion.questionText}
              </p>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt) => {
                  const selected = ans?.selectedOptionKey === opt.key;
                  return (
                    <label
                      key={opt.key}
                      className={`flex cursor-pointer items-start gap-3 rounded border p-3.5 text-sm ${
                        selected
                          ? "border-[#0A3642] bg-teal-50 font-medium"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`apc-${currentQuestion.questionId}`}
                        checked={selected}
                        onChange={() =>
                          onSelectOption(currentQuestion.questionId, opt.key)
                        }
                        className="mt-1 h-4 w-4 accent-[#0A3642]"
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

          <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 pt-4 text-xs">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={localIdx <= 0}
                onClick={onPrev}
                className="rounded border border-slate-400 bg-white px-4 py-2 font-semibold disabled:opacity-40"
              >
                Back
              </button>
              <button
                type="button"
                disabled={localIdx >= sectionQuestions.length - 1}
                onClick={onNext}
                className="rounded bg-[#0A3642] px-4 py-2 font-semibold text-white disabled:opacity-40"
              >
                Next
              </button>
            </div>

            {hasNextPaper ? (
              <button
                type="button"
                onClick={() => onLockSection(attempt.currentSectionIndex)}
                className="inline-flex items-center gap-1.5 rounded bg-amber-700 px-4 py-2 font-semibold text-white"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Complete Paper {attempt.currentSectionIndex + 1}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSubmitExam}
                className="rounded bg-emerald-700 px-5 py-2 font-semibold text-white"
              >
                Complete Assessment
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
