"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Building2, CheckCircle2, Download, FileCheck2, FolderLock } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface DocRow {
  _id: string;
  studentId: string;
  category: string;
  title: string;
  status: string;
  currentVersion: number;
  reviewerComments?: string | null;
  correctionRequestReason?: string | null;
  updatedAt: string;
}

interface HcpcEntryRow {
  standardCode: string;
  domainTitle: string;
  standardText: string;
  primaryQualificationEvidence: string;
  entryStatus: string;
  reviewerComments?: string | null;
  documentReferences: { documentTitle: string; pageNumber: string }[];
}

interface HcpcMappingRow {
  _id: string;
  studentId: string;
  status: string;
  version: number;
  entries?: HcpcEntryRow[];
}

interface CoruCaseRow {
  _id: string;
  studentId: string;
  qualificationRecognition: { status: string };
  registrationApplication: { status: string };
}

function ComplianceContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "documents");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [hcpcList, setHcpcList] = useState<HcpcMappingRow[]>([]);
  const [coruList, setCoruList] = useState<CoruCaseRow[]>([]);
  const [docNoteMap, setDocNoteMap] = useState<Record<string, string>>({});
  const [expandedHcpcId, setExpandedHcpcId] = useState<string>("");
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    const docPath =
      statusFilter && statusFilter !== "all"
        ? `/documents/admin/all?status=${encodeURIComponent(statusFilter)}`
        : "/documents/admin/all";
    const [dRes, hRes, cRes] = await Promise.allSettled([
      apiClient.get<{ documents: DocRow[] }>(docPath),
      apiClient.get<{ mappings: HcpcMappingRow[] }>("/hcpc/admin/list"),
      apiClient.get<{ cases: CoruCaseRow[] }>("/coru/admin/list"),
    ]);
    if (dRes.status === "fulfilled") setDocs(dRes.value.documents || []);
    if (hRes.status === "fulfilled") setHcpcList(hRes.value.mappings || []);
    if (cRes.status === "fulfilled") setCoruList(cRes.value.cases || []);
  }, [statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleReviewDoc = async (
    docId: string,
    status: "approved" | "correction_required"
  ) => {
    const note = docNoteMap[docId]?.trim();
    try {
      await apiClient.patch(`/documents/${docId}/review`, {
        status,
        reviewerComments:
          note ||
          (status === "approved"
            ? "Verified during compliance review."
            : "Correction requested by Documentation Specialist."),
        ...(status === "correction_required"
          ? {
              correctionRequestReason:
                note || "Please upload a clearer scan meeting authority requirements.",
            }
          : {}),
      });
      setMsg({ tone: "success", text: `Document status updated to ${status}.` });
      await loadData();
    } catch (err) {
      setMsg({
        tone: "error",
        text: err instanceof ApiClientError ? err.message : "Failed to review document.",
      });
    }
  };

  const handleDownloadSignedUrl = async (docId: string) => {
    try {
      const res = await apiClient.get<{ downloadUrl: string }>(`/documents/${docId}/download-url`);
      window.open(res.downloadUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setMsg({
        tone: "error",
        text: err instanceof ApiClientError ? err.message : "Unable to generate download link.",
      });
    }
  };

  const handleReviewHcpcEntry = async (
    studentId: string,
    standardCode: string,
    entryStatus: "approved" | "correction_required"
  ) => {
    try {
      await apiClient.patch(
        `/hcpc/admin/${encodeURIComponent(studentId)}/entries/${encodeURIComponent(standardCode)}/review`,
        {
          entryStatus,
          reviewerComments:
            entryStatus === "approved"
              ? "SOP standard evidence approved."
              : "Provide specific page references and clinical outcomes.",
        }
      );
      setMsg({
        tone: "success",
        text: `HCPC SOP Standard ${standardCode} marked ${entryStatus}.`,
      });
      await loadData();
    } catch (err) {
      setMsg({
        tone: "error",
        text: err instanceof ApiClientError ? err.message : "Failed to review HCPC entry.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["documents", `Document Vault (${docs.length})`],
          ["hcpc", `HCPC SOP Mappings (${hcpcList.length})`],
          ["coru", `CORU Recognition vs Reg (${coruList.length})`],
        ].map(([k, label]) => {
          const active = tab === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className="rounded-xl border px-4 py-2 font-semibold transition-colors"
              style={{
                borderColor: active ? "var(--ps-primary)" : "var(--ps-border)",
                background: active ? "var(--ps-primary)" : "var(--ps-surface)",
                color: active ? "#FFFFFF" : "var(--ps-text)",
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {msg && (
        <div
          className="flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium"
          style={{
            borderColor: msg.tone === "success" ? "var(--ps-emerald)" : "var(--ps-rose)",
            background: msg.tone === "success" ? "var(--ps-emerald-soft)" : "var(--ps-rose-soft)",
            color: msg.tone === "success" ? "var(--ps-emerald)" : "var(--ps-rose)",
          }}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{msg.text}</span>
        </div>
      )}

      {tab === "documents" && (
        <div className="ps-card rounded-2xl p-6 text-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              className="flex items-center gap-2 text-base font-semibold"
              style={{ color: "var(--ps-text)" }}
            >
              <FolderLock className="h-5 w-5" style={{ color: "var(--ps-accent)" }} />
              <span>Private Student Document Vault Queue ({docs.length})</span>
            </h2>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="ps-input rounded-xl px-3 py-2 text-xs"
            >
              <option value="all">All Document Statuses</option>
              <option value="uploaded">Uploaded (Pending Review)</option>
              <option value="under_review">Under Review</option>
              <option value="correction_required">Correction Required</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {docs.length === 0 ? (
            <p className="py-6 text-center" style={{ color: "var(--ps-text-muted)" }}>
              No documents match this queue filter.
            </p>
          ) : (
            <div className="space-y-3">
              {docs.map((d) => (
                <div
                  key={d._id}
                  className="ps-card-muted flex flex-col justify-between gap-3 rounded-xl p-4 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong style={{ color: "var(--ps-text)" }}>{d.title}</strong>
                      <span className="font-mono font-semibold" style={{ color: "var(--ps-blue)" }}>
                        {d.studentId}
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          background: "var(--ps-surface)",
                          color: "var(--ps-text-muted)",
                        }}
                      >
                        v{d.currentVersion} · {d.category.replace(/_/g, " ")}
                      </span>
                      <StatusBadge status={d.status} />
                    </div>
                    {(d.correctionRequestReason || d.reviewerComments) && (
                      <p className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                        Note: {d.correctionRequestReason || d.reviewerComments}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Optional review / fix note..."
                      value={docNoteMap[d._id] || ""}
                      onChange={(e) =>
                        setDocNoteMap((m) => ({ ...m, [d._id]: e.target.value }))
                      }
                      className="ps-input w-48 rounded-lg px-2.5 py-1.5 text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleDownloadSignedUrl(d._id)}
                      className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>
                    {d.status !== "approved" && (
                      <button
                        type="button"
                        onClick={() => void handleReviewDoc(d._id, "approved")}
                        className="ps-btn-accent rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                      >
                        Approve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleReviewDoc(d._id, "correction_required")}
                      className="rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold"
                      style={{
                        borderColor: "var(--ps-amber)",
                        background: "var(--ps-amber-soft)",
                        color: "var(--ps-amber)",
                      }}
                    >
                      Request Fix
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "hcpc" && (
        <div className="ps-card rounded-2xl p-6 text-xs space-y-4">
          <h2
            className="flex items-center gap-2 text-base font-semibold"
            style={{ color: "var(--ps-text)" }}
          >
            <FileCheck2 className="h-5 w-5" style={{ color: "var(--ps-blue)" }} />
            <span>HCPC Standards of Proficiency Workspaces ({hcpcList.length})</span>
          </h2>
          {hcpcList.length === 0 ? (
            <p className="py-6 text-center" style={{ color: "var(--ps-text-muted)" }}>
              No HCPC SOP mappings created yet.
            </p>
          ) : (
            <div className="space-y-3">
              {hcpcList.map((m) => {
                const isOpen = expandedHcpcId === m._id;
                return (
                  <div key={m._id} className="ps-card-muted rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span
                          className="font-mono font-bold"
                          style={{ color: "var(--ps-accent)" }}
                        >
                          {m.studentId}
                        </span>
                        <span className="font-semibold uppercase" style={{ color: "var(--ps-blue)" }}>
                          {m.status} · v{m.version} · {(m.entries ?? []).length} mapped standards
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedHcpcId(isOpen ? "" : m._id)}
                        className="ps-btn-secondary rounded-lg px-3 py-1 font-semibold"
                      >
                        {isOpen ? "Hide Entries" : "Review Standards"}
                      </button>
                    </div>

                    {isOpen && (m.entries ?? []).length > 0 && (
                      <div className="space-y-2 border-t pt-3" style={{ borderColor: "var(--ps-border)" }}>
                        {m.entries!.slice(0, 10).map((entry) => (
                          <div
                            key={entry.standardCode}
                            className="ps-card flex flex-wrap items-center justify-between gap-2 rounded-xl p-3"
                          >
                            <div className="max-w-2xl">
                              <p className="font-semibold" style={{ color: "var(--ps-text)" }}>
                                Standard {entry.standardCode} — {entry.domainTitle}
                              </p>
                              <p className="mt-0.5" style={{ color: "var(--ps-text-muted)" }}>
                                Evidence: {entry.primaryQualificationEvidence || "Pending entry"}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <StatusBadge status={entry.entryStatus} />
                              <button
                                type="button"
                                onClick={() =>
                                  void handleReviewHcpcEntry(
                                    m.studentId,
                                    entry.standardCode,
                                    "approved"
                                  )
                                }
                                className="ps-btn-accent rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleReviewHcpcEntry(
                                    m.studentId,
                                    entry.standardCode,
                                    "correction_required"
                                  )
                                }
                                className="ps-btn-secondary rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                              >
                                Request Fix
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "coru" && (
        <div className="ps-card rounded-2xl p-6 text-xs space-y-4">
          <h2
            className="flex items-center gap-2 text-base font-semibold"
            style={{ color: "var(--ps-text)" }}
          >
            <Building2 className="h-5 w-5" style={{ color: "var(--ps-accent)" }} />
            <span>CORU Ireland Cases — Recognition vs Registration ({coruList.length})</span>
          </h2>
          {coruList.length === 0 ? (
            <p className="py-6 text-center" style={{ color: "var(--ps-text-muted)" }}>
              No CORU cases started yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {coruList.map((c) => (
                <div
                  key={c._id}
                  className="ps-card-muted flex flex-wrap items-center justify-between gap-2 rounded-xl p-4"
                >
                  <span className="font-mono font-bold" style={{ color: "var(--ps-accent)" }}>
                    {c.studentId}
                  </span>
                  <div className="flex flex-wrap items-center gap-3" style={{ color: "var(--ps-text)" }}>
                    <span>
                      Recognition:{" "}
                      <strong>{c.qualificationRecognition?.status}</strong>
                    </span>
                    <span>
                      Registration:{" "}
                      <strong>{c.registrationApplication?.status}</strong>
                    </span>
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

export default function AdminCompliancePage() {
  return (
    <AdminPortalShell
      title="Documents, HCPC SOP & CORU"
      subtitle="Regulatory Vault Review, Standards Mapping & Irish Recognition Workflows"
    >
      <Suspense
        fallback={
          <div className="text-xs" style={{ color: "var(--ps-text-muted)" }}>
            Loading compliance...
          </div>
        }
      >
        <ComplianceContent />
      </Suspense>
    </AdminPortalShell>
  );
}
