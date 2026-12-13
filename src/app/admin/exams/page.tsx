"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardList,
  Database,
  FileSpreadsheet,
  Layers,
  Package,
  Plus,
  RotateCcw,
  Search,
  UploadCloud,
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

interface QuestionItem {
  _id: string;
  questionCode: string;
  questionText?: string;
  subject: string;
  topic: string;
  clinicalSystem?: string;
  countryCode?: string;
  difficulty: string;
  questionType?: string;
  mediaUrls?: string[];
  approvalStatus: string;
  examCategories: string[];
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
    case "builder":
    case "create":
    case "tests":
      return "builder";
    case "imports":
    case "xml-import":
    case "history":
      return "imports";
    case "moodle":
      return "moodle";
    case "packages":
      return "packages";
    case "questions":
    case "bank":
    default:
      return "questions";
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

  // Question Bank filters & creation
  const [qFilterExam, setQFilterExam] = useState("ALL");
  const [qFilterStatus, setQFilterStatus] = useState("ALL");
  const [qSearch, setQSearch] = useState("");
  const [showCreateQuestion, setShowCreateQuestion] = useState(false);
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

  const loadData = async () => {
    const [qRes, cRes, eRes, pRes, bRes] = await Promise.all([
      apiClient.get<{ questions: QuestionItem[] }>("/question-bank").catch(() => ({ questions: [] })),
      apiClient.get<{ clinicalCases: ClinicalCaseItem[] }>("/clinical-cases").catch(() => ({ clinicalCases: [] })),
      apiClient.get<{ examinations: ExamItem[] }>("/examinations?includeAll=true").catch(() => ({ examinations: [] })),
      apiClient.get<{ packages: PackageAdminItem[] }>("/packages/admin/all").catch(() => ({ packages: [] })),
      apiClient.get<{ batches: ImportBatchItem[] }>("/imports/batches").catch(() => ({ batches: [] })),
    ]);
    setQuestions(qRes.questions);
    setCases(cRes.clinicalCases);
    setExams(eRes.examinations);
    setPackages(pRes.packages);
    setImportBatches(bRes.batches);
  };

  useEffect(() => {
    void loadData();
  }, []);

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

  const handleCreateExamWizard = async () => {
    setActionBusy("create-exam");
    clearAlerts();
    try {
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
      await apiClient.post("/examinations", {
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
      setFeedback(`Created paid draft mock test ${examForm.examCode.trim().toUpperCase()}. Click 'Publish Exam' when ready.`);
      setShowExamWizard(false);
      setWizardStep(1);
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

  const approvedQuestionsForWizard = useMemo(
    () =>
      questions.filter(
        (q) =>
          q.approvalStatus === "approved" &&
          (q.examCategories.includes(examForm.examCategory) || q.examCategories.length === 0)
      ),
    [questions, examForm.examCategory]
  );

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
            {questions.length}
          </p>
          <p className="mt-1 text-[11px] text-emerald-600 font-medium">
            {questions.filter((q) => q.approvalStatus === "approved").length} clinically approved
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
          ["questions", `Question Bank (${questions.length})`],
          ["cases", `Clinical Cases (${cases.length})`],
          ["builder", `Mock Tests & Builder (${exams.length})`],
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
                onChange={(e) => setQSearch(e.target.value)}
                placeholder="Search code, stem, topic..."
                className="ps-input w-full py-2 pr-3 pl-8"
              />
            </div>
            <select value={qFilterExam} onChange={(e) => setQFilterExam(e.target.value)} className="ps-input px-3 py-2">
              <option value="ALL">All Exam Blueprints</option>
              {MOODLE_EXAM_CATS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select value={qFilterStatus} onChange={(e) => setQFilterStatus(e.target.value)} className="ps-input px-3 py-2">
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
                    <button type="button" onClick={() => setWizardStep(2)} className="ps-btn-primary px-4 py-2">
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
                    <button
                      type="button"
                      onClick={() =>
                        setExamForm((p) => ({
                          ...p,
                          selectedQuestionIds: approvedQuestionsForWizard.slice(0, 10).map((q) => q._id),
                        }))
                      }
                      className="ps-btn-secondary px-3 py-1 text-[11px]"
                    >
                      Select First 10 Approved
                    </button>
                  </div>
                  <div className="max-h-44 overflow-y-auto space-y-1.5 rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface)] p-2.5">
                    {approvedQuestionsForWizard.slice(0, 40).map((q) => {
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
                          <span className="font-mono text-[11px] text-[var(--ps-accent)]">{q.questionCode}</span>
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
                      {actionBusy === "create-exam" ? "Creating Paid Draft..." : "Create Paid Draft Exam"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {exams.map((ex) => (
              <div key={ex._id} className="ps-card-muted rounded-xl p-4 text-xs space-y-2">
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
                  {ex.totalQuestions ?? 0} questions · {ex.validityDays ?? 90}d validity
                </p>
                <div className="flex items-center justify-between pt-1">
                  {ex.prices && ex.prices.length > 0 ? (
                    <span className="text-[11px] font-bold text-[var(--ps-accent)]">
                      {ex.prices
                        .map((p) => `${p.currency} ${(p.amountMinorUnits / 100).toLocaleString()}`)
                        .join(" / ")}
                    </span>
                  ) : (
                    <span className="text-[11px] text-rose-600 font-semibold">Missing Paid Pricing</span>
                  )}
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
                </div>
              </div>
            ))}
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
                className="ps-btn-primary px-4 py-2 text-xs font-semibold disabled:opacity-50"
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
