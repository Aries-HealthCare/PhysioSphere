"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Award, CheckCircle2, ClipboardList, Database, FileSpreadsheet, Package, UploadCloud } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { apiClient, ApiClientError } from "@/lib/apiClient";

const MOODLE_EXAM_CATS = ["NPTE", "CPTE_WRITTEN", "APC_WRITTEN", "DHA", "DOH", "MOHAP"] as const;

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
  subject: string;
  topic: string;
  difficulty: string;
  approvalStatus: string;
  examCategories: string[];
}

interface ClinicalCaseItem {
  _id: string;
  caseCode: string;
  examCategory: string;
  title: string;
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
  prices?: { currency: string; amountMinorUnits: number }[];
  layoutProfile: string;
  mode: string;
  status: string;
  isFreeDiagnostic: boolean;
}

interface ImportBatchItem {
  batchCode: string;
  importType: string;
  status: string;
  completedAt: string;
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
  fileLogs: {
    fileName: string;
    countryCode: string | null;
    examCategory: string | null;
    examCode: string | null;
    questionsFound: number;
    questionsInserted: number;
    duplicatesSkipped: number;
    status: string;
  }[];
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

function AdminExamsContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "questions");
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [cases, setCases] = useState<ClinicalCaseItem[]>([]);
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [packages, setPackages] = useState<PackageAdminItem[]>([]);
  const [importBatches, setImportBatches] = useState<ImportBatchItem[]>([]);
  const [batchLoading, setBatchLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Moodle Migration state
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
    if (t) setTab(t);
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

  const handleRunXmlBatchImport = async () => {
    setBatchLoading(true);
    setFeedback(null);
    try {
      const res = await apiClient.post<{ batch: ImportBatchItem }>("/imports/xml-batch", {});
      setFeedback(
        `Normalized XML Batch ${res.batch.batchCode} finished: ${res.batch.summary.filesProcessed} files, ${res.batch.summary.examsUpserted} paid exams upserted.`
      );
      await loadData();
    } catch (err) {
      setFeedback(err instanceof ApiClientError ? err.message : "XML batch import failed.");
    } finally {
      setBatchLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handlePublishPackage = async (code: string) => {
    try {
      await apiClient.patch(`/packages/${code}`, {
        clinicallyVerified: true,
        status: "published",
      });
      await loadData();
      setFeedback(`Clinically verified & published package ${code}.`);
    } catch (err) {
      setFeedback(
        err instanceof ApiClientError ? err.message : "Insufficient permissions to publish."
      );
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
    setFeedback(null);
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
      setFeedback(err instanceof ApiClientError ? err.message : "Moodle import failed.");
    } finally {
      setMoodleLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["questions", `Question Bank (${questions.length})`],
          ["moodle", "Moodle Migration (XML / GIFT)"],
          ["cases", `Clinical Cases (${cases.length})`],
          ["builder", `Exam Builder (${exams.length})`],
          ["packages", `Packages (${packages.length})`],
          ["imports", `Import Validation Logs (${importBatches.length})`],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-xl px-4 py-2 font-semibold ${
              tab === k
                ? "bg-[#D4AF37] text-[#071426]"
                : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {tab === "questions" && (
        <div className="glass-obsidian rounded-3xl p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <ClipboardList className="h-5 w-5 text-[#38BDF8]" />
            <span>Enterprise Question Bank ({questions.length})</span>
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {questions.map((q) => (
              <div
                key={q._id}
                className="rounded-xl border border-white/10 bg-[#050E1D] p-3.5 text-xs"
              >
                <div className="flex justify-between">
                  <strong className="font-mono text-[#FFE5A0]">{q.questionCode}</strong>
                  <span className="text-[#38BDF8] uppercase">{q.approvalStatus}</span>
                </div>
                <p className="mt-1 text-slate-300">
                  {q.subject} · {q.topic} ({q.difficulty})
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Exams: {q.examCategories.join(", ")}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "moodle" && (
        <div className="glass-obsidian space-y-5 rounded-3xl p-6 text-xs">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <UploadCloud className="h-5 w-5 text-[#D4AF37]" />
              <span>Moodle Question Bank Migration (XML &amp; GIFT)</span>
            </h2>
            <p className="mt-1 text-slate-300">
              All imported Moodle questions enter strictly as <strong>draft</strong> items and require clinical review approval before they can appear in any published mock test or student topic drill.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div>
              <label className="mb-1 block font-semibold text-slate-300">Format</label>
              <select
                value={moodleFormat}
                onChange={(e) => setMoodleFormat(e.target.value as "moodle_xml" | "moodle_gift")}
                className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-white"
              >
                <option value="moodle_xml">Moodle Quiz XML (.xml)</option>
                <option value="moodle_gift">Moodle GIFT (.txt / .gift)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-300">Default Country</label>
              <input
                value={moodleCountry}
                onChange={(e) => setMoodleCountry(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-300">Fallback Subject</label>
              <input
                value={moodleSubject}
                onChange={(e) => setMoodleSubject(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-300">Clinical System</label>
              <input
                value={moodleSystem}
                onChange={(e) => setMoodleSystem(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2 text-white"
              />
            </div>
          </div>

          <div>
            <p className="mb-1.5 font-semibold text-slate-300">Target Exam Blueprints</p>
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
                      active
                        ? "border-[#D4AF37] bg-[#D4AF37]/20 text-[#FFE5A0]"
                        : "border-white/15 bg-white/5 text-slate-300"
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
              <label className="font-semibold text-slate-300">
                Upload File or Paste Moodle XML / GIFT Source
              </label>
              <input
                type="file"
                accept=".xml,.txt,.gift"
                onChange={(e) => void handleMoodleFile(e)}
                className="text-[11px] text-slate-300"
              />
            </div>
            <textarea
              rows={8}
              value={moodleContent}
              onChange={(e) => setMoodleContent(e.target.value)}
              placeholder="<quiz>...</quiz> or GIFT blocks"
              className="w-full rounded-2xl border border-white/15 bg-[#050E1D] p-3 font-mono text-[11px] text-white"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={moodleLoading || !moodleContent.trim()}
              onClick={() => void handleMoodleImport(true)}
              className="btn-cerulean rounded-xl px-4 py-2 font-semibold disabled:opacity-50"
            >
              {moodleLoading ? "Validating..." : "Dry-Run Validation"}
            </button>
            <button
              type="button"
              disabled={moodleLoading || !moodleContent.trim()}
              onClick={() => void handleMoodleImport(false)}
              className="btn-gold rounded-xl px-4 py-2 font-semibold disabled:opacity-50"
            >
              Import Questions as Drafts
            </button>
          </div>

          {moodleReport && (
            <div className="space-y-2 rounded-2xl border border-white/15 bg-[#050E1D] p-4">
              <p className="font-semibold text-[#FFE5A0]">
                {moodleReport.dryRun ? "Dry-Run Preview" : "Import Summary"} — Parsed:{" "}
                {moodleReport.summary.totalParsed} · Imported: {moodleReport.summary.importedCount} ·
                Duplicates Skipped: {moodleReport.summary.duplicateCount} · Parse Errors:{" "}
                {moodleReport.summary.errorCount}
              </p>
              {moodleReport.errors.length > 0 && (
                <div className="space-y-1 text-rose-300">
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

      {tab === "cases" && (
        <div className="glass-obsidian rounded-3xl p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <FileSpreadsheet className="h-5 w-5 text-[#D4AF37]" />
            <span>Clinical Case Vignette Bank ({cases.length})</span>
          </h2>
          <div className="mt-4 space-y-2.5">
            {cases.map((c) => (
              <div
                key={c._id}
                className="flex flex-wrap items-center justify-between rounded-xl border border-white/10 bg-[#050E1D] p-3.5 text-xs"
              >
                <div>
                  <span className="font-mono text-[#D4AF37]">{c.caseCode}</span>
                  <strong className="ml-2 text-white">{c.title}</strong>
                  <span className="ml-2 text-slate-400">({c.examCategory})</span>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 uppercase text-[#38BDF8]">
                  {c.approvalStatus}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "builder" && (
        <div className="glass-obsidian rounded-3xl p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Award className="h-5 w-5 text-[#38BDF8]" />
            <span>Mock Examinations &amp; Official Layout Profiles ({exams.length})</span>
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {exams.map((ex) => (
              <div
                key={ex._id}
                className="rounded-xl border border-white/10 bg-[#050E1D] p-4 text-xs space-y-1.5"
              >
                <div className="flex justify-between gap-2">
                  <strong className="font-mono text-[#FFE5A0]">{ex.examCode}</strong>
                  <div className="flex items-center gap-2">
                    {ex.countryCode && (
                      <span className="rounded bg-[#102B50] px-1.5 py-0.5 text-[10px] font-semibold text-[#38BDF8]">
                        {ex.countryCode}
                      </span>
                    )}
                    <span className="text-emerald-300 uppercase">{ex.status}</span>
                  </div>
                </div>
                <p className="font-medium text-white">{ex.title}</p>
                <p className="text-[11px] text-slate-400">
                  Category: {ex.examCategory} · Layout: {ex.layoutProfile} ·{" "}
                  {ex.difficultyTier ? `${ex.difficultyTier.toUpperCase()} · ` : ""}
                  {ex.validityDays ?? 90}d validity
                </p>
                {ex.prices && ex.prices.length > 0 && (
                  <p className="text-[11px] font-semibold text-[#FFE5A0]">
                    {ex.prices
                      .map((p) => `${p.currency} ${(p.amountMinorUnits / 100).toLocaleString()}`)
                      .join(" / ")}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "packages" && (
        <div className="glass-obsidian rounded-3xl p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Package className="h-5 w-5 text-[#D4AF37]" />
            <span>Mock Packages &amp; Clinical Publish Gate ({packages.length})</span>
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {packages.map((p) => (
              <div
                key={p.code}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#050E1D] p-3.5 text-xs"
              >
                <div>
                  <strong className="text-white">{p.name}</strong>
                  <p className="text-slate-400">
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
                    className="btn-gold shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-semibold"
                  >
                    Verify &amp; Publish
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {tab === "imports" && (
        <div className="glass-obsidian rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-white">
                <Database className="h-5 w-5 text-[#38BDF8]" />
                <span>Normalized Import Validation Logs ({importBatches.length})</span>
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Tracks all 22 XML mock test files and Excel workbook imports with per-file pricing, validity, country tags, and deduplication metrics.
              </p>
            </div>
            <button
              type="button"
              disabled={batchLoading}
              onClick={() => void handleRunXmlBatchImport()}
              className="btn-gold rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {batchLoading ? "Importing 22 XML Files…" : "Run 22-XML Paid Mock Batch Import"}
            </button>
          </div>

          {importBatches.length === 0 ? (
            <p className="text-xs text-slate-400">
              No normalized import batches logged yet. Click &ldquo;Run 22-XML Paid Mock Batch Import&rdquo; above to import and validate all mock test files.
            </p>
          ) : (
            <div className="space-y-4">
              {importBatches.map((b) => (
                <div
                  key={b.batchCode}
                  className="rounded-2xl border border-white/10 bg-[#050E1D] p-4 text-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <strong className="font-mono text-[#FFE5A0]">{b.batchCode}</strong>
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-slate-300">
                        {b.importType}
                      </span>
                    </div>
                    <span className="text-emerald-300 uppercase">{b.status}</span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Files: {b.summary.filesProcessed} · Parsed Qs: {b.summary.questionsParsed} · Inserted Qs:{" "}
                    {b.summary.questionsInserted} · Deduplicated: {b.summary.questionsDeduplicated} · Paid Exams:{" "}
                    {b.summary.examsUpserted} · Services: {b.summary.servicesUpserted} · Errors: {b.summary.errorCount}
                  </p>
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    {b.fileLogs.slice(0, 8).map((fl) => (
                      <div
                        key={`${b.batchCode}-${fl.fileName}`}
                        className="flex items-center justify-between rounded-lg border border-white/10 bg-[#071426] px-3 py-2 text-[11px]"
                      >
                        <span className="truncate pr-2 text-white">{fl.fileName}</span>
                        <span className="shrink-0 font-mono text-[#38BDF8]">
                          {fl.countryCode || "—"} · {fl.questionsFound} Qs · {fl.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminExamsPage() {
  return (
    <AdminPortalShell
      title="Examination Engine & Packages"
      subtitle="Question Bank Approval, Clinical Cases, Blueprints & Package Governance"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading examination engine...</div>}>
        <AdminExamsContent />
      </Suspense>
    </AdminPortalShell>
  );
}
