"use client";

import React, { useState } from "react";
import { Flag, Highlighter, StickyNote, Strikethrough } from "lucide-react";
import { formatClock, type ExamWorkspaceProps } from "./types";

export function CpteRisrLayout({
  attempt,
  currentQuestion,
  sectionQuestions,
  answersByQid,
  remainingExamSeconds,
  saveStatus,
  onSelectOption,
  onToggleFlag,
  onToggleEliminate,
  onUpdateNote,
  onToggleHighlight,
  onJumpToQuestion,
  onNext,
  onPrev,
  onSubmitExam,
}: ExamWorkspaceProps) {
  const [showOverview, setShowOverview] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const ans = answersByQid[currentQuestion.questionId];
  const localIdx = sectionQuestions.findIndex(
    (q) => q.questionId === currentQuestion.questionId
  );
  const highlighted = (ans?.highlights || []).includes("vignette");

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* CAPR risr/assess-inspired top bar */}
      <header className="flex items-center justify-between border-b border-slate-300 bg-[#1B365D] px-5 py-2.5 text-white">
        <div className="flex items-center gap-3 text-sm font-semibold">
          <span>CPTE Written Practice Simulation (Written Theory Only)</span>
          <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-normal">
            PhysioSphere Practice Simulation
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="font-mono font-bold">
            {formatClock(remainingExamSeconds)}
          </span>
          <span>{saveStatus === "saving" ? "Saving…" : "Saved"}</span>
          <button
            type="button"
            onClick={() => setShowOverview((v) => !v)}
            className="rounded border border-white/40 px-3 py-1 hover:bg-white/10"
          >
            {showOverview ? "Close Overview" : "Overview"}
          </button>
          <button
            type="button"
            onClick={onSubmitExam}
            className="rounded bg-emerald-600 px-3 py-1 font-semibold text-white"
          >
            Finish
          </button>
        </div>
      </header>

      {/* Three-panel layout: Left Navigator | Centre Persistent Vignette | Right Question & Options */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-12">
        {/* LEFT: Question Navigation */}
        <aside className="border-r border-slate-300 bg-slate-100 p-4 lg:col-span-2">
          <p className="text-xs font-bold text-slate-700 uppercase">
            Questions
          </p>
          <div className="mt-3 grid grid-cols-4 gap-1.5 lg:grid-cols-2">
            {sectionQuestions.map((q, idx) => {
              const qAns = answersByQid[q.questionId];
              const gIdx = attempt.questions.findIndex(
                (x) => x.questionId === q.questionId
              );
              const isCurrent = q.questionId === currentQuestion.questionId;
              return (
                <button
                  key={q.questionId}
                  type="button"
                  onClick={() => onJumpToQuestion(gIdx)}
                  className={`rounded border px-2 py-1.5 text-xs font-semibold ${
                    isCurrent
                      ? "border-[#1B365D] bg-[#1B365D] text-white"
                      : qAns?.selectedOptionKey
                      ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                      : "border-slate-300 bg-white text-slate-700"
                  }`}
                >
                  {idx + 1}
                  {qAns?.isFlagged ? " ⚑" : ""}
                </button>
              );
            })}
          </div>
        </aside>

        {/* CENTRE: Persistent Clinical Vignette */}
        <section className="border-r border-slate-300 bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="text-xs font-bold tracking-wider text-slate-600 uppercase">
              Clinical Vignette / Scenario
            </h2>
            <button
              type="button"
              onClick={() => onToggleHighlight(currentQuestion.questionId, "vignette")}
              className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-xs ${
                highlighted ? "border-amber-500 bg-yellow-200" : "border-slate-300"
              }`}
            >
              <Highlighter className="h-3.5 w-3.5" />
              <span>Highlight</span>
            </button>
          </div>

          <div className={`mt-4 space-y-3 rounded p-3 text-sm ${highlighted ? "bg-yellow-100" : ""}`}>
            {currentQuestion.clinicalCase ? (
              <>
                <p className="font-bold text-slate-900">
                  {currentQuestion.clinicalCase.title}
                </p>
                <p className="text-xs text-slate-600">
                  {currentQuestion.clinicalCase.patientDemographics}
                </p>
                <p className="leading-relaxed">
                  {currentQuestion.clinicalCase.clinicalVignette}
                </p>
                {currentQuestion.clinicalCase.clinicalFindings && (
                  <p className="text-xs text-slate-800">
                    <strong>Findings:</strong>{" "}
                    {currentQuestion.clinicalCase.clinicalFindings}
                  </p>
                )}
                {currentQuestion.clinicalCase.investigations && (
                  <p className="text-xs text-slate-800">
                    <strong>Investigations:</strong>{" "}
                    {currentQuestion.clinicalCase.investigations}
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-slate-600">
                Standalone clinical item — refer to the question stem in the right panel.
              </p>
            )}
          </div>
        </section>

        {/* RIGHT: Question & Answer Options + Notes */}
        <section className="bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2 text-xs">
            <span className="font-semibold">
              Item {localIdx + 1} of {sectionQuestions.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFlag(currentQuestion.questionId)}
                className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 ${
                  ans?.isFlagged ? "border-amber-600 bg-amber-100" : "border-slate-300"
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>Flag</span>
              </button>
              <button
                type="button"
                onClick={() => setShowNotes((n) => !n)}
                className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1"
              >
                <StickyNote className="h-3.5 w-3.5" />
                <span>Notes</span>
              </button>
            </div>
          </div>

          {showOverview ? (
            <div className="mt-4 space-y-2 text-xs">
              <p className="font-bold">Overview</p>
              <p>
                Answered:{" "}
                {
                  sectionQuestions.filter(
                    (q) => answersByQid[q.questionId]?.selectedOptionKey
                  ).length
                }{" "}
                / {sectionQuestions.length}
              </p>
              <p>
                Flagged:{" "}
                {
                  sectionQuestions.filter(
                    (q) => answersByQid[q.questionId]?.isFlagged
                  ).length
                }
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <p className="text-sm font-medium leading-relaxed">
                {currentQuestion.questionText}
              </p>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt) => {
                  const selected = ans?.selectedOptionKey === opt.key;
                  const eliminated = (ans?.eliminatedOptions || []).includes(opt.key);
                  return (
                    <div
                      key={opt.key}
                      className={`flex items-center justify-between gap-2 rounded border p-3 text-sm ${
                        selected ? "border-[#1B365D] bg-blue-50" : "border-slate-300"
                      }`}
                    >
                      <label className="flex flex-1 cursor-pointer items-start gap-2.5">
                        <input
                          type="radio"
                          name={`cpte-${currentQuestion.questionId}`}
                          checked={selected}
                          onChange={() =>
                            onSelectOption(currentQuestion.questionId, opt.key)
                          }
                          className="mt-1 h-4 w-4 accent-[#1B365D]"
                        />
                        <span className={eliminated ? "line-through text-slate-400" : ""}>
                          <strong>{opt.key}.</strong> {opt.text}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleEliminate(currentQuestion.questionId, opt.key)
                        }
                        title="Eliminate option"
                        className="rounded border border-slate-300 p-1 text-slate-600"
                      >
                        <Strikethrough className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {showNotes && (
                <div className="rounded border border-slate-300 bg-slate-50 p-3">
                  <label className="block text-xs font-semibold text-slate-700">
                    Scratchpad Notes
                  </label>
                  <textarea
                    rows={3}
                    value={ans?.noteText || ""}
                    onChange={(e) =>
                      onUpdateNote(currentQuestion.questionId, e.target.value)
                    }
                    className="mt-1 w-full rounded border border-slate-300 bg-white p-2 text-xs"
                  />
                </div>
              )}

              <div className="flex justify-between border-t border-slate-200 pt-4 text-xs">
                <button
                  type="button"
                  disabled={localIdx <= 0}
                  onClick={onPrev}
                  className="rounded border border-slate-300 px-4 py-2 font-semibold disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={localIdx >= sectionQuestions.length - 1}
                  onClick={onNext}
                  className="rounded bg-[#1B365D] px-4 py-2 font-semibold text-white disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
