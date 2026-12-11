import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ApcPaperLayout } from "@/components/exams/ApcPaperLayout";
import { CpteRisrLayout } from "@/components/exams/CpteRisrLayout";
import { DhaPrometricLayout } from "@/components/exams/DhaPrometricLayout";
import { DohPearsonVueLayout } from "@/components/exams/DohPearsonVueLayout";
import { MohapPrometricLayout } from "@/components/exams/MohapPrometricLayout";
import { NpteExamLayout } from "@/components/exams/NpteExamLayout";
import type {
  ExamAttemptPayload,
  ExamQuestionItem,
  ExamWorkspaceProps,
} from "@/components/exams/types";

const SAMPLE_QUESTION: ExamQuestionItem = {
  questionId: "q-001",
  questionCode: "Q-TEST-001",
  sectionIndex: 0,
  subject: "Neurology",
  topic: "Post-Stroke Mobility",
  clinicalSystem: "Neuromuscular",
  difficulty: "moderate",
  questionType: "case_based",
  clinicalCase: {
    caseCode: "CASE-1",
    title: "Inpatient Stroke Case",
    patientDemographics: "64M Day 5 post stroke",
    clinicalVignette: "Orthostatic BP drop on initial sitting.",
    clinicalFindings: "Supine 134/82 -> Sitting 104/68",
    investigations: "CT Head left MCA infarct",
    mediaUrls: [],
  },
  questionText: "What is the most appropriate immediate physiotherapy action?",
  options: [
    { key: "A", text: "Return to semi-recumbent position and monitor vitals" },
    { key: "B", text: "Proceed immediately to standing" },
  ],
  mediaUrls: [],
};

function makeProps(
  layoutProfile: ExamAttemptPayload["layoutProfile"]
): ExamWorkspaceProps {
  return {
    attempt: {
      id: "att-1",
      attemptCode: "ATT-1234",
      examCode: "TEST-DIAG-01",
      examCategory: "NPTE",
      layoutProfile,
      mode: "authentic",
      status: "in_progress",
      activeSessionToken: "tok",
      currentSectionIndex: 0,
      currentQuestionIndex: 0,
      sectionsState: [
        {
          sectionIndex: 0,
          title: "Section 1",
          durationSeconds: 900,
          lockOnSubmit: true,
          status: "active",
        },
        {
          sectionIndex: 1,
          title: "Section 2",
          durationSeconds: 900,
          lockOnSubmit: true,
          status: "pending",
        },
      ],
      allowQuestionTimerVisibility: true,
      allowBackNavigation: true,
      allowFlagging: true,
      allowHighlight: true,
      allowElimination: true,
      allowNotes: true,
      questions: [SAMPLE_QUESTION],
    },
    currentQuestion: SAMPLE_QUESTION,
    currentQuestionGlobalIndex: 0,
    sectionQuestions: [SAMPLE_QUESTION],
    answersByQid: {},
    remainingExamSeconds: 850,
    remainingSectionSeconds: 850,
    currentQuestionElapsedSeconds: 12,
    saveStatus: "saved",
    onSelectOption: vi.fn(),
    onToggleFlag: vi.fn(),
    onToggleEliminate: vi.fn(),
    onUpdateNote: vi.fn(),
    onToggleHighlight: vi.fn(),
    onJumpToQuestion: vi.fn(),
    onNext: vi.fn(),
    onPrev: vi.fn(),
    onLockSection: vi.fn(),
    onSubmitExam: vi.fn(),
  };
}

describe("Six Authentic CBT Examination Interfaces", () => {
  it("renders all 6 authentic interfaces with PhysioSphere Practice Simulation badge and distinct controls", () => {
    const cases: Array<[string, React.ReactElement, RegExp]> = [
      ["NPTE", <NpteExamLayout key="npte" {...makeProps("npte_fsbpt")} />, /Submit & Lock Section/i],
      ["DHA", <DhaPrometricLayout key="dha" {...makeProps("dha_prometric")} />, /DHA Prometric Practice Simulation/i],
      ["DOH", <DohPearsonVueLayout key="doh" {...makeProps("doh_pearson_vue")} />, /DOH Abu Dhabi Practice Simulation/i],
      ["CPTE", <CpteRisrLayout key="cpte" {...makeProps("cpte_risr")} />, /Clinical Vignette \/ Scenario/i],
      ["APC", <ApcPaperLayout key="apc" {...makeProps("apc_case_papers")} />, /Clinical Case History, Findings & Investigations/i],
      ["MOHAP", <MohapPrometricLayout key="mohap" {...makeProps("mohap_prometric")} />, /MOHAP UAE Practice Simulation/i],
    ];

    for (const [, ui, marker] of cases) {
      const { unmount } = render(ui);
      expect(screen.getByText("PhysioSphere Practice Simulation")).toBeInTheDocument();
      expect(screen.getByText(marker)).toBeInTheDocument();
      unmount();
    }
  });
});
