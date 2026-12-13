"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardList,
  Database,
  Eye,
  FileSpreadsheet,
  Layers,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { apiClient, ApiClientError } from "@/lib/apiClient";

const MOODLE_EXAM_CATS = ["NPTE", "CPTE_WRITTEN", "APC_WRITTEN", "DHA", "DOH", "MOHAP"] as const;
const EXAM_CATEGORY_DEFAULT_COUNTRY: Record<string, string> = {
  NPTE: "US",
  CPTE_WRITTEN: "CA",
  APC_WRITTEN: "AU",
  DHA: "AE",
  DOH: "AE",
  MOHAP: "AE",
};
const LAYOUT_PROFILES = [
  "npte_fsbpt",
  "cpte_risr",
  "apc_case_papers",
  "dha_prometric",
  "coru_case_assessment",
] as const;

interface MoodleImportReport {
  dryRun: boolean;
  format: string;
  summary: {
    totalParsed: number;
    importedCount: number;
    duplicateCount: number;
    errorCount: number;
  };
  imported: { questionCode: string; subject: string; topic: string; approvalStatus: string; warnings: string[] }[];
  skippedDuplicates: { questionCode: string; existingCode: string }[];
  errors: { index: number; reason: string; snippet: string }[];
}

interface QuestionOption {
  key: string;
  text: string;
}

interface QuestionItem {
  _id: string;
  questionCode: string;
  questionText?: string;
  options?: QuestionOption[];
  correctOptionKey?: string;
  correctRationale?: string;
  subject: string;
  topic: string;
  clinicalSystem?: string;
  countryCode?: string;
  difficulty: string;
  questionType?: string;
  mediaUrls?: string[];
  approvalStatus: string;
  examCategories: string[];
  clinicalCase?: {
    _id: string;
    caseCode: string;
    title: string;
    patientDemographics?: string;
    clinicalVignette?: string;
  } | null;
}

interface QuestionBankListResponse {
  questions: QuestionItem[];
  total?: number;
  approvedTotal?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

interface InspectedExamSection {
  sectionIndex: number;
  title: string;
  durationSeconds: number;
  lockOnSubmit?: boolean;
  breakAfterSeconds?: number;
  questionIds: string[];
  questions: QuestionItem[];
}

interface InspectedExamDetailResponse {
  examination: ExamItem & {
    internalBenchmarkPercent?: number;
    allowBackNavigation?: boolean;
    allowFlagging?: boolean;
    allowElimination?: boolean;
    allowQuestionTimerVisibility?: boolean;
    allowNotes?: boolean;
  };
  sections: InspectedExamSection[];
}

interface ClinicalCaseItem {
  _id: string;
  caseCode: string;
  examCategory: string;
  title: string;
  patientDemographics?: string;
  clinicalVignette?: string;
  approvalStatus: string;
}

interface ExamItem {
  _id: string;
  examCode: string;
  title: string;
  examCategory: string;
  countryCode?: string;
  bucket?: number;
  difficultyTier?: string;
  validityDays?: number;
  totalQuestions?: number;
  totalDurationSeconds?: number;
  prices?: { currency: string; amountMinorUnits: number }[];
  layoutProfile: string;
  mode: string;
  status: string;
  isFreeDiagnostic: boolean;
}

interface ImportFileLogItem {
  fileName: string;
  fileChecksum?: string | null;
  detectedFormat?: string;
  countryCode: string | null;
  authorityCode?: string | null;
  examCategory: string | null;
  examCode: string | null;
  priceInrMinor?: number | null;
  validityDays?: number | null;
  questionsFound: number;
  validRecords?: number;
  invalidRecords?: number;
  missingAnswers?: number;
  embeddedImagesCount?: number;
  clinicalCasesUpserted?: number;
  questionsInserted: number;
  duplicatesSkipped: number;
  status: string;
}

interface ImportBatchItem {
  batchCode: string;
  importType: string;
  status: string;
  completedAt: string;
  rolledBackAt?: string | null;
  summary: {
    filesProcessed: number;
    questionsParsed: number;
    questionsInserted: number;
    questionsDeduplicated: number;
    examsUpserted: number;
    servicesUpserted: number;
    warningCount: number;
    errorCount: number;
  };
  fileLogs: ImportFileLogItem[];
}

interface PackageAdminItem {
  code: string;
  name: string;
  examCategory: string;
  status: string;
  clinicallyVerified: boolean;
  validityDays: number;
  prices: { currency: string; amountMinorUnits: number }[];
}

function normalizeExamTab(raw: string | null): string {
  switch ((raw || "").toLowerCase()) {
    case "cases":
      return "cases";
    case "questions":
    case "bank":
      return "questions";
    case "imports":
    case "xml-import":
    case "history":
      return "imports";
    case "moodle":
      return "moodle";
    case "packages":
      return "packages";
    case "builder":
    case "create":
    case "tests":
    default:
      return "builder";
  }
}

function statusPillClasses(status: string): string {
  switch (status) {
    case "approved":
    case "published":
    case "completed":
    case "imported":
      return "border-emerald-500/30 bg-emerald-500/15 text-emerald-600";
    case "in_review":
    case "preview":
    case "completed_with_warnings":
    case "partial":
      return "border-amber-500/30 bg-amber-500/15 text-amber-600";
    case "failed":
    case "rolled_back":
    case "archived":
    case "retired":
      return "border-rose-500/30 bg-rose-500/15 text-rose-600";
    default:
      return "border-[var(--ps-border)] bg-[var(--ps-surface-muted)] text-[var(--ps-text-secondary)]";
  }
}

function AdminExamsContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(() => normalizeExamTab(searchParams.get("tab")));
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [cases, setCases] = useState<ClinicalCaseItem[]>([]);
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [packages, setPackages] = useState<PackageAdminItem[]>([]);
  const [importBatches, setImportBatches] = useState<ImportBatchItem[]>([]);
  const [previewBatch, setPreviewBatch] = useState<ImportBatchItem | null>(null);

  const [batchLoading, setBatchLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Question Bank filters, pagination & creation
  const [qFilterExam, setQFilterExam] = useState("ALL");
  const [qFilterStatus, setQFilterStatus] = useState("ALL");
  const [qSearch, setQSearch] = useState("");
  const [qPage, setQPage] = useState(1);
  const [qTotal, setQTotal] = useState<number | null>(null);
  const [qApprovedTotal, setQApprovedTotal] = useState<number | null>(null);
  const [qTotalPages, setQTotalPages] = useState(1);
  const [showCreateQuestion, setShowCreateQuestion] = useState(false);

  // Edit Question modal state
  const [editingQuestion, setEditingQuestion] = useState<{
    _id: string;
    questionCode: string;
    examCategories: string[];
    countryCode: string;
    subject: string;
    topic: string;
    clinicalSystem: string;
    difficulty: "easy" | "moderate" | "hard";
    questionText: string;
    optA: string;
    optB: string;
    optC: string;
    optD: string;
    correctOptionKey: string;
    correctRationale: string;
  } | null>(null);
  const [qForm, setQForm] = useState({
    questionCode: "",
    examCategory: "NPTE",
    countryCode: "US",
    subject: "Musculoskeletal",
    topic: "Lumbar Spine",
    clinicalSystem: "Musculoskeletal",
    difficulty: "moderate" as "easy" | "moderate" | "hard",
    questionText: "",
    optA: "",
    optB: "",
    optC: "",
    optD: "",
    correctOptionKey: "A",
    correctRationale: "",
  });

  // Clinical Case creation
  const [showCreateCase, setShowCreateCase] = useState(false);
  const [caseForm, setCaseForm] = useState({
    caseCode: "",
    examCategory: "APC_WRITTEN",
    title: "",
    patientDemographics: "",
    clinicalVignette: "",
    clinicalFindings: "",
    investigations: "",
  });

  // Multi-step Paid Exam Builder Wizard
  const [showExamWizard, setShowExamWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [examForm, setExamForm] = useState({
    examCode: "",
    title: "",
    examCategory: "NPTE",
    countryCode: "US",
    layoutProfile: "npte_fsbpt",
    bucket: 1,
    difficultyTier: "moderate" as "easy" | "moderate" | "hard" | "hardest",
    sectionTitle: "Section 1 — Clinical Assessment",
    durationMinutes: 60,
    allowBackNavigation: true,
    allowFlagging: true,
    allowElimination: true,
    selectedQuestionIds: [] as string[],
    priceInr: 1499,
    priceUsd: 22,
    validityDays: 90,
    internalBenchmarkPercent: 65,
  });

  // Mock Tests filters, Inspector & Edit Modal
  const [examSearch, setExamSearch] = useState("");
  const [examFilterCat, setExamFilterCat] = useState("ALL");
  const [examFilterStatus, setExamFilterStatus] = useState("ALL");
  const [wizardQSearch, setWizardQSearch] = useState("");
  const [wizardBankQuestions, setWizardBankQuestions] = useState<QuestionItem[]>([]);
  const [wizardCreateAndPublish, setWizardCreateAndPublish] = useState(true);

  const [inspectedExam, setInspectedExam] = useState<InspectedExamDetailResponse | null>(null);
  const [inspectorSearch, setInspectorSearch] = useState("");
  const [editingExam, setEditingExam] = useState<{
    _id: string;
    examCode: string;
    title: string;
    examCategory: string;
    countryCode: string;
    layoutProfile: string;
    bucket: number;
    difficultyTier: "easy" | "moderate" | "hard" | "hardest";
    validityDays: number;
    priceInr: number;
    priceUsd: number;
    internalBenchmarkPercent: number;
    status: "draft" | "published" | "archived";
    sectionTitle: string;
    durationMinutes: number;
    selectedQuestionIds: string[];
    selectedQuestionsPreview: QuestionItem[];
  } | null>(null);
  const [editExamBankSearch, setEditExamBankSearch] = useState("");
  const [editExamBankPool, setEditExamBankPool] = useState<QuestionItem[]>([]);

  // Single-file Moodle Migration state
  const [moodleFormat, setMoodleFormat] = useState<"moodle_xml" | "moodle_gift">("moodle_xml");
  const [moodleContent, setMoodleContent] = useState("");
  const [moodleExams, setMoodleExams] = useState<string[]>(["NPTE"]);
  const [moodleCountry, setMoodleCountry] = useState("US");
  const [moodleSubject, setMoodleSubject] = useState("Musculoskeletal");
  const [moodleTopic, setMoodleTopic] = useState("General Physiotherapy");
  const [moodleSystem, setMoodleSystem] = useState("Musculoskeletal");
  const [moodleLoading, setMoodleLoading] = useState(false);
  const [moodleReport, setMoodleReport] = useState<MoodleImportReport | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(normalizeExamTab(t));
  }, [searchParams]);

  const loadQuestionsPage = async (opts?: {
    page?: number;
    search?: string;
    examCategory?: string;
    approvalStatus?: string;
  }) => {
    const page = opts?.page ?? qPage;
    const search = (opts?.search ?? qSearch).trim();
    const examCategory = opts?.examCategory ?? qFilterExam;
    const approvalStatus = opts?.approvalStatus ?? qFilterStatus;

    const params = new URLSearchParams();
    if (examCategory !== "ALL") params.set("examCategory", examCategory);
    if (approvalStatus !== "ALL") params.set("approvalStatus", approvalStatus);
    if (search) params.set("search", search);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    const qPath = qs ? `/question-bank?${qs}` : "/question-bank";

    const qRes = await apiClient
      .get<QuestionBankListResponse>(qPath)
      .catch((): QuestionBankListResponse => ({ questions: [] }));
    setQuestions(qRes.questions || []);
    setQTotal(typeof qRes.total === "number" ? qRes.total : null);
    setQApprovedTotal(typeof qRes.approvedTotal === "number" ? qRes.approvedTotal : null);
    setQTotalPages(typeof qRes.totalPages === "number" ? qRes.totalPages : 1);
  };

  const loadData = async () => {
    const [, cRes, eRes, pRes, bRes] = await Promise.all([
      loadQuestionsPage(),
      apiClient.get<{ clinicalCases: ClinicalCaseItem[] }>("/clinical-cases").catch(() => ({ clinicalCases: [] })),
      apiClient.get<{ examinations: ExamItem[] }>("/examinations?includeAll=true").catch(() => ({ examinations: [] })),
      apiClient.get<{ packages: PackageAdminItem[] }>("/packages/admin/all").catch(() => ({ packages: [] })),
      apiClient.get<{ batches: ImportBatchItem[] }>("/imports/batches").catch(() => ({ batches: [] })),
    ]);
    setCases(cRes.clinicalCases);
    setExams(eRes.examinations);
    setPackages(pRes.packages);
    setImportBatches(bRes.batches);
  };

  const qFilterMounted = useRef(false);

  useEffect(() => {
    void loadData();
  }, []);

  useEffect(() => {
    if (!qFilterMounted.current) {
      qFilterMounted.current = true;
      return;
    }
    const timer = setTimeout(() => {
      void loadQuestionsPage({
        page: qPage,
        search: qSearch,
        examCategory: qFilterExam,
        approvalStatus: qFilterStatus,
      });
    }, 150);
    return () => clearTimeout(timer);
  }, [qPage, qFilterExam, qFilterStatus, qSearch]);

  useEffect(() => {
    if (!showExamWizard || wizardStep !== 2) return;
    let active = true;
    const params = new URLSearchParams({
      examCategory: examForm.examCategory,
      approvalStatus: "approved",
      limit: "200",
    });
    if (wizardQSearch.trim()) params.set("search", wizardQSearch.trim());
    void apiClient
      .get<QuestionBankListResponse>(`/question-bank?${params.toString()}`)
      .then((res) => {
        if (active) setWizardBankQuestions(res.questions || []);
      })
      .catch(() => {
        if (active) setWizardBankQuestions([]);
      });
    return () => {
      active = false;
    };
  }, [showExamWizard, wizardStep, examForm.examCategory, wizardQSearch]);

  useEffect(() => {
    if (!editingExam) return;
    let active = true;
    const params = new URLSearchParams({
      examCategory: editingExam.examCategory,
      approvalStatus: "approved",
      limit: "100",
    });
    if (editExamBankSearch.trim()) params.set("search", editExamBankSearch.trim());
    void apiClient
      .get<QuestionBankListResponse>(`/question-bank?${params.toString()}`)
      .then((res) => {
        if (active) setEditExamBankPool(res.questions || []);
      })
      .catch(() => {
        if (active) setEditExamBankPool([]);
      });
    return () => {
      active = false;
    };
  }, [editingExam?.examCategory, editingExam?._id, editExamBankSearch]);

  const clearAlerts = () => {
    setFeedback(null);
    setErrorMsg(null);
  };

  const handleRunXmlBatchImport = async (opts: { dryRun: boolean; publishExams: boolean }) => {
    setBatchLoading(true);
    clearAlerts();
    try {
      const res = await apiClient.post<{ batch: ImportBatchItem }>("/imports/xml-batch", opts);
      if (opts.dryRun) {
        setPreviewBatch(res.batch);
        setFeedback(
          `Dry-Run Preview complete: ${res.batch.summary.filesProcessed} XML files scanned, ${res.batch.summary.questionsParsed} questions parsed (${res.batch.summary.questionsDeduplicated} cross-file duplicates detected). Zero database records modified.`
        );
      } else {
        setPreviewBatch(null);
        setFeedback(
          `Batch ${res.batch.batchCode} finished: ${res.batch.summary.filesProcessed} files, ${res.batch.summary.questionsInserted} new questions (${res.batch.summary.questionsDeduplicated} deduplicated), ${res.batch.summary.examsUpserted} paid mock exams upserted as ${opts.publishExams ? "published" : "draft"}.`
        );
        await loadData();
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "XML batch import failed.");
    } finally {
      setBatchLoading(false);
    }
  };

  const handleUploadXmlFiles = async (
    e: React.ChangeEvent<HTMLInputElement>,
    opts?: { dryRun?: boolean; publishExams?: boolean }
  ) => {
    const fileList = Array.from(e.target.files || []);
    e.target.value = "";
    if (fileList.length === 0) return;

    setBatchLoading(true);
    clearAlerts();
    try {
      const files = await Promise.all(
        fileList.map(async (f) => ({
          fileName: f.name,
          content: await f.text(),
        }))
      );
      const dryRun = Boolean(opts?.dryRun);
      const publishExams = opts?.publishExams !== false;
      const res = await apiClient.post<{ batch: ImportBatchItem }>("/imports/xml-upload", {
        files,
        dryRun,
        publishExams,
      });
      if (dryRun) {
        setPreviewBatch(res.batch);
        setFeedback(
          `Upload Preview: ${res.batch.summary.filesProcessed} XML files scanned, ${res.batch.summary.questionsParsed} questions parsed (${res.batch.summary.questionsDeduplicated} duplicates detected).`
        );
      } else {
        setPreviewBatch(null);
        setFeedback(
          `Uploaded ${res.batch.summary.filesProcessed} XML file(s) -> ${res.batch.summary.examsUpserted} paid mock test(s) upserted (${res.batch.summary.questionsInserted} new questions inserted).`
        );
        await loadData();
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "XML upload failed.");
    } finally {
      setBatchLoading(false);
    }
  };

  const handleRollbackBatch = async (batchCode: string) => {
    setActionBusy(`rollback-${batchCode}`);
    clearAlerts();
    try {
      const res = await apiClient.post<{
        rollback: { batchCode: string; deletedExams: number; deletedQuestions: number };
      }>(`/imports/batches/${batchCode}/rollback`, {});
      setFeedback(
        `Rolled back batch ${res.rollback.batchCode}: removed ${res.rollback.deletedQuestions} questions and ${res.rollback.deletedExams} examinations.`
      );
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Rollback failed.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionBusy("create-q");
    clearAlerts();
    try {
      await apiClient.post("/question-bank", {
        questionCode: qForm.questionCode.trim().toUpperCase(),
        examCategories: [qForm.examCategory],
        countryCode: qForm.countryCode.trim().toUpperCase(),
        subject: qForm.subject.trim(),
        topic: qForm.topic.trim(),
        clinicalSystem: qForm.clinicalSystem.trim(),
        difficulty: qForm.difficulty,
        questionText: qForm.questionText.trim(),
        options: [
          { key: "A", text: qForm.optA.trim() },
          { key: "B", text: qForm.optB.trim() },
          { key: "C", text: qForm.optC.trim() },
          { key: "D", text: qForm.optD.trim() },
        ],
        correctOptionKey: qForm.correctOptionKey,
        correctRationale: qForm.correctRationale.trim(),
      });
      setFeedback(`Created question ${qForm.questionCode.trim().toUpperCase()} as draft pending clinical review.`);
      setShowCreateQuestion(false);
      setQForm((p) => ({
        ...p,
        questionCode: "",
        questionText: "",
        optA: "",
        optB: "",
        optC: "",
        optD: "",
        correctRationale: "",
      }));
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Could not create question.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleReviewQuestion = async (
    id: string,
    approvalStatus: "in_review" | "approved" | "archived"
  ) => {
    setActionBusy(`q-${id}`);
    clearAlerts();
    try {
      await apiClient.patch(`/question-bank/${id}/review`, { approvalStatus });
      setFeedback(`Updated question review status to '${approvalStatus}'.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Failed to update review status.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionBusy("create-case");
    clearAlerts();
    try {
      await apiClient.post("/clinical-cases", caseForm);
      setFeedback(`Created clinical case ${caseForm.caseCode.trim().toUpperCase()} as draft.`);
      setShowCreateCase(false);
      setCaseForm({
        caseCode: "",
        examCategory: "APC_WRITTEN",
        title: "",
        patientDemographics: "",
        clinicalVignette: "",
        clinicalFindings: "",
        investigations: "",
      });
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Could not create clinical case.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleApproveCase = async (id: string, approvalStatus: "approved" | "archived") => {
    setActionBusy(`case-${id}`);
    clearAlerts();
    try {
      await apiClient.patch(`/clinical-cases/${id}/approve`, { approvalStatus });
      setFeedback(`Updated clinical case status to '${approvalStatus}'.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Failed to update clinical case.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleOpenEditQuestion = async (q: QuestionItem) => {
    clearAlerts();
    let full = q;
    if (!q.options || q.options.length === 0 || !q.correctRationale) {
      try {
        const res = await apiClient.get<{ question: QuestionItem }>(`/question-bank/${q._id}`);
        full = res.question;
      } catch {
        // Fallback to list item data
      }
    }
    const opts = full.options || [];
    const byKey = (k: string) => opts.find((o) => o.key.toUpperCase() === k)?.text || "";
    setEditingQuestion({
      _id: full._id,
      questionCode: full.questionCode,
      examCategories: full.examCategories?.length ? full.examCategories : ["NPTE"],
      countryCode: full.countryCode || "US",
      subject: full.subject || "",
      topic: full.topic || "",
      clinicalSystem: full.clinicalSystem || "Musculoskeletal",
      difficulty:
        full.difficulty === "easy" || full.difficulty === "hard"
          ? full.difficulty
          : "moderate",
      questionText: full.questionText || "",
      optA: byKey("A"),
      optB: byKey("B"),
      optC: byKey("C"),
      optD: byKey("D"),
      correctOptionKey: (full.correctOptionKey || "A").toUpperCase(),
      correctRationale: full.correctRationale || "",
    });
  };

  const handleSaveEditQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion) return;
    setActionBusy("save-q-edit");
    clearAlerts();
    try {
      const options: QuestionOption[] = [
        { key: "A", text: editingQuestion.optA.trim() },
        { key: "B", text: editingQuestion.optB.trim() },
        ...(editingQuestion.optC.trim() ? [{ key: "C", text: editingQuestion.optC.trim() }] : []),
        ...(editingQuestion.optD.trim() ? [{ key: "D", text: editingQuestion.optD.trim() }] : []),
      ];
      await apiClient.patch(`/question-bank/${editingQuestion._id}`, {
        examCategories: editingQuestion.examCategories,
        countryCode: editingQuestion.countryCode.trim().toUpperCase(),
        subject: editingQuestion.subject.trim(),
        topic: editingQuestion.topic.trim(),
        clinicalSystem: editingQuestion.clinicalSystem.trim(),
        difficulty: editingQuestion.difficulty,
        questionText: editingQuestion.questionText.trim(),
        options,
        correctOptionKey: editingQuestion.correctOptionKey.trim().toUpperCase(),
        correctRationale: editingQuestion.correctRationale.trim(),
      });
      setFeedback(`Updated question ${editingQuestion.questionCode}.`);
      const inspectedId = inspectedExam?.examination._id;
      setEditingQuestion(null);
      await loadData();
      if (inspectedId) {
        const refreshed = await apiClient
          .get<InspectedExamDetailResponse>(`/examinations/${inspectedId}`)
          .catch(() => null);
        if (refreshed) setInspectedExam(refreshed);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Failed to save question edits.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleInspectExam = async (examId: string) => {
    setActionBusy(`inspect-${examId}`);
    clearAlerts();
    setInspectorSearch("");
    try {
      const detail = await apiClient.get<InspectedExamDetailResponse>(`/examinations/${examId}`);
      setInspectedExam(detail);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Could not load mock test questions.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleOpenEditExam = async (examId: string) => {
    setActionBusy(`edit-${examId}`);
    clearAlerts();
    setEditExamBankSearch("");
    try {
      const detail = await apiClient.get<InspectedExamDetailResponse>(`/examinations/${examId}`);
      const ex = detail.examination;
      const firstSec = detail.sections[0];
      const allQs = detail.sections.flatMap((s) => s.questions);
      const inrPrice = ex.prices?.find((p) => p.currency === "INR")?.amountMinorUnits ?? 99900;
      const usdPrice = ex.prices?.find((p) => p.currency === "USD")?.amountMinorUnits ?? 1500;

      setEditingExam({
        _id: ex._id,
        examCode: ex.examCode,
        title: ex.title,
        examCategory: ex.examCategory,
        countryCode: ex.countryCode || EXAM_CATEGORY_DEFAULT_COUNTRY[ex.examCategory] || "US",
        layoutProfile: ex.layoutProfile,
        bucket: ex.bucket ?? 1,
        difficultyTier:
          (ex.difficultyTier as "easy" | "moderate" | "hard" | "hardest") || "moderate",
        validityDays: ex.validityDays ?? 90,
        priceInr: Math.max(1, Math.round(inrPrice / 100)),
        priceUsd: Math.max(1, Math.round(usdPrice / 100)),
        internalBenchmarkPercent: ex.internalBenchmarkPercent ?? 65,
        status: (ex.status as "draft" | "published" | "archived") || "draft",
        sectionTitle: firstSec?.title || "Section 1 — Clinical Assessment",
        durationMinutes: Math.max(1, Math.round((firstSec?.durationSeconds ?? 3600) / 60)),
        selectedQuestionIds: allQs.map((q) => q._id),
        selectedQuestionsPreview: allQs,
      });
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Could not open mock test editor.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleSaveEditExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExam) return;
    if (editingExam.priceInr <= 0 || editingExam.priceUsd <= 0) {
      setErrorMsg("Paid pricing is required: INR and USD prices must be greater than 0.");
      return;
    }
    if (editingExam.selectedQuestionIds.length === 0) {
      setErrorMsg("Mock test must keep at least one question.");
      return;
    }
    setActionBusy("save-exam-edit");
    clearAlerts();
    try {
      await apiClient.patch(`/examinations/${editingExam._id}`, {
        examCode: editingExam.examCode.trim().toUpperCase(),
        title: editingExam.title.trim(),
        examCategory: editingExam.examCategory,
        countryCode: editingExam.countryCode.trim().toUpperCase(),
        layoutProfile: editingExam.layoutProfile,
        bucket: editingExam.bucket,
        difficultyTier: editingExam.difficultyTier,
        validityDays: editingExam.validityDays,
        internalBenchmarkPercent: editingExam.internalBenchmarkPercent,
        status: editingExam.status,
        prices: [
          {
            currency: "INR",
            amountMinorUnits: Math.round(editingExam.priceInr * 100),
            taxRateBps: 1800,
          },
          {
            currency: "USD",
            amountMinorUnits: Math.round(editingExam.priceUsd * 100),
            taxRateBps: 0,
          },
        ],
        sections: [
          {
            sectionIndex: 0,
            title: editingExam.sectionTitle.trim(),
            durationSeconds: Math.max(60, Math.round(editingExam.durationMinutes * 60)),
            lockOnSubmit: false,
            breakAfterSeconds: 0,
            questionIds: editingExam.selectedQuestionIds,
          },
        ],
      });
      setFeedback(`Updated mock test ${editingExam.examCode.trim().toUpperCase()}.`);
      const editedId = editingExam._id;
      setEditingExam(null);
      await loadData();
      if (inspectedExam?.examination._id === editedId) {
        const refreshed = await apiClient
          .get<InspectedExamDetailResponse>(`/examinations/${editedId}`)
          .catch(() => null);
        if (refreshed) setInspectedExam(refreshed);
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Failed to save mock test edits.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleRemoveQuestionFromInspectedExam = async (questionId: string, questionCode: string) => {
    if (!inspectedExam) return;
    const updatedSections = inspectedExam.sections
      .map((sec) => ({
        sectionIndex: sec.sectionIndex,
        title: sec.title,
        durationSeconds: sec.durationSeconds,
        lockOnSubmit: Boolean(sec.lockOnSubmit),
        breakAfterSeconds: sec.breakAfterSeconds ?? 0,
        questionIds: sec.questions.filter((q) => q._id !== questionId).map((q) => q._id),
      }))
      .filter((s) => s.questionIds.length > 0);

    if (updatedSections.length === 0) {
      setErrorMsg("A mock test cannot have zero questions. Add a replacement question via Edit instead.");
      return;
    }

    setActionBusy(`rm-q-${questionId}`);
    clearAlerts();
    try {
      await apiClient.patch(`/examinations/${inspectedExam.examination._id}`, {
        sections: updatedSections,
      });
      setFeedback(`Removed question ${questionCode} from ${inspectedExam.examination.examCode}.`);
      const refreshed = await apiClient.get<InspectedExamDetailResponse>(
        `/examinations/${inspectedExam.examination._id}`
      );
      setInspectedExam(refreshed);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Could not remove question from mock test.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleArchiveExam = async (id: string, examCode: string) => {
    setActionBusy(`arch-${id}`);
    clearAlerts();
    try {
      await apiClient.delete(`/examinations/${id}`);
      setFeedback(`Archived mock test ${examCode}.`);
      if (inspectedExam?.examination._id === id) setInspectedExam(null);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Could not archive mock test.");
    } finally {
      setActionBusy(null);
    }
  };

  const handleCreateExamWizard = async () => {
    setActionBusy("create-exam");
    clearAlerts();
    try {
      if (!examForm.examCode.trim() || !examForm.title.trim()) {
        setErrorMsg("Exam Code and Title are required.");
        setActionBusy(null);
        return;
      }
      if (examForm.priceInr <= 0 || examForm.priceUsd <= 0) {
        setErrorMsg("All mock examinations must have positive INR and USD pricing (never free).");
        setActionBusy(null);
        return;
      }
      if (examForm.selectedQuestionIds.length === 0) {
        setErrorMsg("Select at least one approved question in Step 2.");
        setActionBusy(null);
        return;
      }
      const res = await apiClient.post<{ examination: { _id: string; examCode: string } }>("/examinations", {
        examCode: examForm.examCode.trim().toUpperCase(),
        title: examForm.title.trim(),
        examCategory: examForm.examCategory,
        countryCode: examForm.countryCode.trim().toUpperCase(),
        layoutProfile: examForm.layoutProfile,
        bucket: examForm.bucket,
        difficultyTier: examForm.difficultyTier,
        validityDays: examForm.validityDays,
        isFreeDiagnostic: false,
        prices: [
          {
            currency: "INR",
            amountMinorUnits: Math.round(examForm.priceInr * 100),
            taxRateBps: 1800,
          },
          {
            currency: "USD",
            amountMinorUnits: Math.round(examForm.priceUsd * 100),
            taxRateBps: 0,
          },
        ],
        sections: [
          {
            sectionIndex: 0,
            title: examForm.sectionTitle.trim(),
            durationSeconds: Math.max(60, Math.round(examForm.durationMinutes * 60)),
            lockOnSubmit: false,
            breakAfterSeconds: 0,
            questionIds: examForm.selectedQuestionIds,
          },
        ],
        allowBackNavigation: examForm.allowBackNavigation,
        allowFlagging: examForm.allowFlagging,
        allowElimination: examForm.allowElimination,
        internalBenchmarkPercent: examForm.internalBenchmarkPercent,
      });
      if (wizardCreateAndPublish && res.examination?._id) {
        await apiClient.post(`/examinations/${res.examination._id}/publish`, {});
        setFeedback(`Created and published paid mock test ${examForm.examCode.trim().toUpperCase()}.`);
      } else {
        setFeedback(`Created paid draft mock test ${examForm.examCode.trim().toUpperCase()}. Click 'Publish Exam' when ready.`);
      }
      setShowExamWizard(false);
      setWizardStep(1);
      setExamForm((p) => ({ ...p, examCode: "", title: "", selectedQuestionIds: [] }));
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Failed to create mock test.");
    } finally {
      setActionBusy(null);
    }
  };

  const handlePublishExam = async (id: string, examCode: string) => {
    setActionBusy(`pub-exam-${id}`);
    clearAlerts();
    try {
      await apiClient.post(`/examinations/${id}/publish`, {});
      setFeedback(`Published paid mock exam ${examCode} with frozen immutable question snapshots.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Could not publish examination.");
    } finally {
      setActionBusy(null);
    }
  };

  const handlePublishPackage = async (code: string) => {
    clearAlerts();
    try {
      await apiClient.patch(`/packages/${code}`, {
        clinicallyVerified: true,
        status: "published",
      });
      await loadData();
      setFeedback(`Clinically verified & published package ${code}.`);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Insufficient permissions to publish.");
    }
  };

  const handleMoodleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setMoodleContent(text);
    if (file.name.toLowerCase().endsWith(".gift") || file.name.toLowerCase().endsWith(".txt")) {
      setMoodleFormat("moodle_gift");
    } else if (file.name.toLowerCase().endsWith(".xml")) {
      setMoodleFormat("moodle_xml");
    }
  };

  const handleMoodleImport = async (dryRun: boolean) => {
    if (!moodleContent.trim() || moodleExams.length === 0) return;
    setMoodleLoading(true);
    clearAlerts();
    setMoodleReport(null);
    try {
      const report = await apiClient.post<MoodleImportReport>(
        "/question-bank/import/moodle",
        {
          format: moodleFormat,
          content: moodleContent,
          examCategories: moodleExams,
          countryCode: moodleCountry,
          subject: moodleSubject,
          topic: moodleTopic,
          clinicalSystem: moodleSystem,
          dryRun,
        }
      );
      setMoodleReport(report);
      if (!dryRun) {
        await loadData();
        setFeedback(
          `Moodle ${moodleFormat.toUpperCase()} import completed: ${report.summary.importedCount} saved strictly as DRAFT for clinical review.`
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Moodle import failed.");
    } finally {
      setMoodleLoading(false);
    }
  };

  const filteredQuestions = useMemo(() => {
    const q = qSearch.trim().toLowerCase();
    return questions.filter((item) => {
      if (qFilterExam !== "ALL" && !item.examCategories.includes(qFilterExam)) return false;
      if (qFilterStatus !== "ALL" && item.approvalStatus !== qFilterStatus) return false;
      if (q) {
        const match =
          item.questionCode.toLowerCase().includes(q) ||
          item.subject.toLowerCase().includes(q) ||
          item.topic.toLowerCase().includes(q) ||
          (item.questionText || "").toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [questions, qFilterExam, qFilterStatus, qSearch]);

  const filteredExams = useMemo(() => {
    const q = examSearch.trim().toLowerCase();
    return exams.filter((ex) => {
      if (examFilterCat !== "ALL" && ex.examCategory !== examFilterCat) return false;
      if (examFilterStatus !== "ALL" && ex.status !== examFilterStatus) return false;
      if (q) {
        const match =
          ex.examCode.toLowerCase().includes(q) ||
          ex.title.toLowerCase().includes(q) ||
          ex.examCategory.toLowerCase().includes(q) ||
          (ex.countryCode || "").toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [exams, examSearch, examFilterCat, examFilterStatus]);

  const approvedQuestionsForWizard = useMemo(() => {
    const source = wizardBankQuestions.length > 0 ? wizardBankQuestions : questions;
    return source.filter(
      (q) =>
        q.approvalStatus === "approved" &&
        (q.examCategories.includes(examForm.examCategory) || q.examCategories.length === 0)
    );
  }, [wizardBankQuestions, questions, examForm.examCategory]);

  const displayQuestionTotal = qTotal ?? questions.length;
  const displayApprovedTotal =
    qApprovedTotal ?? questions.filter((q) => q.approvalStatus === "approved").length;

  const activeReconcileBatch = previewBatch || importBatches[0] || null;

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="ps-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold text-[var(--ps-text-secondary)] uppercase">
            Questions in Bank
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-[var(--ps-text-primary)]">
            {displayQuestionTotal}
          </p>
          <p className="mt-1 text-[11px] text-emerald-600 font-medium">
            {displayApprovedTotal} clinically approved
          </p>
        </div>
        <div className="ps-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold text-[var(--ps-text-secondary)] uppercase">
            Clinical Case Vignettes
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-[var(--ps-text-primary)]">
            {cases.length}
          </p>
          <p className="mt-1 text-[11px] text-[var(--ps-accent)] font-medium">
            {cases.filter((c) => c.approvalStatus === "approved").length} approved cases
          </p>
        </div>
        <div className="ps-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold text-[var(--ps-text-secondary)] uppercase">
            Paid Mock Tests
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-[var(--ps-text-primary)]">
            {exams.length}
          </p>
          <p className="mt-1 text-[11px] text-[var(--ps-blue)] font-medium">
            {exams.filter((e) => e.status === "published").length} published · Zero free mocks
          </p>
        </div>
        <div className="ps-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold text-[var(--ps-text-secondary)] uppercase">
            XML Import Batches
          </p>
          <p className="mt-1 font-serif text-2xl font-bold text-[var(--ps-text-primary)]">
            {importBatches.length}
          </p>
          <p className="mt-1 text-[11px] text-[var(--ps-text-secondary)]">
            SHA-256 verified · XXE hardened
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["builder", `Mock Tests & Builder (${exams.length})`],
          ["questions", `Question Bank (${displayQuestionTotal})`],
          ["cases", `Clinical Cases (${cases.length})`],
          ["imports", `Import Validation Logs (${importBatches.length})`],
          ["moodle", "Single-File XML / GIFT"],
          ["packages", `Packages (${packages.length})`],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-xl px-4 py-2 font-semibold transition ${
              tab === k
                ? "ps-btn-primary"
                : "ps-btn-secondary"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-600">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs font-medium text-rose-600">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TAB 1: ENTERPRISE QUESTION BANK */}
      {tab === "questions" && (
        <div className="ps-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                <ClipboardList className="h-5 w-5 text-[var(--ps-blue)]" />
                <span>Enterprise Question Bank ({filteredQuestions.length})</span>
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ps-text-secondary)]">
                Authoring enters strictly as Draft. Clinical review approval is required before exam publication.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateQuestion((v) => !v)}
              className="ps-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{showCreateQuestion ? "Close Form" : "Create Question"}</span>
            </button>
          </div>

          {showCreateQuestion && (
            <form onSubmit={handleCreateQuestion} className="ps-card-muted rounded-xl p-4 space-y-3 text-xs">
              <p className="font-semibold text-[var(--ps-text-primary)]">
                New Clinical MCQ (Enters as Draft)
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  required
                  value={qForm.questionCode}
                  onChange={(e) => setQForm((p) => ({ ...p, questionCode: e.target.value }))}
                  placeholder="Code (e.g. NPTE-MSK-101)"
                  className="ps-input px-3 py-2"
                />
                <select
                  value={qForm.examCategory}
                  onChange={(e) => {
                    const cat = e.target.value;
                    setQForm((p) => ({
                      ...p,
                      examCategory: cat,
                      countryCode: EXAM_CATEGORY_DEFAULT_COUNTRY[cat] || "US",
                    }));
                  }}
                  className="ps-input px-3 py-2"
                >
                  {MOODLE_EXAM_CATS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={qForm.difficulty}
                  onChange={(e) => setQForm((p) => ({ ...p, difficulty: e.target.value as "easy" | "moderate" | "hard" }))}
                  className="ps-input px-3 py-2"
                >
                  <option value="easy">Easy</option>
                  <option value="moderate">Moderate</option>
                  <option value="hard">Hard</option>
                </select>
                <input
                  required
                  value={qForm.subject}
                  onChange={(e) => setQForm((p) => ({ ...p, subject: e.target.value }))}
                  placeholder="Subject"
                  className="ps-input px-3 py-2"
                />
                <input
                  required
                  value={qForm.topic}
                  onChange={(e) => setQForm((p) => ({ ...p, topic: e.target.value }))}
                  placeholder="Topic"
                  className="ps-input px-3 py-2"
                />
                <input
                  required
                  value={qForm.clinicalSystem}
                  onChange={(e) => setQForm((p) => ({ ...p, clinicalSystem: e.target.value }))}
                  placeholder="Clinical System"
                  className="ps-input px-3 py-2"
                />
              </div>
              <textarea
                required
                minLength={10}
                rows={3}
                value={qForm.questionText}
                onChange={(e) => setQForm((p) => ({ ...p, questionText: e.target.value }))}
                placeholder="Clinical question stem (min 10 chars)..."
                className="ps-input w-full px-3 py-2"
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input required value={qForm.optA} onChange={(e) => setQForm((p) => ({ ...p, optA: e.target.value }))} placeholder="Option A" className="ps-input px-3 py-2" />
                <input required value={qForm.optB} onChange={(e) => setQForm((p) => ({ ...p, optB: e.target.value }))} placeholder="Option B" className="ps-input px-3 py-2" />
                <input required value={qForm.optC} onChange={(e) => setQForm((p) => ({ ...p, optC: e.target.value }))} placeholder="Option C" className="ps-input px-3 py-2" />
                <input required value={qForm.optD} onChange={(e) => setQForm((p) => ({ ...p, optD: e.target.value }))} placeholder="Option D" className="ps-input px-3 py-2" />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={qForm.correctOptionKey}
                  onChange={(e) => setQForm((p) => ({ ...p, correctOptionKey: e.target.value }))}
                  className="ps-input px-3 py-2"
                >
                  <option value="A">Correct: Option A</option>
                  <option value="B">Correct: Option B</option>
                  <option value="C">Correct: Option C</option>
                  <option value="D">Correct: Option D</option>
                </select>
                <input
                  required
                  minLength={5}
                  value={qForm.correctRationale}
                  onChange={(e) => setQForm((p) => ({ ...p, correctRationale: e.target.value }))}
                  placeholder="Clinical rationale / reference..."
                  className="ps-input sm:col-span-2 px-3 py-2"
                />
              </div>
              <button
                type="submit"
                disabled={actionBusy === "create-q"}
                className="ps-btn-primary px-4 py-2 font-semibold"
              >
                {actionBusy === "create-q" ? "Saving..." : "Save Draft Question"}
              </button>
            </form>
          )}

          {/* Filter Strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-[var(--ps-text-muted)]" />
              <input
                value={qSearch}
                onChange={(e) => {
                  setQSearch(e.target.value);
                  setQPage(1);
                }}
                placeholder="Search code, stem, topic..."
                className="ps-input w-full py-2 pr-3 pl-8"
              />
            </div>
            <select
              value={qFilterExam}
              onChange={(e) => {
                setQFilterExam(e.target.value);
                setQPage(1);
              }}
              className="ps-input px-3 py-2"
            >
              <option value="ALL">All Exam Blueprints</option>
              {MOODLE_EXAM_CATS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={qFilterStatus}
              onChange={(e) => {
                setQFilterStatus(e.target.value);
                setQPage(1);
              }}
              className="ps-input px-3 py-2"
            >
              <option value="ALL">All Approval Statuses</option>
              <option value="draft">Draft</option>
              <option value="in_review">In Review</option>
              <option value="approved">Approved</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredQuestions.map((q) => (
              <div key={q._id} className="ps-card-muted rounded-xl p-3.5 text-xs space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="font-mono text-[var(--ps-accent)]">{q.questionCode}</strong>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${statusPillClasses(q.approvalStatus)}`}>
                    {q.approvalStatus}
                  </span>
                </div>
                {q.questionText && (
                  <p className="line-clamp-2 text-[var(--ps-text-primary)]">{q.questionText}</p>
                )}
                <p className="text-[var(--ps-text-secondary)]">
                  {q.subject} · {q.topic} ({q.difficulty}) · Exams: {q.examCategories.join(", ")}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--ps-border)]">
                  <span className="text-[11px] text-[var(--ps-text-muted)]">
                    Type: {q.questionType || "standalone"} · Media: {q.mediaUrls?.length || 0}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleOpenEditQuestion(q)}
                      className="ps-btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[10px]"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Check / Edit</span>
                    </button>
                    {q.approvalStatus !== "approved" && (
                      <button
                        type="button"
                        disabled={actionBusy === `q-${q._id}`}
                        onClick={() => void handleReviewQuestion(q._id, "approved")}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-emerald-700"
                      >
                        Approve
                      </button>
                    )}
                    {q.approvalStatus === "draft" && (
                      <button
                        type="button"
                        disabled={actionBusy === `q-${q._id}`}
                        onClick={() => void handleReviewQuestion(q._id, "in_review")}
                        className="ps-btn-secondary px-2.5 py-1 text-[10px]"
                      >
                        In Review
                      </button>
                    )}
                    {q.approvalStatus !== "archived" && (
                      <button
                        type="button"
                        disabled={actionBusy === `q-${q._id}`}
                        onClick={() => void handleReviewQuestion(q._id, "archived")}
                        className="ps-btn-secondary px-2.5 py-1 text-[10px]"
                      >
                        Archive
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {qTotalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ps-border)] pt-3 text-xs">
              <span className="text-[var(--ps-text-secondary)]">
                Showing page {qPage} of {qTotalPages} ({displayQuestionTotal} matching questions)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={qPage <= 1}
                  onClick={() => setQPage((p) => Math.max(1, p - 1))}
                  className="ps-btn-secondary px-3 py-1 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={qPage >= qTotalPages}
                  onClick={() => setQPage((p) => Math.min(qTotalPages, p + 1))}
                  className="ps-btn-secondary px-3 py-1 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CLINICAL CASE BANK */}
      {tab === "cases" && (
        <div className="ps-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                <FileSpreadsheet className="h-5 w-5 text-[var(--ps-accent)]" />
                <span>Clinical Case Vignette Bank ({cases.length})</span>
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ps-text-secondary)]">
                Shared multi-question patient vignettes (APC Written cases & custom case scenarios).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateCase((v) => !v)}
              className="ps-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{showCreateCase ? "Close Form" : "Create Clinical Case"}</span>
            </button>
          </div>

          {showCreateCase && (
            <form onSubmit={handleCreateCase} className="ps-card-muted rounded-xl p-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  required
                  value={caseForm.caseCode}
                  onChange={(e) => setCaseForm((p) => ({ ...p, caseCode: e.target.value }))}
                  placeholder="Case Code (e.g. APC-CASE-NEW-1)"
                  className="ps-input px-3 py-2"
                />
                <select
                  value={caseForm.examCategory}
                  onChange={(e) => setCaseForm((p) => ({ ...p, examCategory: e.target.value }))}
                  className="ps-input px-3 py-2"
                >
                  {MOODLE_EXAM_CATS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  required
                  value={caseForm.patientDemographics}
                  onChange={(e) => setCaseForm((p) => ({ ...p, patientDemographics: e.target.value }))}
                  placeholder="Patient Demographics (e.g. 54yo female bookkeeper)"
                  className="ps-input px-3 py-2"
                />
              </div>
              <input
                required
                value={caseForm.title}
                onChange={(e) => setCaseForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Case Title"
                className="ps-input w-full px-3 py-2"
              />
              <textarea
                required
                minLength={10}
                rows={3}
                value={caseForm.clinicalVignette}
                onChange={(e) => setCaseForm((p) => ({ ...p, clinicalVignette: e.target.value }))}
                placeholder="Patient history & clinical presentation vignette..."
                className="ps-input w-full px-3 py-2"
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={caseForm.clinicalFindings}
                  onChange={(e) => setCaseForm((p) => ({ ...p, clinicalFindings: e.target.value }))}
                  placeholder="Objective findings (ROM, special tests)"
                  className="ps-input px-3 py-2"
                />
                <input
                  value={caseForm.investigations}
                  onChange={(e) => setCaseForm((p) => ({ ...p, investigations: e.target.value }))}
                  placeholder="Imaging / Investigations"
                  className="ps-input px-3 py-2"
                />
              </div>
              <button
                type="submit"
                disabled={actionBusy === "create-case"}
                className="ps-btn-primary px-4 py-2 font-semibold"
              >
                {actionBusy === "create-case" ? "Saving..." : "Save Clinical Case Draft"}
              </button>
            </form>
          )}

          <div className="space-y-2.5">
            {cases.length === 0 ? (
              <p className="text-xs text-[var(--ps-text-secondary)]">
                No clinical cases saved yet. Run the 22-XML import (APC Written extracts shared patient cases automatically) or create a new case above.
              </p>
            ) : (
              cases.map((c) => (
                <div
                  key={c._id}
                  className="ps-card-muted flex flex-wrap items-center justify-between gap-3 rounded-xl p-3.5 text-xs"
                >
                  <div className="space-y-1 max-w-3xl">
                    <div>
                      <span className="font-mono font-semibold text-[var(--ps-accent)]">{c.caseCode}</span>
                      <strong className="ml-2 text-[var(--ps-text-primary)]">{c.title}</strong>
                      <span className="ml-2 text-[var(--ps-text-secondary)]">({c.examCategory})</span>
                    </div>
                    {c.clinicalVignette && (
                      <p className="line-clamp-2 text-[11px] text-[var(--ps-text-secondary)]">
                        {c.clinicalVignette}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${statusPillClasses(c.approvalStatus)}`}>
                      {c.approvalStatus}
                    </span>
                    {c.approvalStatus !== "approved" && (
                      <button
                        type="button"
                        disabled={actionBusy === `case-${c._id}`}
                        onClick={() => void handleApproveCase(c._id, "approved")}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-emerald-700"
                      >
                        Approve Case
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MOCK TESTS & MULTI-STEP EXAMINATION BUILDER */}
      {tab === "builder" && (
        <div className="ps-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                <Award className="h-5 w-5 text-[var(--ps-blue)]" />
                <span>Paid Mock Examinations &amp; Builder ({exams.length})</span>
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ps-text-secondary)]">
                Paid-only policy enforced: positive INR/USD price, country tag, validity days, and 100% approved questions required.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="ps-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold">
                <UploadCloud className="h-3.5 w-3.5" />
                <span>{batchLoading ? "Uploading XMLs..." : "Upload XML Mock Test(s)"}</span>
                <input
                  type="file"
                  accept=".xml"
                  multiple
                  disabled={batchLoading}
                  onChange={(e) => void handleUploadXmlFiles(e, { dryRun: false, publishExams: true })}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowExamWizard((v) => !v);
                  setWizardStep(1);
                }}
                className="ps-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{showExamWizard ? "Close Exam Wizard" : "New Paid Mock Test"}</span>
              </button>
            </div>
          </div>

          {exams.length < 22 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs">
              <div className="space-y-0.5">
                <p className="font-semibold text-[var(--ps-text-primary)]">
                  Missing some of your 22 XML mock examinations?
                </p>
                <p className="text-[11px] text-[var(--ps-text-secondary)]">
                  Select all 22 `.xml` files at once via <strong>Upload XML Mock Test(s)</strong> above, or run the server bundled importer if available.
                </p>
              </div>
              <button
                type="button"
                disabled={batchLoading}
                onClick={() => void handleRunXmlBatchImport({ dryRun: false, publishExams: true })}
                className="ps-btn-secondary px-3 py-1.5 text-[11px] font-semibold disabled:opacity-50"
              >
                {batchLoading ? "Importing..." : "Import Server Bundled 22 XMLs"}
              </button>
            </div>
          )}

          {/* Filter Bar for Mock Tests */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-[var(--ps-text-muted)]" />
              <input
                value={examSearch}
                onChange={(e) => setExamSearch(e.target.value)}
                placeholder="Search mock test code, title, country..."
                className="ps-input w-full py-2 pr-3 pl-8"
              />
            </div>
            <select
              value={examFilterCat}
              onChange={(e) => setExamFilterCat(e.target.value)}
              className="ps-input px-3 py-2"
            >
              <option value="ALL">All Exam Blueprints</option>
              {MOODLE_EXAM_CATS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={examFilterStatus}
              onChange={(e) => setExamFilterStatus(e.target.value)}
              className="ps-input px-3 py-2"
            >
              <option value="ALL">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {showExamWizard && (
            <div className="ps-card-muted rounded-xl p-5 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ps-border)] pb-3">
                <strong className="text-[var(--ps-text-primary)]">
                  Examination Authoring Wizard — Step {wizardStep} of 3
                </strong>
                <div className="flex gap-1.5">
                  {([1, 2, 3] as const).map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setWizardStep(step)}
                      className={`rounded-lg px-2.5 py-1 font-semibold ${
                        wizardStep === step ? "ps-btn-primary" : "ps-btn-secondary"
                      }`}
                    >
                      {step}. {step === 1 ? "Blueprint" : step === 2 ? "Sections & Questions" : "Pricing & Create"}
                    </button>
                  ))}
                </div>
              </div>

              {wizardStep === 1 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="space-y-1">
                    <span className="font-semibold text-[var(--ps-text-secondary)]">Exam Code</span>
                    <input
                      value={examForm.examCode}
                      onChange={(e) => setExamForm((p) => ({ ...p, examCode: e.target.value }))}
                      placeholder="e.g. NPTE-CUSTOM-01"
                      className="ps-input w-full px-3 py-2"
                    />
                  </label>
                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-semibold text-[var(--ps-text-secondary)]">Title</span>
                    <input
                      value={examForm.title}
                      onChange={(e) => setExamForm((p) => ({ ...p, title: e.target.value }))}
                      placeholder="e.g. USA NPTE Full Practice Mock #1"
                      className="ps-input w-full px-3 py-2"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-[var(--ps-text-secondary)]">Country / Blueprint</span>
                    <select
                      value={examForm.examCategory}
                      onChange={(e) => {
                        const cat = e.target.value;
                        setExamForm((p) => ({
                          ...p,
                          examCategory: cat,
                          countryCode: EXAM_CATEGORY_DEFAULT_COUNTRY[cat] || "US",
                        }));
                      }}
                      className="ps-input w-full px-3 py-2"
                    >
                      {MOODLE_EXAM_CATS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-[var(--ps-text-secondary)]">Authentic Layout Profile</span>
                    <select
                      value={examForm.layoutProfile}
                      onChange={(e) => setExamForm((p) => ({ ...p, layoutProfile: e.target.value }))}
                      className="ps-input w-full px-3 py-2"
                    >
                      {LAYOUT_PROFILES.map((lp) => (
                        <option key={lp} value={lp}>{lp}</option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-[var(--ps-text-secondary)]">Difficulty Tier</span>
                    <select
                      value={examForm.difficultyTier}
                      onChange={(e) =>
                        setExamForm((p) => ({
                          ...p,
                          difficultyTier: e.target.value as "easy" | "moderate" | "hard" | "hardest",
                        }))
                      }
                      className="ps-input w-full px-3 py-2"
                    >
                      <option value="easy">Easy</option>
                      <option value="moderate">Moderate</option>
                      <option value="hard">Hard</option>
                      <option value="hardest">Hardest</option>
                    </select>
                  </label>
                  <div className="sm:col-span-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (!examForm.examCode.trim() || !examForm.title.trim()) {
                          setErrorMsg("Enter Exam Code and Title before selecting questions.");
                          return;
                        }
                        clearAlerts();
                        setWizardStep(2);
                      }}
                      className="ps-btn-primary px-4 py-2"
                    >
                      Next: Sections &amp; Questions →
                    </button>
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      value={examForm.sectionTitle}
                      onChange={(e) => setExamForm((p) => ({ ...p, sectionTitle: e.target.value }))}
                      placeholder="Section Title"
                      className="ps-input px-3 py-2 sm:col-span-2"
                    />
                    <input
                      type="number"
                      min={1}
                      value={examForm.durationMinutes}
                      onChange={(e) => setExamForm((p) => ({ ...p, durationMinutes: Number(e.target.value) || 60 }))}
                      placeholder="Duration (Minutes)"
                      className="ps-input px-3 py-2"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--ps-text-secondary)]">
                      Select Approved Questions ({examForm.selectedQuestionIds.length} selected of {approvedQuestionsForWizard.length} matching {examForm.examCategory})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setExamForm((p) => ({
                            ...p,
                            selectedQuestionIds: Array.from(
                              new Set([
                                ...p.selectedQuestionIds,
                                ...approvedQuestionsForWizard.slice(0, 10).map((q) => q._id),
                              ])
                            ),
                          }))
                        }
                        className="ps-btn-secondary px-3 py-1 text-[11px]"
                      >
                        + First 10 Approved
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setExamForm((p) => ({
                            ...p,
                            selectedQuestionIds: Array.from(
                              new Set([
                                ...p.selectedQuestionIds,
                                ...approvedQuestionsForWizard.map((q) => q._id),
                              ])
                            ),
                          }))
                        }
                        className="ps-btn-secondary px-3 py-1 text-[11px]"
                      >
                        + All Shown ({approvedQuestionsForWizard.length})
                      </button>
                      {examForm.selectedQuestionIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setExamForm((p) => ({ ...p, selectedQuestionIds: [] }))}
                          className="ps-btn-secondary px-3 py-1 text-[11px]"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-[var(--ps-text-muted)]" />
                    <input
                      value={wizardQSearch}
                      onChange={(e) => setWizardQSearch(e.target.value)}
                      placeholder={`Search approved ${examForm.examCategory} questions by code, topic, or stem...`}
                      className="ps-input w-full py-2 pr-3 pl-8"
                    />
                  </div>
                  <div className="max-h-56 overflow-y-auto space-y-1.5 rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface)] p-2.5">
                    {approvedQuestionsForWizard.map((q) => {
                      const checked = examForm.selectedQuestionIds.includes(q._id);
                      return (
                        <label key={q._id} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setExamForm((p) => ({
                                ...p,
                                selectedQuestionIds: e.target.checked
                                  ? [...p.selectedQuestionIds, q._id]
                                  : p.selectedQuestionIds.filter((id) => id !== q._id),
                              }))
                            }
                          />
                          <span className="font-mono text-[11px] text-[var(--ps-accent)] shrink-0">{q.questionCode}</span>
                          <span className="truncate text-[var(--ps-text-primary)]">{q.subject} · {q.topic}</span>
                        </label>
                      );
                    })}
                    {approvedQuestionsForWizard.length === 0 && (
                      <p className="text-[var(--ps-text-secondary)]">
                        No approved questions found for {examForm.examCategory}. Approve draft questions in the Question Bank tab first.
                      </p>
                    )}
                  </div>
                  <div className="flex justify-between">
                    <button type="button" onClick={() => setWizardStep(1)} className="ps-btn-secondary px-4 py-2">
                      ← Back
                    </button>
                    <button type="button" onClick={() => setWizardStep(3)} className="ps-btn-primary px-4 py-2">
                      Next: Paid Pricing &amp; Validity →
                    </button>
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <label className="space-y-1">
                      <span className="font-semibold text-[var(--ps-text-secondary)]">INR Price (&gt; 0)</span>
                      <input
                        type="number"
                        min={1}
                        value={examForm.priceInr}
                        onChange={(e) => setExamForm((p) => ({ ...p, priceInr: Number(e.target.value) || 0 }))}
                        className="ps-input w-full px-3 py-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-[var(--ps-text-secondary)]">USD Price (&gt; 0)</span>
                      <input
                        type="number"
                        min={1}
                        value={examForm.priceUsd}
                        onChange={(e) => setExamForm((p) => ({ ...p, priceUsd: Number(e.target.value) || 0 }))}
                        className="ps-input w-full px-3 py-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-[var(--ps-text-secondary)]">Validity (Days)</span>
                      <input
                        type="number"
                        min={1}
                        value={examForm.validityDays}
                        onChange={(e) => setExamForm((p) => ({ ...p, validityDays: Number(e.target.value) || 90 }))}
                        className="ps-input w-full px-3 py-2"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-[var(--ps-text-secondary)]">Pass Benchmark %</span>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={examForm.internalBenchmarkPercent}
                        onChange={(e) =>
                          setExamForm((p) => ({ ...p, internalBenchmarkPercent: Number(e.target.value) || 65 }))
                        }
                        className="ps-input w-full px-3 py-2"
                      />
                    </label>
                  </div>
                  <label className="flex items-center gap-2 text-[var(--ps-text-primary)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wizardCreateAndPublish}
                      onChange={(e) => setWizardCreateAndPublish(e.target.checked)}
                    />
                    <span>Publish immediately after creation (otherwise save as Draft)</span>
                  </label>
                  <div className="flex justify-between pt-2">
                    <button type="button" onClick={() => setWizardStep(2)} className="ps-btn-secondary px-4 py-2">
                      ← Back
                    </button>
                    <button
                      type="button"
                      disabled={actionBusy === "create-exam"}
                      onClick={() => void handleCreateExamWizard()}
                      className="ps-btn-primary px-5 py-2 font-semibold"
                    >
                      {actionBusy === "create-exam"
                        ? "Saving Mock Test..."
                        : wizardCreateAndPublish
                        ? "Create & Publish Paid Exam"
                        : "Create Paid Draft Exam"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredExams.map((ex) => (
              <div key={ex._id} className="ps-card-muted rounded-xl p-4 text-xs space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-mono text-[var(--ps-accent)]">{ex.examCode}</strong>
                  <div className="flex items-center gap-2">
                    {ex.countryCode && (
                      <span className="rounded-md bg-[var(--ps-blue-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--ps-blue)]">
                        {ex.countryCode}
                      </span>
                    )}
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${statusPillClasses(ex.status)}`}>
                      {ex.status}
                    </span>
                  </div>
                </div>
                <p className="font-semibold text-[var(--ps-text-primary)]">{ex.title}</p>
                <p className="text-[11px] text-[var(--ps-text-secondary)]">
                  Category: {ex.examCategory} · Layout: {ex.layoutProfile} ·{" "}
                  {ex.totalQuestions ?? 0} questions ·{" "}
                  {Math.max(1, Math.round((ex.totalDurationSeconds ?? 3600) / 60))}m ·{" "}
                  {ex.validityDays ?? 90}d validity
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ps-border)] pt-2">
                  {ex.prices && ex.prices.length > 0 ? (
                    <span className="text-[11px] font-bold text-[var(--ps-accent)]">
                      {ex.prices
                        .map((p) => `${p.currency} ${(p.amountMinorUnits / 100).toLocaleString()}`)
                        .join(" / ")}
                    </span>
                  ) : (
                    <span className="text-[11px] text-rose-600 font-semibold">Missing Paid Pricing</span>
                  )}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={actionBusy === `inspect-${ex._id}`}
                      onClick={() => void handleInspectExam(ex._id)}
                      className="ps-btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold"
                    >
                      <Eye className="h-3 w-3" />
                      <span>{actionBusy === `inspect-${ex._id}` ? "Loading..." : "Check Questions"}</span>
                    </button>
                    <button
                      type="button"
                      disabled={actionBusy === `edit-${ex._id}`}
                      onClick={() => void handleOpenEditExam(ex._id)}
                      className="ps-btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>{actionBusy === `edit-${ex._id}` ? "Opening..." : "Edit"}</span>
                    </button>
                    {ex.status === "draft" && (
                      <button
                        type="button"
                        disabled={actionBusy === `pub-exam-${ex._id}`}
                        onClick={() => void handlePublishExam(ex._id, ex.examCode)}
                        className="rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                      >
                        {actionBusy === `pub-exam-${ex._id}` ? "Publishing..." : "Publish Exam"}
                      </button>
                    )}
                    {ex.status !== "archived" && (
                      <button
                        type="button"
                        disabled={actionBusy === `arch-${ex._id}`}
                        onClick={() => void handleArchiveExam(ex._id, ex.examCode)}
                        title="Archive Mock Test"
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Archive</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {filteredExams.length === 0 && (
              <div className="md:col-span-2 rounded-xl border border-dashed border-[var(--ps-border)] p-6 text-center text-xs text-[var(--ps-text-secondary)]">
                No mock tests match the current filters. Upload your `.xml` files using <strong>Upload XML Mock Test(s)</strong> or create one with <strong>New Paid Mock Test</strong>.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: 22-XML IMPORT CENTRE & RECONCILIATION */}
      {tab === "imports" && (
        <div className="ps-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                <Database className="h-5 w-5 text-[var(--ps-blue)]" />
                <span>22-File Moodle XML Import Centre &amp; Reconciliation ({importBatches.length})</span>
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ps-text-secondary)]">
                XXE-protected importer reconciling all 22 XML attachments with SHA-256 checksums, cross-file deduplication, APC case linking, image extraction, paid INR/USD pricing, and batch rollback.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="ps-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-semibold">
                <UploadCloud className="h-3.5 w-3.5" />
                <span>{batchLoading ? "Uploading..." : "Upload XML File(s) from Computer"}</span>
                <input
                  type="file"
                  accept=".xml"
                  multiple
                  disabled={batchLoading}
                  onChange={(e) => void handleUploadXmlFiles(e, { dryRun: false, publishExams: true })}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                disabled={batchLoading}
                onClick={() => void handleRunXmlBatchImport({ dryRun: true, publishExams: true })}
                className="ps-btn-secondary px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {batchLoading ? "Scanning..." : "Dry-Run Preview (22 XMLs)"}
              </button>
              <button
                type="button"
                disabled={batchLoading}
                onClick={() => void handleRunXmlBatchImport({ dryRun: false, publishExams: false })}
                className="ps-btn-secondary px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
              >
                Import as Drafts
              </button>
              <button
                type="button"
                disabled={batchLoading}
                onClick={() => void handleRunXmlBatchImport({ dryRun: false, publishExams: true })}
                className="ps-btn-secondary px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {batchLoading ? "Importing 22 XML Files…" : "Import & Publish 22 Paid Mocks"}
              </button>
            </div>
          </div>

          {activeReconcileBatch && (
            <div className="ps-card-muted rounded-2xl p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="font-mono text-[var(--ps-accent)]">
                    {activeReconcileBatch.batchCode}
                  </strong>
                  <span className="rounded-md bg-[var(--ps-surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ps-text-secondary)] border border-[var(--ps-border)]">
                    {activeReconcileBatch.importType}
                  </span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${statusPillClasses(activeReconcileBatch.status)}`}>
                    {activeReconcileBatch.status}
                  </span>
                </div>
                {activeReconcileBatch.status !== "preview" &&
                  activeReconcileBatch.status !== "rolled_back" && (
                    <button
                      type="button"
                      disabled={actionBusy === `rollback-${activeReconcileBatch.batchCode}`}
                      onClick={() => void handleRollbackBatch(activeReconcileBatch.batchCode)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-500/20"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Rollback Batch</span>
                    </button>
                  )}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-6 text-[11px]">
                <div className="rounded-lg bg-[var(--ps-surface)] p-2 border border-[var(--ps-border)] font-semibold text-[var(--ps-text-primary)]">
                  Files: {activeReconcileBatch.summary.filesProcessed}
                </div>
                <div className="rounded-lg bg-[var(--ps-surface)] p-2 border border-[var(--ps-border)] font-semibold text-[var(--ps-text-primary)]">
                  Parsed Qs: {activeReconcileBatch.summary.questionsParsed}
                </div>
                <div className="rounded-lg bg-[var(--ps-surface)] p-2 border border-[var(--ps-border)] font-semibold text-emerald-600">
                  Unique Inserted: {activeReconcileBatch.summary.questionsInserted}
                </div>
                <div className="rounded-lg bg-[var(--ps-surface)] p-2 border border-[var(--ps-border)] font-semibold text-amber-600">
                  Deduplicated: {activeReconcileBatch.summary.questionsDeduplicated}
                </div>
                <div className="rounded-lg bg-[var(--ps-surface)] p-2 border border-[var(--ps-border)] font-semibold text-[var(--ps-blue)]">
                  Paid Exams: {activeReconcileBatch.summary.examsUpserted}
                </div>
                <div className="rounded-lg bg-[var(--ps-surface)] p-2 border border-[var(--ps-border)] font-semibold text-[var(--ps-text-primary)]">
                  Errors: {activeReconcileBatch.summary.errorCount}
                </div>
              </div>

              {/* Complete 22-File Reconciliation Table */}
              <div className="overflow-x-auto max-h-[420px] rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface)]">
                <table className="w-full text-left text-[11px]">
                  <thead className="sticky top-0 bg-[var(--ps-surface-muted)] text-[10px] font-bold uppercase text-[var(--ps-text-secondary)] border-b border-[var(--ps-border)]">
                    <tr>
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">Filename</th>
                      <th className="px-3 py-2">SHA-256</th>
                      <th className="px-3 py-2">Country / Auth</th>
                      <th className="px-3 py-2">Exam Code</th>
                      <th className="px-3 py-2">Parsed / New / Dup</th>
                      <th className="px-3 py-2">Imgs / Cases</th>
                      <th className="px-3 py-2">Price (INR)</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ps-border)]">
                    {activeReconcileBatch.fileLogs.map((fl, idx) => (
                      <tr key={`${activeReconcileBatch.batchCode}-${fl.fileName}-${idx}`}>
                        <td className="px-3 py-2 text-[var(--ps-text-muted)]">{idx + 1}</td>
                        <td className="px-3 py-2 font-medium text-[var(--ps-text-primary)]">{fl.fileName}</td>
                        <td className="px-3 py-2 font-mono text-[var(--ps-text-secondary)]">
                          {fl.fileChecksum ? fl.fileChecksum.slice(0, 12) : "—"}
                        </td>
                        <td className="px-3 py-2 text-[var(--ps-text-primary)]">
                          {fl.countryCode || "—"} / {fl.authorityCode || fl.examCategory || "—"}
                        </td>
                        <td className="px-3 py-2 font-mono text-[var(--ps-accent)]">{fl.examCode || "—"}</td>
                        <td className="px-3 py-2">
                          <span className="font-semibold text-[var(--ps-text-primary)]">{fl.questionsFound}</span>
                          {" / "}
                          <span className="text-emerald-600">{fl.questionsInserted}</span>
                          {" / "}
                          <span className="text-amber-600">{fl.duplicatesSkipped}</span>
                        </td>
                        <td className="px-3 py-2 text-[var(--ps-text-secondary)]">
                          {fl.embeddedImagesCount ?? 0} imgs · {fl.clinicalCasesUpserted ?? 0} cases
                        </td>
                        <td className="px-3 py-2 font-semibold text-[var(--ps-text-primary)]">
                          {fl.priceInrMinor ? `₹${(fl.priceInrMinor / 100).toLocaleString("en-IN")}` : "—"}
                        </td>
                        <td className="px-3 py-2">
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${statusPillClasses(fl.status)}`}>
                            {fl.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {importBatches.length === 0 && !previewBatch && (
            <p className="text-xs text-[var(--ps-text-secondary)]">
              No normalized import batches logged yet. Click <strong>Dry-Run Preview (22 XMLs)</strong> or <strong>Import &amp; Publish 22 Paid Mocks</strong> above.
            </p>
          )}
        </div>
      )}

      {/* TAB 5: SINGLE-FILE MOODLE XML / GIFT UPLOAD */}
      {tab === "moodle" && (
        <div className="ps-card space-y-5 rounded-2xl p-6 text-xs">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
              <UploadCloud className="h-5 w-5 text-[var(--ps-accent)]" />
              <span>Single-File Moodle Migration (XML &amp; GIFT)</span>
            </h2>
            <p className="mt-1 text-[var(--ps-text-secondary)]">
              All imported Moodle questions enter strictly as <strong>draft</strong> items and require clinical approval before publication. Unsafe XXE DOCTYPE/ENTITY declarations are rejected automatically.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div>
              <label className="mb-1 block font-semibold text-[var(--ps-text-secondary)]">Format</label>
              <select
                value={moodleFormat}
                onChange={(e) => setMoodleFormat(e.target.value as "moodle_xml" | "moodle_gift")}
                className="ps-input w-full px-3 py-2"
              >
                <option value="moodle_xml">Moodle Quiz XML (.xml)</option>
                <option value="moodle_gift">Moodle GIFT (.txt / .gift)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[var(--ps-text-secondary)]">Default Country</label>
              <input
                value={moodleCountry}
                onChange={(e) => setMoodleCountry(e.target.value.toUpperCase())}
                className="ps-input w-full px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[var(--ps-text-secondary)]">Fallback Subject</label>
              <input
                value={moodleSubject}
                onChange={(e) => setMoodleSubject(e.target.value)}
                className="ps-input w-full px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[var(--ps-text-secondary)]">Clinical System</label>
              <input
                value={moodleSystem}
                onChange={(e) => setMoodleSystem(e.target.value)}
                className="ps-input w-full px-3 py-2"
              />
            </div>
          </div>

          <div>
            <p className="mb-1.5 font-semibold text-[var(--ps-text-secondary)]">Target Exam Blueprints</p>
            <div className="flex flex-wrap gap-2">
              {MOODLE_EXAM_CATS.map((cat) => {
                const active = moodleExams.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setMoodleExams((prev) =>
                        prev.includes(cat)
                          ? prev.length > 1
                            ? prev.filter((c) => c !== cat)
                            : prev
                          : [...prev, cat]
                      )
                    }
                    className={`rounded-full border px-3 py-1 font-semibold ${
                      active ? "ps-btn-primary" : "ps-btn-secondary"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="font-semibold text-[var(--ps-text-secondary)]">
                Upload File or Paste Moodle XML / GIFT Source
              </label>
              <input
                type="file"
                accept=".xml,.txt,.gift"
                onChange={(e) => void handleMoodleFile(e)}
                className="text-[11px] text-[var(--ps-text-secondary)]"
              />
            </div>
            <textarea
              rows={7}
              value={moodleContent}
              onChange={(e) => setMoodleContent(e.target.value)}
              placeholder="<quiz>...</quiz> or GIFT blocks"
              className="ps-input w-full p-3 font-mono text-[11px]"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={moodleLoading || !moodleContent.trim()}
              onClick={() => void handleMoodleImport(true)}
              className="ps-btn-secondary px-4 py-2 font-semibold disabled:opacity-50"
            >
              {moodleLoading ? "Validating..." : "Dry-Run Validation"}
            </button>
            <button
              type="button"
              disabled={moodleLoading || !moodleContent.trim()}
              onClick={() => void handleMoodleImport(false)}
              className="ps-btn-primary px-4 py-2 font-semibold disabled:opacity-50"
            >
              Import Questions as Drafts
            </button>
          </div>

          {moodleReport && (
            <div className="ps-card-muted space-y-2 rounded-xl p-4">
              <p className="font-semibold text-[var(--ps-text-primary)]">
                {moodleReport.dryRun ? "Dry-Run Preview" : "Import Summary"} — Parsed:{" "}
                {moodleReport.summary.totalParsed} · Imported: {moodleReport.summary.importedCount} ·
                Duplicates Skipped: {moodleReport.summary.duplicateCount} · Parse Errors:{" "}
                {moodleReport.summary.errorCount}
              </p>
              {moodleReport.errors.length > 0 && (
                <div className="space-y-1 text-rose-600">
                  {moodleReport.errors.map((errItem, idx) => (
                    <p key={idx}>
                      Item #{errItem.index}: {errItem.reason}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: PACKAGES */}
      {tab === "packages" && (
        <div className="ps-card rounded-2xl p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
            <Package className="h-5 w-5 text-[var(--ps-accent)]" />
            <span>Mock Packages &amp; Clinical Publish Gate ({packages.length})</span>
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {packages.map((p) => (
              <div
                key={p.code}
                className="ps-card-muted flex items-center justify-between gap-2 rounded-xl p-3.5 text-xs"
              >
                <div>
                  <strong className="text-[var(--ps-text-primary)]">{p.name}</strong>
                  <p className="text-[var(--ps-text-secondary)]">
                    {p.status} · {p.validityDays}d ·{" "}
                    {p.prices
                      .map((pr) => `${pr.currency} ${(pr.amountMinorUnits / 100).toLocaleString()}`)
                      .join(" / ")}
                  </p>
                </div>
                {p.status === "draft" && (
                  <button
                    type="button"
                    onClick={() => void handlePublishPackage(p.code)}
                    className="ps-btn-primary shrink-0 px-3 py-1.5 text-[11px] font-semibold"
                  >
                    Verify &amp; Publish
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL 1: MOCK TEST INSPECTOR ("Check Questions") */}
      {inspectedExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
          <div className="ps-card flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ps-border)] px-6 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <strong className="font-mono text-xs text-[var(--ps-accent)]">
                    {inspectedExam.examination.examCode}
                  </strong>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${statusPillClasses(inspectedExam.examination.status)}`}>
                    {inspectedExam.examination.status}
                  </span>
                </div>
                <h3 className="mt-0.5 text-base font-semibold text-[var(--ps-text-primary)]">
                  {inspectedExam.examination.title}
                </h3>
                <p className="text-[11px] text-[var(--ps-text-secondary)]">
                  {inspectedExam.examination.examCategory} · {inspectedExam.examination.countryCode} ·{" "}
                  {inspectedExam.examination.totalQuestions ?? 0} questions ·{" "}
                  {Math.max(1, Math.round((inspectedExam.examination.totalDurationSeconds ?? 3600) / 60))} mins ·{" "}
                  {(inspectedExam.examination.prices || [])
                    .map((p) => `${p.currency} ${(p.amountMinorUnits / 100).toLocaleString()}`)
                    .join(" / ")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleOpenEditExam(inspectedExam.examination._id)}
                  className="ps-btn-secondary inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit Mock Test</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInspectedExam(null)}
                  className="ps-btn-secondary p-1.5"
                  aria-label="Close mock test inspector"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="border-b border-[var(--ps-border)] px-6 py-3">
              <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-[var(--ps-text-muted)]" />
                <input
                  value={inspectorSearch}
                  onChange={(e) => setInspectorSearch(e.target.value)}
                  placeholder="Filter questions inside this mock test by code, stem, topic, or option..."
                  className="ps-input w-full py-2 pr-3 pl-8 text-xs"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              {inspectedExam.sections.map((sec) => {
                const needle = inspectorSearch.trim().toLowerCase();
                const visibleQs = sec.questions.filter((q) => {
                  if (!needle) return true;
                  return (
                    q.questionCode.toLowerCase().includes(needle) ||
                    (q.questionText || "").toLowerCase().includes(needle) ||
                    q.subject.toLowerCase().includes(needle) ||
                    q.topic.toLowerCase().includes(needle)
                  );
                });
                return (
                  <div key={sec.sectionIndex} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-[var(--ps-text-primary)]">
                        {sec.title} ({visibleQs.length} of {sec.questions.length})
                      </h4>
                      <span className="text-[11px] text-[var(--ps-text-secondary)]">
                        {Math.round(sec.durationSeconds / 60)} min
                      </span>
                    </div>
                    <div className="space-y-3">
                      {visibleQs.map((q, idx) => (
                        <div key={q._id} className="ps-card-muted rounded-xl p-4 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded bg-[var(--ps-surface)] px-2 py-0.5 font-bold text-[var(--ps-text-primary)] border border-[var(--ps-border)]">
                                Q{idx + 1}
                              </span>
                              <span className="font-mono font-semibold text-[var(--ps-accent)]">
                                {q.questionCode}
                              </span>
                              <span className="text-[11px] text-[var(--ps-text-secondary)]">
                                {q.subject} · {q.topic} ({q.difficulty})
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleOpenEditQuestion(q)}
                                className="ps-btn-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[10px]"
                              >
                                <Pencil className="h-3 w-3" />
                                <span>Edit Question</span>
                              </button>
                              <button
                                type="button"
                                disabled={actionBusy === `rm-q-${q._id}`}
                                onClick={() => void handleRemoveQuestionFromInspectedExam(q._id, q.questionCode)}
                                className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1 text-[10px] font-semibold text-rose-600 hover:bg-rose-500/20"
                              >
                                Remove
                              </button>
                            </div>
                          </div>

                          {q.clinicalCase && (
                            <div className="rounded-lg border border-[var(--ps-border)] bg-[var(--ps-surface)] p-2.5 text-[11px]">
                              <strong className="text-[var(--ps-blue)]">
                                {q.clinicalCase.caseCode} — {q.clinicalCase.title}
                              </strong>
                              {q.clinicalCase.clinicalVignette && (
                                <p className="mt-1 whitespace-pre-wrap text-[var(--ps-text-secondary)]">
                                  {q.clinicalCase.clinicalVignette}
                                </p>
                              )}
                            </div>
                          )}

                          <p className="font-medium whitespace-pre-wrap text-[var(--ps-text-primary)]">
                            {q.questionText}
                          </p>

                          {q.options && q.options.length > 0 && (
                            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                              {q.options.map((opt) => {
                                const isCorrect =
                                  opt.key.trim().toUpperCase() ===
                                  (q.correctOptionKey || "").trim().toUpperCase();
                                return (
                                  <div
                                    key={opt.key}
                                    className={`rounded-lg border px-2.5 py-1.5 ${
                                      isCorrect
                                        ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 font-semibold"
                                        : "border-[var(--ps-border)] bg-[var(--ps-surface)] text-[var(--ps-text-secondary)]"
                                    }`}
                                  >
                                    <span className="font-mono font-bold mr-1.5">{opt.key}.</span>
                                    <span>{opt.text}</span>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {q.correctRationale && (
                            <p className="text-[11px] text-[var(--ps-text-secondary)]">
                              <strong className="text-[var(--ps-text-primary)]">Rationale:</strong>{" "}
                              {q.correctRationale}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT MOCK TEST */}
      {editingExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveEditExam}
            className="ps-card flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl text-xs"
          >
            <div className="flex items-center justify-between border-b border-[var(--ps-border)] px-6 py-4">
              <div>
                <strong className="font-mono text-[var(--ps-accent)]">{editingExam.examCode}</strong>
                <h3 className="text-base font-semibold text-[var(--ps-text-primary)]">
                  Edit Paid Mock Examination
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingExam(null)}
                className="ps-btn-secondary p-1.5"
                aria-label="Close mock test editor"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Exam Code</span>
                  <input
                    required
                    value={editingExam.examCode}
                    onChange={(e) => setEditingExam((p) => p && { ...p, examCode: e.target.value })}
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Title</span>
                  <input
                    required
                    value={editingExam.title}
                    onChange={(e) => setEditingExam((p) => p && { ...p, title: e.target.value })}
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Blueprint</span>
                  <select
                    value={editingExam.examCategory}
                    onChange={(e) => {
                      const cat = e.target.value;
                      setEditingExam(
                        (p) =>
                          p && {
                            ...p,
                            examCategory: cat,
                            countryCode: EXAM_CATEGORY_DEFAULT_COUNTRY[cat] || p.countryCode,
                          }
                      );
                    }}
                    className="ps-input w-full px-3 py-2"
                  >
                    {MOODLE_EXAM_CATS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Layout Profile</span>
                  <select
                    value={editingExam.layoutProfile}
                    onChange={(e) => setEditingExam((p) => p && { ...p, layoutProfile: e.target.value })}
                    className="ps-input w-full px-3 py-2"
                  >
                    {LAYOUT_PROFILES.map((lp) => (
                      <option key={lp} value={lp}>{lp}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Status</span>
                  <select
                    value={editingExam.status}
                    onChange={(e) =>
                      setEditingExam(
                        (p) =>
                          p && {
                            ...p,
                            status: e.target.value as "draft" | "published" | "archived",
                          }
                      )
                    }
                    className="ps-input w-full px-3 py-2"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">INR Price (&gt; 0)</span>
                  <input
                    type="number"
                    min={1}
                    value={editingExam.priceInr}
                    onChange={(e) =>
                      setEditingExam((p) => p && { ...p, priceInr: Number(e.target.value) || 0 })
                    }
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">USD Price (&gt; 0)</span>
                  <input
                    type="number"
                    min={1}
                    value={editingExam.priceUsd}
                    onChange={(e) =>
                      setEditingExam((p) => p && { ...p, priceUsd: Number(e.target.value) || 0 })
                    }
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Validity (Days)</span>
                  <input
                    type="number"
                    min={1}
                    max={730}
                    value={editingExam.validityDays}
                    onChange={(e) =>
                      setEditingExam((p) => p && { ...p, validityDays: Number(e.target.value) || 90 })
                    }
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Section Title</span>
                  <input
                    required
                    value={editingExam.sectionTitle}
                    onChange={(e) => setEditingExam((p) => p && { ...p, sectionTitle: e.target.value })}
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Duration (Minutes)</span>
                  <input
                    type="number"
                    min={1}
                    value={editingExam.durationMinutes}
                    onChange={(e) =>
                      setEditingExam((p) => p && { ...p, durationMinutes: Number(e.target.value) || 60 })
                    }
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
              </div>

              <div className="ps-card-muted rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-[var(--ps-text-primary)]">
                    Assigned Questions ({editingExam.selectedQuestionIds.length})
                  </strong>
                  <div className="relative w-full sm:w-72">
                    <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-[var(--ps-text-muted)]" />
                    <input
                      value={editExamBankSearch}
                      onChange={(e) => setEditExamBankSearch(e.target.value)}
                      placeholder={`Search approved ${editingExam.examCategory} Qs to add...`}
                      className="ps-input w-full py-1.5 pr-3 pl-8"
                    />
                  </div>
                </div>

                {editExamBankPool.length > 0 && (
                  <div className="max-h-36 overflow-y-auto space-y-1 rounded-lg border border-[var(--ps-border)] bg-[var(--ps-surface)] p-2">
                    {editExamBankPool.map((q) => {
                      const alreadyIn = editingExam.selectedQuestionIds.includes(q._id);
                      return (
                        <div key={q._id} className="flex items-center justify-between gap-2 py-0.5">
                          <span className="truncate text-[var(--ps-text-primary)]">
                            <strong className="font-mono text-[var(--ps-accent)] mr-1.5">{q.questionCode}</strong>
                            {q.questionText || `${q.subject} · ${q.topic}`}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingExam((p) => {
                                if (!p) return p;
                                if (alreadyIn) {
                                  return {
                                    ...p,
                                    selectedQuestionIds: p.selectedQuestionIds.filter((id) => id !== q._id),
                                    selectedQuestionsPreview: p.selectedQuestionsPreview.filter(
                                      (x) => x._id !== q._id
                                    ),
                                  };
                                }
                                return {
                                  ...p,
                                  selectedQuestionIds: [...p.selectedQuestionIds, q._id],
                                  selectedQuestionsPreview: [...p.selectedQuestionsPreview, q],
                                };
                              })
                            }
                            className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold ${
                              alreadyIn
                                ? "border border-rose-500/35 bg-rose-500/10 text-rose-600"
                                : "bg-emerald-600 text-white"
                            }`}
                          >
                            {alreadyIn ? "Remove" : "+ Add"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="max-h-40 overflow-y-auto space-y-1 rounded-lg border border-[var(--ps-border)] bg-[var(--ps-surface)] p-2">
                  {editingExam.selectedQuestionsPreview.map((q, idx) => (
                    <div key={q._id} className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate text-[var(--ps-text-secondary)]">
                        <strong className="text-[var(--ps-text-primary)] mr-1.5">#{idx + 1}</strong>
                        <span className="font-mono text-[var(--ps-accent)] mr-1.5">{q.questionCode}</span>
                        {q.questionText || `${q.subject} · ${q.topic}`}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingExam((p) =>
                            p
                              ? {
                                  ...p,
                                  selectedQuestionIds: p.selectedQuestionIds.filter(
                                    (id) => id !== q._id
                                  ),
                                  selectedQuestionsPreview: p.selectedQuestionsPreview.filter(
                                    (x) => x._id !== q._id
                                  ),
                                }
                              : p
                          )
                        }
                        className="shrink-0 text-rose-600 hover:underline font-semibold"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[var(--ps-border)] px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingExam(null)}
                className="ps-btn-secondary px-4 py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionBusy === "save-exam-edit"}
                className="ps-btn-primary px-5 py-2 font-semibold"
              >
                {actionBusy === "save-exam-edit" ? "Saving..." : "Save Mock Test Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 3: CHECK / EDIT QUESTION */}
      {editingQuestion && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveEditQuestion}
            className="ps-card flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl text-xs"
          >
            <div className="flex items-center justify-between border-b border-[var(--ps-border)] px-6 py-4">
              <div>
                <strong className="font-mono text-[var(--ps-accent)]">{editingQuestion.questionCode}</strong>
                <h3 className="text-base font-semibold text-[var(--ps-text-primary)]">
                  Inspect &amp; Edit Question
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="ps-btn-secondary p-1.5"
                aria-label="Close question editor"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Subject</span>
                  <input
                    required
                    value={editingQuestion.subject}
                    onChange={(e) => setEditingQuestion((p) => p && { ...p, subject: e.target.value })}
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Topic</span>
                  <input
                    required
                    value={editingQuestion.topic}
                    onChange={(e) => setEditingQuestion((p) => p && { ...p, topic: e.target.value })}
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Difficulty</span>
                  <select
                    value={editingQuestion.difficulty}
                    onChange={(e) =>
                      setEditingQuestion(
                        (p) =>
                          p && {
                            ...p,
                            difficulty: e.target.value as "easy" | "moderate" | "hard",
                          }
                      )
                    }
                    className="ps-input w-full px-3 py-2"
                  >
                    <option value="easy">Easy</option>
                    <option value="moderate">Moderate</option>
                    <option value="hard">Hard</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-semibold text-[var(--ps-text-secondary)]">Question Stem</span>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={editingQuestion.questionText}
                  onChange={(e) =>
                    setEditingQuestion((p) => p && { ...p, questionText: e.target.value })
                  }
                  className="ps-input w-full px-3 py-2"
                />
              </label>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Option A</span>
                  <input
                    required
                    value={editingQuestion.optA}
                    onChange={(e) => setEditingQuestion((p) => p && { ...p, optA: e.target.value })}
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Option B</span>
                  <input
                    required
                    value={editingQuestion.optB}
                    onChange={(e) => setEditingQuestion((p) => p && { ...p, optB: e.target.value })}
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Option C</span>
                  <input
                    value={editingQuestion.optC}
                    onChange={(e) => setEditingQuestion((p) => p && { ...p, optC: e.target.value })}
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Option D</span>
                  <input
                    value={editingQuestion.optD}
                    onChange={(e) => setEditingQuestion((p) => p && { ...p, optD: e.target.value })}
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="space-y-1">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Correct Option</span>
                  <select
                    value={editingQuestion.correctOptionKey}
                    onChange={(e) =>
                      setEditingQuestion((p) => p && { ...p, correctOptionKey: e.target.value })
                    }
                    className="ps-input w-full px-3 py-2"
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-semibold text-[var(--ps-text-secondary)]">Clinical System</span>
                  <input
                    required
                    value={editingQuestion.clinicalSystem}
                    onChange={(e) =>
                      setEditingQuestion((p) => p && { ...p, clinicalSystem: e.target.value })
                    }
                    className="ps-input w-full px-3 py-2"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-semibold text-[var(--ps-text-secondary)]">Clinical Rationale</span>
                <textarea
                  required
                  minLength={5}
                  rows={3}
                  value={editingQuestion.correctRationale}
                  onChange={(e) =>
                    setEditingQuestion((p) => p && { ...p, correctRationale: e.target.value })
                  }
                  className="ps-input w-full px-3 py-2"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[var(--ps-border)] px-6 py-4">
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="ps-btn-secondary px-4 py-2 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionBusy === "save-q-edit"}
                className="ps-btn-primary px-5 py-2 font-semibold"
              >
                {actionBusy === "save-q-edit" ? "Saving..." : "Save Question"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function AdminExamsPage() {
  return (
    <AdminPortalShell
      title="Mock Tests, Question Bank & XML Import"
      subtitle="22-XML Reconciliation, Clinical Cases, Paid Exam Builder & Review Governance"
    >
      <Suspense fallback={<div className="text-xs text-[var(--ps-text-secondary)]">Loading examination workspace...</div>}>
        <AdminExamsContent />
      </Suspense>
    </AdminPortalShell>
  );
}
