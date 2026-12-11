"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Award, CheckCircle2, ClipboardList, FileSpreadsheet, Package } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { apiClient, ApiClientError } from "@/lib/apiClient";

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
  layoutProfile: string;
  mode: string;
  status: string;
  isFreeDiagnostic: boolean;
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
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadData = async () => {
    const [qRes, cRes, eRes, pRes] = await Promise.all([
      apiClient.get<{ questions: QuestionItem[] }>("/question-bank").catch(() => ({ questions: [] })),
      apiClient.get<{ clinicalCases: ClinicalCaseItem[] }>("/clinical-cases").catch(() => ({ clinicalCases: [] })),
      apiClient.get<{ examinations: ExamItem[] }>("/examinations").catch(() => ({ examinations: [] })),
      apiClient.get<{ packages: PackageAdminItem[] }>("/packages/admin/all").catch(() => ({ packages: [] })),
    ]);
    setQuestions(qRes.questions);
    setCases(cRes.clinicalCases);
    setExams(eRes.examinations);
    setPackages(pRes.packages);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["questions", `Question Bank (${questions.length})`],
          ["cases", `Clinical Cases (${cases.length})`],
          ["builder", `Exam Builder (${exams.length})`],
          ["packages", `Packages (${packages.length})`],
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
                className="rounded-xl border border-white/10 bg-[#050E1D] p-4 text-xs space-y-1"
              >
                <div className="flex justify-between">
                  <strong className="font-mono text-[#FFE5A0]">{ex.examCode}</strong>
                  <span className="text-emerald-300 uppercase">{ex.status}</span>
                </div>
                <p className="font-medium text-white">{ex.title}</p>
                <p className="text-[11px] text-slate-400">
                  Category: {ex.examCategory} · Layout: {ex.layoutProfile} ·{" "}
                  {ex.isFreeDiagnostic ? "Free Diagnostic" : ex.mode}
                </p>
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
