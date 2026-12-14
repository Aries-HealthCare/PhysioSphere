"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileUp,
  FolderLock,
  Loader2,
  RefreshCw,
} from "lucide-react";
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
  const [revisingDoc, setRevisingDoc] = useState<DocumentRecord | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDocuments = async () => {
    const res = await apiClient.get<{ documents: DocumentRecord[] }>("/documents/me");
    setDocuments(res.documents || []);
  };

  useEffect(() => {
    void loadDocuments();
  }, []);

  const handleUpload = async (e: React.SubmitEvent<HTMLFormElement>) => {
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
        ...(revisingDoc ? { documentId: revisingDoc._id } : {}),
        category: revisingDoc ? revisingDoc.category : category,
        title: revisingDoc ? revisingDoc.title : title.trim() || selectedFile.name,
        fileName: selectedFile.name,
        mimeType: selectedFile.type || "application/pdf",
        sizeBytes: selectedFile.size,
        storageKey: intent.storageKey,
        storageProvider: intent.storageProvider,
      });

      setTitle("");
      setRevisingDoc(null);
      setSelectedFile(null);
      await loadDocuments();
      setFeedback(
        revisingDoc
          ? `New version uploaded for "${revisingDoc.title}".`
          : "Document stored securely in your private vault."
      );
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to upload document.");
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
      setError(err instanceof ApiClientError ? err.message : "Could not generate signed URL.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="ps-card rounded-2xl p-5">
        <p
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase"
          style={{ color: "var(--ps-accent)" }}
        >
          <FolderLock className="h-4 w-4" />
          <span>Private Document Vault</span>
        </p>
        <h1
          className="mt-1 font-serif text-2xl font-semibold sm:text-3xl"
          style={{ color: "var(--ps-text)" }}
        >
          My Regulatory &amp; Academic Documents
        </h1>
        <p className="mt-1 text-xs" style={{ color: "var(--ps-text-muted)" }}>
          Private encrypted storage with version tracking, review feedback, and expiring signed access URLs.
        </p>
      </div>

      <form onSubmit={handleUpload} className="ps-card space-y-4 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold" style={{ color: "var(--ps-text)" }}>
            {revisingDoc
              ? `Upload Revised Version (v${revisingDoc.currentVersion + 1}) — ${revisingDoc.title}`
              : "Upload New Document"}
          </h2>
          {revisingDoc && (
            <button
              type="button"
              onClick={() => setRevisingDoc(null)}
              className="ps-btn-secondary rounded-lg px-3 py-1 text-xs font-semibold"
            >
              Cancel Revision
            </button>
          )}
        </div>

        {feedback && (
          <div
            className="flex items-center gap-2 rounded-xl border p-3 text-xs font-medium"
            style={{
              borderColor: "var(--ps-emerald)",
              background: "var(--ps-emerald-soft)",
              color: "var(--ps-emerald)",
            }}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div
            className="flex items-center gap-2 rounded-xl border p-3 text-xs font-medium"
            style={{
              borderColor: "var(--ps-rose)",
              background: "var(--ps-rose-soft)",
              color: "var(--ps-rose)",
            }}
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              className="block text-xs font-semibold uppercase"
              style={{ color: "var(--ps-text-muted)" }}
            >
              Category *
            </label>
            <select
              value={revisingDoc ? revisingDoc.category : category}
              disabled={Boolean(revisingDoc)}
              onChange={(e) => setCategory(e.target.value)}
              className="ps-input mt-1.5 w-full rounded-xl px-3 py-2.5 text-xs"
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              className="block text-xs font-semibold uppercase"
              style={{ color: "var(--ps-text-muted)" }}
            >
              Document Title *
            </label>
            <input
              type="text"
              required
              disabled={Boolean(revisingDoc)}
              value={revisingDoc ? revisingDoc.title : title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., MUHS BPT Degree Certificate"
              className="ps-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-xs"
            />
          </div>
          <div>
            <label
              className="block text-xs font-semibold uppercase"
              style={{ color: "var(--ps-text-muted)" }}
            >
              File (PDF, JPG, PNG, WebP · max 10 MB) *
            </label>
            <input
              type="file"
              accept=".pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="ps-input mt-1.5 w-full rounded-xl px-2 py-1.5 text-xs"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="ps-btn-accent inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-60"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
          <span>{revisingDoc ? "Submit Revised Version" : "Upload to Private Vault"}</span>
        </button>
      </form>

      <div className="ps-card space-y-3 rounded-2xl p-6">
        <h2 className="text-base font-semibold" style={{ color: "var(--ps-text)" }}>
          Uploaded Documents ({documents.length})
        </h2>
        {documents.length === 0 ? (
          <p className="text-xs" style={{ color: "var(--ps-text-muted)" }}>
            No documents uploaded yet.
          </p>
        ) : (
          documents.map((doc) => (
            <div
              key={doc._id}
              className="ps-card-muted flex flex-col justify-between gap-3 rounded-2xl p-4 text-xs sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <p className="font-semibold" style={{ color: "var(--ps-text)" }}>
                  {doc.title}{" "}
                  <span
                    className="ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold"
                    style={{
                      background: "var(--ps-blue-soft)",
                      color: "var(--ps-blue)",
                    }}
                  >
                    v{doc.currentVersion}
                  </span>
                </p>
                <p style={{ color: "var(--ps-text-muted)" }}>
                  Category: {doc.category} · Status:{" "}
                  <strong style={{ color: "var(--ps-accent)" }}>{doc.status}</strong>
                </p>
                {doc.correctionRequestReason && (
                  <p className="font-medium" style={{ color: "var(--ps-rose)" }}>
                    Correction Required: {doc.correctionRequestReason}
                  </p>
                )}
                {doc.reviewerComments && (
                  <p style={{ color: "var(--ps-text)" }}>
                    Reviewer Note: {doc.reviewerComments}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                {doc.status === "correction_required" && (
                  <button
                    type="button"
                    onClick={() => setRevisingDoc(doc)}
                    className="ps-btn-accent inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Upload Revision</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleDownload(doc._id)}
                  className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5" style={{ color: "var(--ps-blue)" }} />
                  <span>Signed URL</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function StudentDocumentsPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Secure Document Vault"
        subtitle="Upload, track versions, and resolve internal documentation reviews safely"
      >
        <DocumentsContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
