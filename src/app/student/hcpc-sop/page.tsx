"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Download, FileCheck2, Loader2, Save, Send } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface SopEntry {
  standardCode: string;
  domainTitle: string;
  standardText: string;
  primaryQualificationEvidence: string;
  furtherEducationEvidence: string;
  professionalExperienceEvidence: string;
  documentReferences: {
    documentId: string;
    documentTitle: string;
    pageNumber: string;
    paragraphRef: string;
  }[];
  learningOutcomes: string;
  missingEvidence: string;
  entryStatus: string;
  reviewerComments: string | null;
}

interface SopMappingData {
  version: number;
  status: string;
  entries: SopEntry[];
}

interface DocOption {
  _id: string;
  title: string;
  category: string;
}

function HcpcSopContent() {
  const [mapping, setMapping] = useState<SopMappingData | null>(null);
  const [docs, setDocs] = useState<DocOption[]>([]);
  const [activeCode, setActiveCode] = useState<string>("1.1");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [primaryEv, setPrimaryEv] = useState("");
  const [furtherEv, setFurtherEv] = useState("");
  const [expEv, setExpEv] = useState("");
  const [learningOutcomes, setLearningOutcomes] = useState("");
  const [missingEvidence, setMissingEvidence] = useState("");
  const [refDocId, setRefDocId] = useState("");
  const [refPage, setRefPage] = useState("1");
  const [refParagraph, setRefParagraph] = useState("");

  useEffect(() => {
    Promise.all([
      apiClient.get<{ mapping: SopMappingData }>("/hcpc/me"),
      apiClient.get<{ documents: DocOption[] }>("/documents/me"),
    ]).then(([sopRes, docRes]) => {
      setMapping(sopRes.mapping);
      setDocs(docRes.documents);
      if (sopRes.mapping.entries[0]) {
        setActiveCode(sopRes.mapping.entries[0].standardCode);
      }
    });
  }, []);

  const currentEntry =
    mapping?.entries.find((e) => e.standardCode === activeCode) || null;

  useEffect(() => {
    if (!currentEntry) return;
    setPrimaryEv(currentEntry.primaryQualificationEvidence || "");
    setFurtherEv(currentEntry.furtherEducationEvidence || "");
    setExpEv(currentEntry.professionalExperienceEvidence || "");
    setLearningOutcomes(currentEntry.learningOutcomes || "");
    setMissingEvidence(currentEntry.missingEvidence || "");
    const firstRef = currentEntry.documentReferences[0];
    setRefDocId(firstRef?.documentId || "");
    setRefPage(firstRef?.pageNumber || "1");
    setRefParagraph(firstRef?.paragraphRef || "");
  }, [currentEntry]);

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await apiClient.put<{ mapping: SopMappingData }>(
        `/hcpc/me/entries/${encodeURIComponent(activeCode)}`,
        {
          primaryQualificationEvidence: primaryEv,
          furtherEducationEvidence: furtherEv,
          professionalExperienceEvidence: expEv,
          learningOutcomes,
          missingEvidence,
          documentReferences: refDocId
            ? [{ documentId: refDocId, pageNumber: refPage || "1", paragraphRef: refParagraph }]
            : [],
        }
      );
      setMapping(res.mapping);
      setFeedback(`Saved HCPC Standard ${activeCode} evidence mapping.`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to save standard.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitAll = async () => {
    setError(null);
    setFeedback(null);
    try {
      const res = await apiClient.post<{ mapping: SopMappingData }>("/hcpc/me/submit");
      setMapping(res.mapping);
      setFeedback("Submitted HCPC SOP Mapping for clinical/reviewer verification.");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Submission failed.");
    }
  };

  const handleExport = async () => {
    const res = await apiClient.get<{ fileName: string; markdown: string }>("/hcpc/me/export");
    const blob = new Blob([res.markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = res.fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!mapping) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-sapphire-card flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] uppercase">
            <FileCheck2 className="h-4 w-4" />
            <span>United Kingdom · HCPC SOP Mapping (v{mapping.version})</span>
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
            Standards of Proficiency Evidence Workspace
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Status: <strong className="text-[#38BDF8]">{mapping.status}</strong> · All document citations must reference genuine files in your Document Vault.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="btn-cerulean inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Download className="h-4 w-4" />
            <span>Export Dossier</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSubmitAll()}
            className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Send className="h-4 w-4" />
            <span>Submit for Review</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          {mapping.entries.map((entry) => (
            <button
              key={entry.standardCode}
              type="button"
              onClick={() => setActiveCode(entry.standardCode)}
              className={`w-full rounded-2xl border p-3.5 text-left text-xs transition-all ${
                activeCode === entry.standardCode
                  ? "border-[#D4AF37] bg-[#D4AF37]/15 text-white"
                  : "border-white/10 bg-[#071426] text-slate-300 hover:bg-white/5"
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span className="text-[#38BDF8]">Standard {entry.standardCode}</span>
                <span className="text-[10px] text-[#FFE5A0] uppercase">
                  {entry.entryStatus}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-[11px] text-slate-300">
                {entry.domainTitle}
              </p>
            </button>
          ))}
        </div>

        <form onSubmit={handleSaveEntry} className="glass-obsidian space-y-4 rounded-3xl p-6 lg:col-span-8">
          {currentEntry && (
            <>
              <div className="border-b border-white/10 pb-3">
                <p className="text-xs font-bold text-[#D4AF37] uppercase">
                  Standard {currentEntry.standardCode} — {currentEntry.domainTitle}
                </p>
                <p className="mt-1 text-sm text-slate-200">{currentEntry.standardText}</p>
              </div>

              {feedback && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-3 text-xs text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}
              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-950/40 p-3 text-xs text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Primary Qualification Evidence
                </label>
                <textarea
                  rows={2}
                  value={primaryEv}
                  onChange={(e) => setPrimaryEv(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Further Education Evidence
                </label>
                <textarea
                  rows={2}
                  value={furtherEv}
                  onChange={(e) => setFurtherEv(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase">
                  Professional Experience Evidence
                </label>
                <textarea
                  rows={2}
                  value={expEv}
                  onChange={(e) => setExpEv(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#38BDF8]/30 bg-[#071426] p-4 sm:grid-cols-3">
                <div className="sm:col-span-3">
                  <p className="text-xs font-semibold text-[#38BDF8]">
                    Grounded Document Citation (From Your Vault)
                  </p>
                </div>
                <select
                  value={refDocId}
                  onChange={(e) => setRefDocId(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#050D1A] px-3 py-2 text-xs text-white"
                >
                  <option value="">No document attached</option>
                  {docs.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={refPage}
                  onChange={(e) => setRefPage(e.target.value)}
                  placeholder="Page #"
                  className="rounded-xl border border-white/15 bg-[#050D1A] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={refParagraph}
                  onChange={(e) => setRefParagraph(e.target.value)}
                  placeholder="Section / Paragraph"
                  className="rounded-xl border border-white/15 bg-[#050D1A] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase">
                    Learning Outcomes
                  </label>
                  <textarea
                    rows={2}
                    value={learningOutcomes}
                    onChange={(e) => setLearningOutcomes(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase">
                    Missing Evidence Notes
                  </label>
                  <textarea
                    rows={2}
                    value={missingEvidence}
                    onChange={(e) => setMissingEvidence(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#071426] p-3 text-xs text-white"
                  />
                </div>
              </div>

              {currentEntry.reviewerComments && (
                <div className="rounded-xl border border-amber-400/40 bg-amber-950/35 p-3 text-xs text-amber-100">
                  <strong>Reviewer Comment:</strong> {currentEntry.reviewerComments}
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? "Saving…" : `Save Standard ${currentEntry.standardCode}`}</span>
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

export default function StudentHcpcSopPage() {
  return (
    <PageShell
      currentPath="/student/hcpc-sop/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "HCPC SOP Mapping", path: "/student/hcpc-sop/" },
      ]}
    >
      <section className="stage-sapphire-dark">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <HcpcSopContent />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
