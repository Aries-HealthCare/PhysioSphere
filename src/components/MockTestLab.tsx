"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Mail,
  MessageCircle,
  RotateCcw,
  Sparkles,
  TrendingUp,
  XCircle,
  Zap,
} from "lucide-react";
import { MOCK_QUESTIONS, scoreMockTest } from "@/data/mockQuestions";
import { buildMailtoUrl, buildWhatsAppUrl } from "@/lib/contact";
import { ClinicalAnatomyVisual } from "@/components/ClinicalAnatomyVisual";
import { LaurelHeading } from "@/components/LuxuryPrimitives";

interface MockTestLabProps {
  activePathwayName: string;
}

type LabPhase = "intro" | "active" | "summary";

const LAB_FEATURES = [
  { icon: ClipboardCheck, label: "Real Exam-Style Questions" },
  { icon: Zap, label: "Instant Feedback" },
  { icon: Brain, label: "Detailed Rationales" },
  { icon: TrendingUp, label: "Build Exam Confidence" },
] as const;

const CLINICAL_DOMAINS = [
  "Musculoskeletal",
  "Neurology",
  "Clinical Safety & Red Flags",
  "Cardiopulmonary",
  "Biomechanics & Gait",
] as const;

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
    setAnswers((prev) => {
      if (prev[currentQuestion.id] !== undefined) return prev;
      return { ...prev, [currentQuestion.id]: optionIndex };
    });
  };

  const handleNext = () => {
    if (currentIndex >= MOCK_QUESTIONS.length - 1) {
      setPhase("summary");
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  };

  const handleStartOrReset = () => {
    setAnswers({});
    setCurrentIndex(0);
    setPhase("active");
  };

  const summary = scoreMockTest(answers);
  const waScoreText = `Hello Dr. Khyati, I scored ${summary.correct}/${summary.total} (${summary.percentage}%) on the PhysioSphere Sample Mock Test Lab and would like full exam prep guidance for ${activePathwayName}.`;

  const activeDomain =
    phase === "active" && currentQuestion ? currentQuestion.domain : "overview";

  return (
    <section
      id="mock-test"
      className="stage-sapphire-dark relative overflow-hidden border-y border-[#E2B765]/25 py-20 text-white sm:py-24"
    >
      {/* Ambient Cyan & Gold Clinical Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-16 h-80 w-80 rounded-full bg-[#38BDF8]/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-12 h-72 w-72 rounded-full bg-[#E2B765]/15 blur-3xl"
      />
      {/* Bottom-Right Luminous Wireframe Globe Horizon Prop */}
      <img
        src="/images/env/mock-right-globe.jpg"
        alt=""
        aria-hidden="true"
        className="env-fade-left pointer-events-none absolute bottom-0 right-0 hidden w-48 select-none object-contain object-right-bottom opacity-85 lg:block xl:w-56"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LaurelHeading
          eyebrow="Interactive Learning Experience"
          prefix="Sample"
          highlight="Mock Test"
          suffix="Lab"
          subtitle="Try an exam-style physiotherapy clinical quiz with instant feedback and evidence-based rationales."
        />

        <div className="mt-12 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* Far-Left Photorealistic Clinical Lab Studio, Stacked PT Volumes & Luminous 3D Spine */}
          <div className="hidden lg:col-span-3 lg:block">
            <div className="relative mx-auto">
              <img
                src="/images/env/mock-left-lab.jpg"
                alt="Physiotherapy clinical anatomy laboratory with luminous 3D spinal column model resting on five core clinical textbooks and stethoscope"
                className="env-fade-oval w-full select-none object-contain"
              />
            </div>
          </div>

          {/* Center-Left Column: 4 Illuminated Feature Badges + 5 Core Clinical Domains */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-3">
            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-1">
              {LAB_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.label}
                    className="glass-sapphire-card flex items-center gap-3 rounded-2xl px-3.5 py-3"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E2B765]/55 bg-[#E2B765]/14 text-[#FFE5A0] shadow-[0_0_16px_rgba(226,183,101,0.22)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-white sm:text-sm">
                      {feat.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Domain Stack Indicator */}
            <div className="glass-obsidian rounded-2xl p-3.5">
              <div className="text-[10px] font-bold tracking-[0.16em] text-[#FFE5A0] uppercase">
                5 Core Clinical Domains
              </div>
              <ul className="mt-2.5 space-y-1.5">
                {CLINICAL_DOMAINS.map((dom, idx) => {
                  const isCurrent =
                    phase === "active" && currentQuestion?.domain === dom;
                  return (
                    <li
                      key={dom}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-all ${
                        isCurrent
                          ? "border-[#38BDF8] bg-[#0284C7]/25 text-white shadow-[0_0_18px_rgba(56,189,248,0.3)]"
                          : "border-[#E2B765]/25 bg-[#071529]/80 text-slate-300"
                      }`}
                    >
                      <span className="truncate">{dom}</span>
                      <span className="font-serif text-[11px] font-bold text-[#FFE5A0]">
                        0{idx + 1}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right Column: Glowing Cyan-Gold Interactive Quiz Console */}
          <div className="glass-obsidian relative flex flex-col justify-between overflow-hidden rounded-3xl border-[#38BDF8]/45 p-6 shadow-[0_26px_70px_-24px_rgba(0,0,0,0.85),0_0_34px_-12px_rgba(56,189,248,0.32)] sm:p-8 lg:col-span-6">
            {phase === "intro" && (
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#E2B765]/50 bg-[#0A1E3A]/85 px-3.5 py-1 text-[11px] font-semibold tracking-[0.15em] text-[#FFE5A0] uppercase">
                    <Sparkles
                      className="h-3.5 w-3.5 text-[#E2B765]"
                      aria-hidden="true"
                    />
                    <span>Interactive Clinical Preview</span>
                  </div>

                  <h3 className="mt-4 font-serif text-2xl font-bold text-white sm:text-3xl">
                    Sample Mock Test — 5 Illustrative Vignettes
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                    Calibrate your clinical reasoning across Musculoskeletal,
                    Neurology, Red Flags, Cardiopulmonary, and Biomechanics
                    domains representative of DHA, DOH, MOH, NPTE, PCE, and APC
                    standards.
                  </p>

                  <div className="mt-6 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                    <div className="sm:col-span-6">
                      <ClinicalAnatomyVisual domain="overview" />
                    </div>
                    <ul className="space-y-3 text-sm text-slate-200 sm:col-span-6">
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]"
                          aria-hidden="true"
                        />
                        <span>
                          Dynamic domain-specific 3D clinical anatomy visual per
                          question
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]"
                          aria-hidden="true"
                        />
                        <span>
                          Instant correct/incorrect verification with concise
                          rationale
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#E2B765]"
                          aria-hidden="true"
                        />
                        <span>
                          Illustrative practice preview — discuss full mock test
                          access after completing
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2B765]/25 pt-5">
                  <button
                    type="button"
                    onClick={handleStartOrReset}
                    className="btn-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
                  >
                    <span>Start Mock Test</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="text-xs text-slate-300">
                    No sign-up required • ~2 minutes
                  </span>
                </div>
              </div>
            )}

            {phase === "active" && currentQuestion && (
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-serif text-lg font-bold text-white">
                        Sample Mock Test
                      </span>
                      <span className="rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/12 px-2.5 py-0.5 text-xs font-semibold text-[#7DD3FC]">
                        Question {currentIndex + 1} of {MOCK_QUESTIONS.length}
                      </span>
                    </div>
                    <span className="rounded-full border border-[#E2B765]/40 bg-[#E2B765]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFE5A0]">
                      {currentQuestion.domain}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#7DD3FC] to-[#E2B765] transition-all duration-300"
                      style={{
                        width: `${((currentIndex + 1) / MOCK_QUESTIONS.length) * 100}%`,
                      }}
                    />
                  </div>

                  {/* Split Anatomy Visual + Vignette & Options */}
                  <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
                    <div className="md:col-span-5">
                      <ClinicalAnatomyVisual domain={activeDomain} />
                    </div>

                    <div className="md:col-span-7">
                      <p className="text-sm font-medium leading-relaxed text-white sm:text-base">
                        {currentQuestion.vignette}
                      </p>

                      <div className="mt-4 space-y-2.5">
                        {currentQuestion.options.map((opt, idx) => {
                          const isSelected = selectedOption === idx;
                          const isCorrectOpt =
                            idx === currentQuestion.correctIndex;
                          let styleClass =
                            "border-white/15 bg-white/5 text-slate-200 hover:border-[#38BDF8]/70 hover:bg-[#0284C7]/15";

                          if (isAnswered) {
                            if (isCorrectOpt) {
                              styleClass =
                                "border-emerald-400/85 bg-emerald-500/20 text-white shadow-[0_0_16px_rgba(16,185,129,0.22)]";
                            } else if (isSelected && !isCorrectOpt) {
                              styleClass =
                                "border-rose-400/85 bg-rose-500/20 text-white";
                            } else {
                              styleClass =
                                "border-white/10 bg-white/[0.03] text-slate-400";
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
                                <span className="font-semibold text-[#FFE5A0]">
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
                    </div>
                  </div>

                  {/* Always-mounted live region for reliable screen-reader feedback */}
                  <div aria-live="polite">
                    {isAnswered && (
                      <div
                        data-testid="mock-rationale"
                        className="mt-5 rounded-xl border border-[#38BDF8]/35 bg-[#0A2240]/90 p-4 text-xs leading-relaxed text-slate-200 sm:text-sm"
                      >
                        <strong className="text-[#7DD3FC]">
                          Clinical Rationale:{" "}
                        </strong>
                        {currentQuestion.rationale}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-4">
                  <div className="flex items-center gap-3">
                    {currentIndex > 0 ? (
                      <button
                        type="button"
                        onClick={handlePrev}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Previous</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPhase("intro")}
                        className="cursor-pointer text-xs font-medium text-slate-400 hover:text-white"
                      >
                        Back to Overview
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!isAnswered}
                    onClick={handleNext}
                    className="btn-gold inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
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
                className="flex h-full flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-semibold tracking-[0.16em] text-[#FFE5A0] uppercase">
                    Illustrative Practice Complete
                  </span>
                  <div className="mt-3 flex items-baseline gap-3">
                    <span className="font-serif text-5xl font-bold text-white">
                      {summary.correct} / {summary.total}
                    </span>
                    <span className="rounded-full bg-[#38BDF8]/18 px-3.5 py-1 text-sm font-semibold text-[#7DD3FC]">
                      {summary.percentage}%
                    </span>
                  </div>
                  <p className="mt-2 font-serif text-xl text-[#FFE5A0]">
                    {summary.readinessLabel}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    Share your sample score with Dr. Khyati M. Shah to discuss
                    structured exam preparation, targeted mock tests, and your
                    custom roadmap for{" "}
                    <strong className="text-white">{activePathwayName}</strong>.
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    Note: This 5-question sample is an illustrative practice
                    preview and does not predict official licensing exam
                    outcomes.
                  </p>
                </div>

                <div className="mt-7 space-y-3 border-t border-white/12 pt-5">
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
                      className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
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
        </div>
      </div>
    </section>
  );
}
