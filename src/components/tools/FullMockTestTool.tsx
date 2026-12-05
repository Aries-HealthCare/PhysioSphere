"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { MOCK_QUESTIONS, type MockQuestion } from "@/data/mockQuestions";
import { buildWhatsAppUrl } from "@/lib/contact";
import { trackEvent } from "@/lib/analytics";

const EXTRA_ORIGINAL_QUESTIONS: MockQuestion[] = [
  {
    id: "q6-neuro-sci",
    domain: "Neurology",
    vignette:
      "A 29-year-old male with a T4 complete spinal cord injury suddenly develops a pounding headache, flushed face, profuse sweating above the lesion, and a blood pressure of 196/112 mmHg during mat mobility training. What is the physiotherapist's IMMEDIATE first action?",
    options: [
      "Lay the patient completely flat in supine to reduce cardiac workload",
      "Sit the patient upright immediately, loosen tight clothing, and check for kinks in the urinary catheter while summoning urgent medical help",
      "Perform brisk passive lower-extremity stretching to relieve spasticity",
      "Apply an ice pack to the cervical spine and re-check blood pressure in 15 minutes",
    ],
    correctIndex: 1,
    rationale:
      "These classic signs indicate autonomic dysreflexia—a medical emergency in SCI patients at or above T6. Sitting the patient upright immediately uses orthostatic hypotension to lower blood pressure while removing noxious triggers (most commonly an obstructed bladder catheter or tight garments) and alerting medical staff.",
  },
  {
    id: "q7-msk-shoulder",
    domain: "Musculoskeletal",
    vignette:
      "A 56-year-old woman with type 2 diabetes reports a 5-month history of progressive shoulder stiffness and night pain. Examination shows equal limitation of BOTH active and passive external rotation (15°) and abduction (75°), with normal rotator cuff strength in neutral. Which condition best fits this presentation?",
    options: [
      "Full-thickness supraspinatus tendon tear",
      "Adhesive capsulitis (frozen shoulder)",
      "Subacromial impingement syndrome without capsular restriction",
      "Acute anterior glenohumeral dislocation",
    ],
    correctIndex: 1,
    rationale:
      "Adhesive capsulitis classically presents with a capsular pattern (external rotation most limited, followed by abduction and internal rotation) affecting BOTH active and passive ROM equally, and has a well-documented association with diabetes mellitus.",
  },
  {
    id: "q8-cardio-copd",
    domain: "Cardiopulmonary",
    vignette:
      "During a 6-minute walk test in outpatient pulmonary rehabilitation, a patient with moderate COPD begins showing marked dyspnea and accessory muscle recruitment. Which breathing strategy is MOST appropriate to teach immediately to reduce air trapping and slow respiratory rate?",
    options: [
      "Rapid shallow nasal breathing",
      "Pursed-lip breathing with a prolonged controlled exhalation",
      "Maximal breath-holding for 15 seconds after inspiration",
      "Forced rapid coughing every 10 seconds while walking",
    ],
    correctIndex: 1,
    rationale:
      "Pursed-lip breathing generates gentle positive end-expiratory pressure (PEEP) within the airways, preventing early small-airway collapse, decreasing air trapping, slowing respiratory rate, and improving dyspnea control in COPD.",
  },
  {
    id: "q9-electro-contra",
    domain: "Biomechanics",
    vignette:
      "A 68-year-old patient with a demand cardiac pacemaker is referred for chronic low back pain and left shoulder osteoarthritis. Which intervention is ABSOLUTELY contraindicated?",
    options: [
      "Supervised core stabilization and progressive aerobic walking",
      "Shortwave diathermy (SWD) over the thoracolumbar or shoulder region",
      "Gentle active-assisted glenohumeral range-of-motion exercises",
      "Postural education and ergonomic pacing strategies",
    ],
    correctIndex: 1,
    rationale:
      "Shortwave diathermy produces deep electromagnetic fields that can interfere with implanted cardiac pacemakers and cause dangerous lead heating, making it an absolute contraindication.",
  },
  {
    id: "q10-redflag-cauda",
    domain: "Red Flags",
    vignette:
      "A 42-year-old office worker with a central L4–L5 disc herniation reports new-onset saddle anesthesia, bilateral lower-limb progressive weakness, and difficulty initiating urination since last night. What is the ONLY appropriate clinical action?",
    options: [
      "Initiate mechanical lumbar traction to decompress the disc space",
      "Prescribe gentle McKenzie extension exercises and reassess in 48 hours",
      "Stop physiotherapy immediately and arrange urgent emergency medical/neurosurgical referral",
      "Apply lumbar interferential therapy for acute analgesia",
    ],
    correctIndex: 2,
    rationale:
      "Saddle anesthesia, bladder dysfunction, and progressive bilateral neurological deficit are classic red flags of Cauda Equina Syndrome—a surgical emergency requiring immediate emergency medical referral rather than physiotherapy treatment.",
  },
];

const FULL_BANK: MockQuestion[] = [...MOCK_QUESTIONS, ...EXTRA_ORIGINAL_QUESTIONS];

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function FullMockTestTool() {
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(12 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!timerRunning || finished) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, finished]);

  const startExam = () => {
    setStarted(true);
    setFinished(false);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(12 * 60);
    setTimerRunning(true);
    trackEvent("mock_test_start", { label: "10_question_mock_lab" });
  };

  const selectOption = (optIdx: number) => {
    if (answers[currentIdx] !== undefined || finished) return;
    const next = { ...answers, [currentIdx]: optIdx };
    setAnswers(next);
  };

  const completeExam = () => {
    setFinished(true);
    setTimerRunning(false);
    const totalScore = FULL_BANK.reduce(
      (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
      0
    );
    const pct = Math.round((totalScore / FULL_BANK.length) * 100);
    trackEvent("mock_test_complete", {
      score_band: pct >= 80 ? "80_plus" : pct >= 60 ? "60_to_79" : "under_60",
      label: "10_question_mock_lab",
    });
  };

  const currentQ = FULL_BANK[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const totalScore = FULL_BANK.reduce(
    (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
    0
  );

  if (!started) {
    return (
      <div className="rounded-3xl border border-[#E2B765]/40 bg-[#07152B]/92 p-6 shadow-2xl sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-200">
          Original Practice Bank • 10 Clinical Vignettes • 12-Minute Timed Mode
        </span>
        <h2 className="mt-4 font-serif text-2xl font-bold text-white sm:text-3xl">
          International Physiotherapy Practice Mock Test (DHA • DOH • MOH • NPTE • CPTE • APC)
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Test your applied clinical reasoning across Musculoskeletal, Neurology, Cardiopulmonary,
          Red Flag Triage, and Modality Safety. All 10 vignettes are original educational items
          authored for diagnostic self-assessment—never copied or leaked exam content.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: "10 Items", v: "Clinical Vignettes" },
            { k: "12 Min", v: "Optional Countdown" },
            { k: "Instant", v: "Evidence Rationales" },
            { k: "Domain Map", v: "Weak-Area Report" },
          ].map((stat) => (
            <div
              key={stat.k}
              className="rounded-2xl border border-white/10 bg-[#040E1E] p-4 text-center"
            >
              <p className="font-serif text-xl font-bold text-[#FFE5A0]">{stat.k}</p>
              <p className="mt-1 text-xs text-slate-400">{stat.v}</p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={startExam}
          className="btn-gold mt-7 inline-flex cursor-pointer items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          <span>Start 10-Question Practice Mock Test</span>
        </button>
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((totalScore / FULL_BANK.length) * 100);
    const domainStats = Array.from(new Set(FULL_BANK.map((q) => q.domain))).map(
      (domain) => {
        const qs = FULL_BANK.map((q, idx) => ({ q, idx })).filter(
          (item) => item.q.domain === domain
        );
        const right = qs.filter(
          (item) => answers[item.idx] === item.q.correctIndex
        ).length;
        return { domain, right, total: qs.length };
      }
    );

    const waResultUrl = buildWhatsAppUrl(
      `Hello PhysioSphere, I scored ${totalScore}/${FULL_BANK.length} (${pct}%) on the online Physiotherapy Practice Mock Test. I would like 1-on-1 exam coaching guidance and full mock test details.`
    );

    return (
      <div className="rounded-3xl border border-[#E2B765]/45 bg-[#07152B]/95 p-6 shadow-2xl sm:p-10">
        <p className="text-xs font-bold tracking-[0.18em] text-[#FFE5A0] uppercase">
          Practice Assessment Summary
        </p>
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="font-serif text-3xl font-bold text-white">
            Your Score: {totalScore} / {FULL_BANK.length} ({pct}%)
          </h2>
          <span className="rounded-full border border-sky-400/40 bg-sky-500/15 px-3.5 py-1 text-xs font-semibold text-sky-200">
            {pct >= 80
              ? "Strong Clinical Readiness Foundation"
              : pct >= 60
              ? "Solid Base — Focus on Targeted Vignette Drills"
              : "Foundational Review & Mentorship Recommended"}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {domainStats.map((d) => (
            <div
              key={d.domain}
              className="rounded-2xl border border-white/10 bg-[#040E1E] p-4"
            >
              <p className="text-xs font-semibold text-slate-400">{d.domain}</p>
              <p className="mt-1 font-serif text-xl font-bold text-white">
                {d.right} / {d.total}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={waResultUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("whatsapp_click", {
                label: "mock_test_result_wa",
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#2AD369] to-[#1DA952] px-5 py-3 text-sm font-semibold text-white"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Review My Score with a Mentor on WhatsApp</span>
          </a>
          <Link
            href="/free-physiotherapy-career-evaluation/"
            className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
          >
            <span>Book Free Profile Evaluation</span>
          </Link>
          <button
            type="button"
            onClick={startExam}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:border-[#E2B765]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Retake Mock Test</span>
          </button>
        </div>
      </div>
    );
  }

  const picked = answers[currentIdx];
  const isLocked = picked !== undefined;

  return (
    <div className="rounded-3xl border border-[#E2B765]/40 bg-[#07152B]/95 p-6 shadow-2xl sm:p-8">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="rounded-full border border-[#E2B765]/50 bg-[#E2B765]/15 px-3 py-1 text-xs font-semibold text-[#FFE5A0]">
            Question {currentIdx + 1} / {FULL_BANK.length}
          </span>
          <span className="rounded-full border border-sky-400/35 bg-sky-500/10 px-3 py-1 text-xs text-sky-200">
            {currentQ.domain}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#040E1E] px-3 py-1.5 font-mono text-xs text-white">
            <Clock className="h-3.5 w-3.5 text-[#E2B765]" aria-hidden="true" />
            <span>{formatTimer(secondsLeft)}</span>
          </span>
          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            aria-label={timerRunning ? "Pause timer" : "Resume timer"}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:border-[#E2B765]"
          >
            {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Question Navigator */}
      <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Question Navigation">
        {FULL_BANK.map((q, idx) => {
          const ans = answers[idx];
          const active = idx === currentIdx;
          const style =
            ans === undefined
              ? active
                ? "border-[#E2B765] bg-[#E2B765]/20 text-[#FFE5A0]"
                : "border-white/15 bg-[#040E1E] text-slate-400"
              : ans === q.correctIndex
              ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
              : "border-rose-400/60 bg-rose-500/20 text-rose-200";
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`h-8 w-8 cursor-pointer rounded-lg border text-xs font-bold transition-all ${style}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Vignette */}
      <h3 className="mt-6 font-serif text-lg font-semibold leading-relaxed text-white sm:text-xl">
        {currentQ.vignette}
      </h3>

      {/* Options */}
      <div className="mt-5 space-y-3">
        {currentQ.options.map((opt, idx) => {
          const isSelected = picked === idx;
          const isCorrect = idx === currentQ.correctIndex;
          let cls =
            "border-white/15 bg-[#040E1E] text-slate-200 hover:border-[#E2B765]/60";
          if (isLocked) {
            if (isCorrect) {
              cls = "border-emerald-400/70 bg-emerald-950/50 text-emerald-100";
            } else if (isSelected) {
              cls = "border-rose-400/70 bg-rose-950/50 text-rose-100";
            } else {
              cls = "border-white/10 bg-[#040E1E]/60 text-slate-400";
            }
          }

          return (
            <button
              key={opt}
              type="button"
              disabled={isLocked}
              onClick={() => selectOption(idx)}
              className={`flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left text-sm transition-all disabled:cursor-default ${cls}`}
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                {String.fromCharCode(65 + idx)}
              </span>
              <span className="flex-1 leading-relaxed">{opt}</span>
              {isLocked && isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
              ) : null}
              {isLocked && isSelected && !isCorrect ? (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {isLocked ? (
        <div className="mt-5 rounded-2xl border border-sky-400/35 bg-sky-950/35 p-4 text-sm leading-relaxed text-sky-100">
          <p className="text-xs font-bold tracking-wider text-sky-300 uppercase">
            Clinical Rationale
          </p>
          <p className="mt-1.5">{currentQ.rationale}</p>
        </div>
      ) : null}

      {/* Navigation Controls */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
        <button
          type="button"
          disabled={currentIdx === 0}
          onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          className="cursor-pointer rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 disabled:opacity-40"
        >
          ← Previous
        </button>

        <div className="flex items-center gap-2.5">
          {currentIdx < FULL_BANK.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => i + 1)}
              className="btn-gold cursor-pointer rounded-xl px-5 py-2.5 text-xs font-semibold"
            >
              Next Question →
            </button>
          ) : null}
          {answeredCount === FULL_BANK.length || currentIdx === FULL_BANK.length - 1 ? (
            <button
              type="button"
              onClick={completeExam}
              className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              Finish &amp; View Score ({answeredCount}/{FULL_BANK.length})
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
