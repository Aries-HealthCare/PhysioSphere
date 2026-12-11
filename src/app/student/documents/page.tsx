"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileUp,
  FolderLock,
  Loader2,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";

const CATEGORIES = [
  { key: "degree_certificate", label: "Degree Certificate" },
  { key: "academic_transcripts", label: "Academic Transcripts" },
  { key: "internship_certificate", label: "Internship Certificate" },
  { key: "experience_letters", label: "Experience Letters" },
  { key: "professional_registration", label: "Professional Registration" },
  { key: "good_standing_certificate", label: "Good Standing Certificate" },
  { key: "english_language_evidence", label: "English Language Evidence" },
  { key: "course_information_form", label: "Course Information Form" },
  { key: "sop_mapping", label: "SOP Mapping" },
  { key: "curriculum_documentation", label: "Curriculum Documentation" },
  { key: "credential_evaluation_reports", label: "Credential Evaluation Reports" },
  { key: "psv_reports", label: "PSV Reports" },
  { key: "authority_correspondence", label: "Authority Correspondence" },
  { key: "official_examination_outcomes", label: "Official Examination Outcomes" },
  { key: "passport", label: "Passport (Where Required)" },
] as const;

interface DocumentRecord {
  _id: string;
  category: string;
  title: string;
  status: string;
  currentVersion: number;
  reviewerComments: string | null;
  correctionRequestReason: string | null;
  versions: {
    versionNumber: number;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    uploadedAt: string;
  }[];
}

function DocumentsContent() {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [category, setCategory] = useState<string>("degree_certificate");
  const [title, setTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDocuments = async () => {
    const res = await apiClient.get<{ documents: DocumentRecord[] }>("/documents/me");
    setDocuments(res.documents);
  };

  useEffect(() => {
    void loadDocuments();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please select a PDF, JPEG, PNG, or WebP file.");
      return;
    }

    setUploading(true);
    setFeedback(null);
    setError(null);

    try {
      const intent = await apiClient.post<{
        storageKey: string;
        storageProvider: string;
        mode: string;
        uploadUrl: string | null;
      }>("/documents/upload-intent", {
        fileName: selectedFile.name,
        mimeType: selectedFile.type || "application/pdf",
        sizeBytes: selectedFile.size,
      });

      if (intent.mode === "s3_presigned" && intent.uploadUrl) {
        await fetch(intent.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": selectedFile.type },
          body: selectedFile,
        });
      }

      await apiClient.post("/documents", {
        category,
        title: title.trim() || selectedFile.name,
        fileName: selectedFile.name,
        mimeType: selectedFile.type || "application/pdf",
        sizeBytes: selectedFile.size,
        storageKey: intent.storageKey,
        storageProvider: intent.storageProvider,
      });

      setTitle("");
      setSelectedFile(null);
      await loadDocuments();
      setFeedback("Document stored securely in your private vault.");
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Unable to upload document."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (docId: string) => {
    try {
      const res = await apiClient.get<{ downloadUrl: string; expiresAt: string }>(
        `/documents/${docId}/download-url`
      );
      window.open(res.downloadUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Could not generate signed URL."
      );
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] uppercase">
          <FolderLock className="h-4 w-4" />
          <span>Private Document Vault</span>
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-white sm:text-3xl">
          My Regulatory &amp; Academic Documents
        </h1>
        <p className="mt-1 text-xs text-slate-300">
          Private encrypted storage with version tracking, review feedback, and expiring signed access URLs.
        </p>
      </div>

      <form onSubmit={handleUpload} className="glass-obsidian space-y-4 rounded-3xl p-6">
        <h2 className="text-base font-semibold text-white">Upload New Document</h2>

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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2.5 text-xs text-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              Document Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., MUHS BPT Degree Certificate"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#071426] px-3.5 py-2.5 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase">
              File (PDF, JPG, PNG, WebP · max 10 MB) *
            </label>
            <input
              type="file"
              accept=".pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="mt-1.5 w-full text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-[#38BDF8]/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#7DD3FC]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="btn-gold inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-60"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
          <span>Upload to Private Vault</span>
        </button>
      </form>

      <div className="glass-obsidian space-y-3 rounded-3xl p-6">
        <h2 className="text-base font-semibold text-white">
          Uploaded Documents ({documents.length})
        </h2>
        {documents.length === 0 ? (
          <p className="text-xs text-slate-400">No documents uploaded yet.</p>
        ) : (
          documents.map((doc) => (
            <div
              key={doc._id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#071426] p-4 text-xs sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-semibold text-white">
                  {doc.title}{" "}
                  <span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-[#38BDF8]">
                    v{doc.currentVersion}
                  </span>
                </p>
                <p className="mt-1 text-slate-400">
                  Category: {doc.category} · Status:{" "}
                  <strong className="text-[#FFE5A0]">{doc.status}</strong>
                </p>
                {doc.correctionRequestReason && (
                  <p className="mt-1 text-rose-300">
                    Correction Required: {doc.correctionRequestReason}
                  </p>
                )}
                {doc.reviewerComments && (
                  <p className="mt-1 text-slate-300">
                    Reviewer Note: {doc.reviewerComments}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => void handleDownload(doc._id)}
                className="inline-flex items-center gap-1.5 self-start rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 sm:self-center"
              >
                <Download className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>Signed URL</span>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function StudentDocumentsPage() {
  return (
    <PageShell
      currentPath="/student/documents/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "My Documents", path: "/student/documents/" },
      ]}
    >
      <section className="stage-sapphire-dark">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <DocumentsContent />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
