"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  MessageCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { MOCK_QUESTIONS, scoreMockTest } from "@/data/mockQuestions";
import { buildMailtoUrl, buildWhatsAppUrl } from "@/lib/contact";

interface MockTestLabProps {
  activePathwayName: string;
}

type LabPhase = "intro" | "active" | "summary";

export function MockTestLab({ activePathwayName }: MockTestLabProps) {
  const [phase, setPhase] = useState<LabPhase>("intro");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const currentQuestion = MOCK_QUESTIONS[currentIndex];
  const selectedOption =
    currentQuestion !== undefined ? answers[currentQuestion.id] : undefined;
  const isAnswered = typeof selectedOption === "number";

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion || isAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const handleNext = () => {
    if (currentIndex >= MOCK_QUESTIONS.length - 1) {
      setPhase("summary");
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleStartOrReset = () => {
    setAnswers({});
    setCurrentIndex(0);
    setPhase("active");
  };

  const summary = scoreMockTest(answers);
  const waScoreText = `Hello Dr. Khyati, I scored ${summary.correct}/${summary.total} (${summary.percentage}%) on the PhysioSphere Sample Mock Test Lab and would like full exam prep guidance for ${activePathwayName}.`;

  return (
    <div
      id="mock-test"
      className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E5C16C]/30 bg-gradient-to-br from-[#061224] via-[#091A34] to-[#050D1A] p-6 text-white shadow-[0_24px_60px_-24px_rgba(5,13,26,0.75)] sm:p-8"
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#38BDF8]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 left-8 h-44 w-44 rounded-full bg-[#E5C16C]/12 blur-3xl"
      />

      {phase === "intro" && (
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#7DD3FC] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive Clinical Preview</span>
            </div>

            <h2 className="mt-4 font-serif text-2xl font-bold text-white sm:text-3xl">
              Sample Mock Test Lab
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Experience real physiotherapy licensure reasoning with 5
              illustrative high-yield clinical vignettes—instant feedback and
              evidence-based rationales included.
            </p>

            {/* Glowing Clinical Visual + Highlights */}
            <div className="mt-6 grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
              <div className="relative flex items-center justify-center rounded-2xl border border-[#38BDF8]/25 bg-[#050D1A]/70 p-4 sm:col-span-5">
                <svg
                  viewBox="0 0 120 140"
                  className="h-32 w-28 drop-shadow-[0_0_18px_rgba(56,189,248,0.45)]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="neuro-spine" x1="0" y1="0" x2="0" y2="140">
                      <stop offset="0%" stopColor="#7DD3FC" />
                      <stop offset="55%" stopColor="#38BDF8" />
                      <stop offset="100%" stopColor="#E5C16C" />
                    </linearGradient>
                  </defs>
                  {/* Stylized glowing spine & neuro pathway motif */}
                  <circle cx="60" cy="24" r="14" stroke="url(#neuro-spine)" strokeWidth="1.6" fill="#38BDF8" fillOpacity="0.12" />
                  <path d="M60 38 V126" stroke="url(#neuro-spine)" strokeWidth="2.4" strokeDasharray="4 4" />
                  {[48, 62, 76, 90, 104, 118].map((y, idx) => (
                    <g key={y}>
                      <rect
                        x={48 - (idx % 2) * 2}
                        y={y - 3}
                        width={24 + (idx % 2) * 4}
                        height="6"
                        rx="3"
                        fill="#38BDF8"
                        fillOpacity={0.28 + idx * 0.08}
                        stroke="#7DD3FC"
                        strokeOpacity="0.7"
                        strokeWidth="0.9"
                      />
                      <path
                        d={`M${48 - (idx % 2) * 2} ${y} C30 ${y + 4}, 24 ${y + 10}, 18 ${y + 12}`}
                        stroke="#38BDF8"
                        strokeOpacity="0.35"
                        strokeWidth="1"
                        fill="none"
                      />
                      <path
                        d={`M${72 + (idx % 2) * 2} ${y} C90 ${y + 4}, 96 ${y + 10}, 102 ${y + 12}`}
                        stroke="#E5C16C"
                        strokeOpacity="0.4"
                        strokeWidth="1"
                        fill="none"
                      />
                    </g>
                  ))}
                  <circle cx="60" cy="76" r="5" fill="#F5DF9E" />
                </svg>
              </div>

              <ul className="space-y-3 text-sm text-slate-200 sm:col-span-7">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                  <span>Exam-style clinical vignettes across 5 core domains</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                  <span>MSK, Neurology, Red Flags, Cardiopulmonary &amp; Gait</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E5C16C]" aria-hidden="true" />
                  <span>Instant clinical rationale &amp; readiness score</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={handleStartOrReset}
              className="btn-cerulean inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              <span>Start Mock Test</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="text-xs text-slate-400">
              No sign-up required • ~2 mins
            </span>
          </div>
        </div>
      )}

      {phase === "active" && currentQuestion && (
        <div className="relative z-10 flex h-full flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold tracking-wider text-[#7DD3FC] uppercase">
                Question {currentIndex + 1} of {MOCK_QUESTIONS.length} •{" "}
                {currentQuestion.domain}
              </span>
              <span className="rounded-full border border-[#E5C16C]/35 bg-[#E5C16C]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#F5DF9E]">
                Sample Preview
              </span>
            </div>

            {/* Progress Bar */}
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#E5C16C] transition-all duration-300"
                style={{
                  width: `${((currentIndex + 1) / MOCK_QUESTIONS.length) * 100}%`,
                }}
              />
            </div>

            <p className="mt-5 text-sm font-medium leading-relaxed text-white sm:text-base">
              {currentQuestion.vignette}
            </p>

            <div className="mt-4 space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;
                let styleClass =
                  "border-white/15 bg-white/5 text-slate-200 hover:border-[#38BDF8]/60 hover:bg-white/10";

                if (isAnswered) {
                  if (isCorrectOpt) {
                    styleClass =
                      "border-emerald-400/80 bg-emerald-500/18 text-white";
                  } else if (isSelected && !isCorrectOpt) {
                    styleClass = "border-rose-400/80 bg-rose-500/18 text-white";
                  } else {
                    styleClass = "border-white/10 bg-white/[0.03] text-slate-400";
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all disabled:cursor-default ${styleClass}`}
                  >
                    <span className="flex items-start gap-2.5">
                      <span className="font-semibold text-[#F5DF9E]">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span>{opt}</span>
                    </span>
                    {isAnswered && isCorrectOpt && (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                    )}
                    {isAnswered && isSelected && !isCorrectOpt && (
                      <XCircle
                        className="h-4 w-4 shrink-0 text-rose-400"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div
                data-testid="mock-rationale"
                aria-live="polite"
                className="mt-4 rounded-xl border border-[#38BDF8]/30 bg-[#0B2340]/80 p-3.5 text-xs leading-relaxed text-slate-200 sm:text-sm"
              >
                <strong className="text-[#7DD3FC]">Clinical Rationale: </strong>
                {currentQuestion.rationale}
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => setPhase("intro")}
              className="cursor-pointer text-xs font-medium text-slate-400 hover:text-white"
            >
              Back to Overview
            </button>
            <button
              type="button"
              disabled={!isAnswered}
              onClick={handleNext}
              className="btn-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
            >
              <span>
                {currentIndex === MOCK_QUESTIONS.length - 1
                  ? "View Score Summary"
                  : "Next Question"}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {phase === "summary" && (
        <div
          data-testid="mock-score-summary"
          aria-live="polite"
          className="relative z-10 flex h-full flex-col justify-between"
        >
          <div>
            <span className="text-xs font-semibold tracking-[0.14em] text-[#F5DF9E] uppercase">
              Sample Assessment Complete
            </span>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-serif text-5xl font-bold text-white">
                {summary.correct} / {summary.total}
              </span>
              <span className="rounded-full bg-[#38BDF8]/15 px-3 py-1 text-sm font-semibold text-[#7DD3FC]">
                {summary.percentage}%
              </span>
            </div>
            <p className="mt-2 font-serif text-lg text-[#F5DF9E]">
              {summary.readinessLabel}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Most candidates struggle not from a lack of knowledge, but from
              exam strategy and structured mock-test calibration. Share your
              result with Dr. Khyati M. Shah to unlock full mock test access and
              a custom study plan for{" "}
              <strong className="text-white">{activePathwayName}</strong>.
            </p>
          </div>

          <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={buildWhatsAppUrl(waScoreText)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-emerald inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Discuss Score on WhatsApp</span>
              </a>
              <a
                href={buildMailtoUrl(
                  `PhysioSphere Sample Mock Test Result (${summary.correct}/${summary.total})`,
                  waScoreText
                )}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E5C16C]/45 bg-[#E5C16C]/10 px-5 py-3 text-sm font-semibold text-[#F5DF9E] hover:bg-[#E5C16C]/20"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Email Result</span>
              </a>
            </div>

            <button
              type="button"
              onClick={handleStartOrReset}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retake Sample Test</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
