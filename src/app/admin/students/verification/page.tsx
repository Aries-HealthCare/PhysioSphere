"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, FileText, Mail, ShieldCheck } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { KpiCard } from "@/components/admin/ui/KpiCard";
import { SlideOverDrawer } from "@/components/admin/ui/SlideOverDrawer";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface VerificationStudentRow {
  studentUserId: string;
  studentId: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  targetCountryCode: string | null;
  profileVerificationStatus: string;
  academicVerificationStatus: string;
  registrationVerificationStatus: string;
  createdAt: string;
}

interface AdminDocumentRow {
  _id: string;
  studentUserId: string;
  studentId: string;
  title: string;
  category: string;
  status: string;
  reviewerComments?: string;
}

export default function AdminStudentVerificationPage() {
  const [students, setStudents] = useState<VerificationStudentRow[]>([]);
  const [documents, setDocuments] = useState<AdminDocumentRow[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<VerificationStudentRow | null>(null);

  const [profileStatus, setProfileStatus] = useState("verified");
  const [academicStatus, setAcademicStatus] = useState("verified");
  const [registrationStatus, setRegistrationStatus] = useState("pending");
  const [reason, setReason] = useState("");
  const [resendingUserId, setResendingUserId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [stRes, docRes] = await Promise.allSettled([
      apiClient.get<{ students: VerificationStudentRow[] }>("/dashboard/crm/students?limit=50"),
      apiClient.get<{ documents: AdminDocumentRow[] }>("/documents/admin/all"),
    ]);
    if (stRes.status === "fulfilled") setStudents(stRes.value.students);
    if (docRes.status === "fulfilled") setDocuments(docRes.value.documents);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openWorkspace = (s: VerificationStudentRow) => {
    setSelectedStudent(s);
    setProfileStatus(s.profileVerificationStatus || "pending");
    setAcademicStatus(s.academicVerificationStatus || "pending");
    setRegistrationStatus(s.registrationVerificationStatus || "pending");
    setReason("");
  };

  const handleSaveVerification = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedStudent || reason.trim().length < 3) return;
    await apiClient.patch(`/admin/students/${selectedStudent.studentUserId}/verifications`, {
      profileVerificationStatus: profileStatus,
      academicVerificationStatus: academicStatus,
      registrationVerificationStatus: registrationStatus,
      reason: reason.trim(),
    });
    setFeedback(`Updated verification statuses for ${selectedStudent.studentId}.`);
    setSelectedStudent(null);
    await loadData();
  };

  const handleReviewDoc = async (docId: string, status: "approved" | "correction_required" | "rejected") => {
    await apiClient.patch(`/documents/${docId}/review`, {
      status,
      comments: `Reviewed via Verification Operations (${status}).`,
    });
    setFeedback(`Document updated to ${status.replace(/_/g, " ")}.`);
    await loadData();
  };

  const handleResendVerification = async (student: VerificationStudentRow) => {
    setResendingUserId(student.studentUserId);
    setFeedback(null);
    try {
      const res = await apiClient.post<{ message: string }>(
        `/admin/students/${student.studentUserId}/resend-verification`,
        {}
      );
      setFeedback(res.message || `Verification link sent to ${student.email}.`);
    } catch (err) {
      setFeedback(
        err instanceof ApiClientError
          ? err.message
          : `Could not resend verification email to ${student.email}.`
      );
    } finally {
      setResendingUserId(null);
    }
  };

  const pendingEmailCount = students.filter((s) => !s.emailVerified).length;
  const pendingProfileCount = students.filter((s) => s.profileVerificationStatus === "pending").length;
  const pendingAcademicCount = students.filter((s) => s.academicVerificationStatus === "pending").length;
  const correctionCount =
    students.filter(
      (s) =>
        s.profileVerificationStatus === "correction_required" ||
        s.academicVerificationStatus === "correction_required"
    ).length + documents.filter((d) => d.status === "correction_required").length;

  const selectedStudentDocs = selectedStudent
    ? documents.filter((d) => d.studentUserId === selectedStudent.studentUserId)
    : [];

  return (
    <AdminPortalShell
      title="Student Verification Operations"
      subtitle="Separate Email, Identity Profile, Academic Credentials & Registration Review Queues"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <KpiCard
            label="Pending Email Activation"
            value={pendingEmailCount}
            subtitle="Link-verified by student only"
            icon={<Mail className="h-4 w-4 text-[#D4AF37]" />}
            tone="amber"
          />
          <KpiCard
            label="Pending Profile Review"
            value={pendingProfileCount}
            icon={<ShieldCheck className="h-4 w-4 text-[#38BDF8]" />}
            tone="blue"
          />
          <KpiCard
            label="Pending Academic Review"
            value={pendingAcademicCount}
            icon={<FileText className="h-4 w-4 text-[#163D73]" />}
            tone="navy"
          />
          <KpiCard
            label="Correction Required"
            value={correctionCount}
            icon={<AlertTriangle className="h-4 w-4 text-rose-500" />}
            tone="rose"
          />
        </div>

        <div className="glass-obsidian rounded-2xl border border-amber-500/30 p-4 text-xs">
          <strong>Governance Notice:</strong> Email verification occurs exclusively when the candidate activates their inbox verification token. Internal PhysioSphere document review never constitutes official foreign regulatory clearance.
        </div>

        {feedback && (
          <p className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-300">
            {feedback}
          </p>
        )}

        <div className="glass-obsidian overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-[#050E1D] text-[11px] text-slate-400 uppercase">
                  <th className="p-3">Student ID</th>
                  <th className="p-3">Candidate</th>
                  <th className="p-3">Email Verification</th>
                  <th className="p-3">Profile Verification</th>
                  <th className="p-3">Academic Credentials</th>
                  <th className="p-3">Registration Evidence</th>
                  <th className="p-3 text-right">Review</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.studentUserId} className="border-b border-white/10">
                    <td className="p-3 font-mono font-semibold text-[#38BDF8]">{s.studentId}</td>
                    <td className="p-3">
                      <div className="font-semibold text-white">{s.fullName}</div>
                      <div className="text-[11px] text-slate-400">
                        {s.email} · {s.targetCountryCode || "UNDECIDED"}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge
                          status={s.emailVerified ? "verified" : "pending"}
                          customLabel={s.emailVerified ? "Link Activated" : "Inbox Pending"}
                        />
                        {!s.emailVerified && (
                          <button
                            type="button"
                            onClick={() => void handleResendVerification(s)}
                            disabled={resendingUserId === s.studentUserId}
                            className="inline-flex items-center gap-1 rounded-lg border border-sky-400/50 bg-sky-500/10 px-2 py-0.5 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/20 disabled:opacity-60"
                          >
                            <Mail className="h-3 w-3" />
                            <span>
                              {resendingUserId === s.studentUserId ? "Sending..." : "Resend Link"}
                            </span>
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <StatusBadge status={s.profileVerificationStatus || "pending"} />
                    </td>
                    <td className="p-3">
                      <StatusBadge status={s.academicVerificationStatus || "pending"} />
                    </td>
                    <td className="p-3">
                      <StatusBadge status={s.registrationVerificationStatus || "pending"} />
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => openWorkspace(s)}
                        className="btn-cerulean rounded-xl px-3 py-1.5 font-semibold"
                      >
                        Review File
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <SlideOverDrawer
          open={Boolean(selectedStudent)}
          onClose={() => setSelectedStudent(null)}
          title={selectedStudent ? `Verification Review · ${selectedStudent.fullName}` : ""}
          subtitle={selectedStudent ? `${selectedStudent.studentId} · ${selectedStudent.email}` : undefined}
        >
          {selectedStudent && (
            <div className="space-y-6 text-xs text-slate-700">
              {!selectedStudent.emailVerified && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3">
                  <div>
                    <p className="font-semibold text-amber-900">
                      Student Email Verification Pending
                    </p>
                    <p className="text-[11px] text-amber-800">
                      Candidate has not activated their inbox verification link ({selectedStudent.email}).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleResendVerification(selectedStudent)}
                    disabled={resendingUserId === selectedStudent.studentUserId}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-600 bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-60"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>
                      {resendingUserId === selectedStudent.studentUserId
                        ? "Sending Link..."
                        : "Resend Verification Link"}
                    </span>
                  </button>
                </div>
              )}
              <form onSubmit={handleSaveVerification} className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="space-y-1">
                    <span className="font-semibold text-[#071426]">Profile / ID Status</span>
                    <select
                      value={profileStatus}
                      onChange={(e) => setProfileStatus(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    >
                      <option value="pending">Pending</option>
                      <option value="verified">Verified</option>
                      <option value="correction_required">Correction Required</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-[#071426]">Academic Status</span>
                    <select
                      value={academicStatus}
                      onChange={(e) => setAcademicStatus(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    >
                      <option value="pending">Pending</option>
                      <option value="verified">Verified</option>
                      <option value="correction_required">Correction Required</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-[#071426]">Registration Evidence</span>
                    <select
                      value={registrationStatus}
                      onChange={(e) => setRegistrationStatus(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    >
                      <option value="pending">Pending</option>
                      <option value="verified">Verified</option>
                      <option value="correction_required">Correction Required</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold text-[#071426]">
                    Mandatory Audit Reason / Evidence Reference *
                  </span>
                  <textarea
                    rows={3}
                    required
                    minLength={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Record verified documents or specific correction items requested..."
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </label>

                <button
                  type="submit"
                  className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-5 py-2 font-semibold"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Save Verification Decision</span>
                </button>
              </form>

              <div className="border-t border-slate-200 pt-4 space-y-3">
                <h3 className="font-semibold text-[#071426]">
                  Uploaded Vault Documents ({selectedStudentDocs.length})
                </h3>
                {selectedStudentDocs.length === 0 ? (
                  <p className="text-slate-500">No documents uploaded by this candidate yet.</p>
                ) : (
                  selectedStudentDocs.map((doc) => (
                    <div
                      key={doc._id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
                    >
                      <div>
                        <strong className="text-[#071426]">{doc.title}</strong>
                        <p className="text-[11px] text-slate-500">
                          {doc.category} · <StatusBadge status={doc.status} />
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleReviewDoc(doc._id, "approved")}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleReviewDoc(doc._id, "correction_required")}
                          className="rounded-lg bg-amber-600 px-2.5 py-1 font-semibold text-white"
                        >
                          Correction
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </SlideOverDrawer>
      </div>
    </AdminPortalShell>
  );
}
