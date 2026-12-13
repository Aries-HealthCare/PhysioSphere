export interface ExamQuestionItem {
  questionId: string;
  questionCode: string;
  sectionIndex: number;
  subject: string;
  topic: string;
  clinicalSystem: string;
  difficulty: string;
  questionType: string;
  clinicalCase: {
    caseCode: string;
    title: string;
    patientDemographics: string;
    clinicalVignette: string;
    clinicalFindings: string;
    investigations: string;
    mediaUrls: string[];
  } | null;
  questionText: string;
  options: { key: string; text: string }[];
  mediaUrls: string[];
}

export interface AttemptAnswerState {
  questionId: string;
  sectionIndex: number;
  selectedOptionKey: string | null;
  isFlagged: boolean;
  eliminatedOptions: string[];
  highlights: string[];
  noteText: string;
  cumulativeQuestionTimeMs: number;
}

export interface AttemptSectionState {
  sectionIndex: number;
  title: string;
  durationSeconds: number;
  lockOnSubmit: boolean;
  status: "pending" | "active" | "locked";
}

export interface ExamAttemptPayload {
  id: string;
  attemptCode: string;
  studentId?: string;
  examCode: string;
  examCategory: string;
  layoutProfile:
    | "npte_fsbpt"
    | "dha_prometric"
    | "doh_pearson_vue"
    | "cpte_risr"
    | "apc_case_papers"
    | "mohap_prometric";
  mode: "authentic" | "training";
  status: "in_progress" | "submitted" | "timed_out";
  activeSessionToken: string;
  currentSectionIndex: number;
  currentQuestionIndex: number;
  sectionsState: AttemptSectionState[];
  allowQuestionTimerVisibility: boolean;
  allowBackNavigation: boolean;
  allowFlagging: boolean;
  allowHighlight: boolean;
  allowElimination: boolean;
  allowNotes: boolean;
  questions: ExamQuestionItem[];
}

export interface ExamWorkspaceProps {
  attempt: ExamAttemptPayload;
  currentQuestion: ExamQuestionItem;
  currentQuestionGlobalIndex: number;
  sectionQuestions: ExamQuestionItem[];
  answersByQid: Record<string, AttemptAnswerState>;
  remainingExamSeconds: number;
  remainingSectionSeconds: number;
  currentQuestionElapsedSeconds: number;
  saveStatus: "idle" | "saving" | "saved" | "error";
  onSelectOption: (questionId: string, optionKey: string) => void;
  onToggleFlag: (questionId: string) => void;
  onToggleEliminate: (questionId: string, optionKey: string) => void;
  onUpdateNote: (questionId: string, noteText: string) => void;
  onToggleHighlight: (questionId: string, phrase: string) => void;
  onJumpToQuestion: (globalIndex: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onLockSection: (sectionIndex: number) => void;
  onSubmitExam: () => void;
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
