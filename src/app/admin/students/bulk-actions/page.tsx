"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Layers, ShieldAlert } from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { apiClient } from "@/lib/apiClient";

interface BulkStudent {
  studentUserId: string;
  studentId: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  targetCountryCode: string | null;
}

type BulkActionKey =
  | "assign_mentor"
  | "assign_counsellor"
  | "add_tags"
  | "remove_tags"
  | "send_verification_reminder"
  | "archive_accounts";

function BulkActionsContent() {
  const searchParams = useSearchParams();
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [students, setStudents] = useState<BulkStudent[]>([]);
  const [mentors, setMentors] = useState<{ userId: string; fullName: string }[]>([]);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [action, setAction] = useState<BulkActionKey>("add_tags");
  const [tagsInput, setTagsInput] = useState("priority-cohort");
  const [mentorUserId, setMentorUserId] = useState("");
  const [counsellorUserId, setCounsellorUserId] = useState("");
  const [reason, setReason] = useState("");

  const [previewData, setPreviewData] = useState<{
    totalMatched: number;
    warnings: string[];
    students: { studentUserId: string; studentId: string; fullName: string; emailVerified: boolean }[];
  } | null>(null);

  const [execResult, setExecResult] = useState<{
    action: string;
    totalRequested: number;
    succeeded: number;
    failed: number;
    results: { studentUserId: string; status: string; detail: string }[];
  } | null>(null);

  useEffect(() => {
    const preIds = searchParams.get("ids");
    if (preIds) {
      setSelectedIds(preIds.split(",").filter(Boolean));
    }
  }, [searchParams]);

  const loadCandidates = useCallback(async () => {
    const [stRes, mRes] = await Promise.allSettled([
      apiClient.get<{ students: BulkStudent[] }>(
        `/dashboard/crm/students?limit=50${search.trim() ? `&search=${encodeURIComponent(search.trim())}` : ""}`
      ),
      apiClient.get<{ mentors: { userId: string; fullName: string }[] }>("/mentors"),
    ]);
    if (stRes.status === "fulfilled") setStudents(stRes.value.students);
    if (mRes.status === "fulfilled") setMentors(mRes.value.mentors);
  }, [search]);

  useEffect(() => {
    void loadCandidates();
  }, [loadCandidates]);

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLoadPreview = async () => {
    if (selectedIds.length === 0 || reason.trim().length < 3) return;
    const res = await apiClient.post<{
      totalMatched: number;
      warnings: string[];
      students: { studentUserId: string; studentId: string; fullName: string; emailVerified: boolean }[];
    }>("/admin/students/bulk/preview", {
      action,
      studentUserIds: selectedIds,
    });
    setPreviewData(res);
    setExecResult(null);
    setStage(3);
  };

  const handleExecute = async () => {
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const res = await apiClient.post<{
      action: string;
      totalRequested: number;
      succeeded: number;
      failed: number;
      results: { studentUserId: string; status: string; detail: string }[];
    }>("/admin/students/bulk/execute", {
      action,
      studentUserIds: selectedIds,
      mentorUserId: mentorUserId || undefined,
      counsellorUserId: counsellorUserId || undefined,
      tags: action === "add_tags" || action === "remove_tags" ? tags : undefined,
      reason: reason.trim(),
    });
    setExecResult(res);
  };

  return (
    <div className="space-y-6 text-xs">
      {/* Safeguard Notice */}
      <div className="glass-obsidian flex items-start gap-2.5 rounded-2xl border border-amber-500/35 p-4">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
        <div>
          <strong>Enterprise Bulk Safeguards Active:</strong> Bulk email verification overrides, bulk credential approvals, bulk deletion, and financial adjustments are strictly blocked. Every permitted bulk operation requires dry-run preview and an immutable audit reason.
        </div>
      </div>

      {/* Stage Stepper */}
      <div className="glass-obsidian grid grid-cols-3 gap-2 rounded-2xl p-2">
        {[
          [1, `Stage 1 · Select Students (${selectedIds.length})`],
          [2, "Stage 2 · Configure Action"],
          [3, "Stage 3 · Review & Execute"],
        ].map(([num, label]) => (
          <button
            key={String(num)}
            type="button"
            onClick={() => {
              if (num === 1 || (num === 2 && selectedIds.length > 0)) {
                setStage(num as 1 | 2 | 3);
              }
            }}
            className={`rounded-xl px-3 py-2 font-semibold ${
              stage === num
                ? "bg-[#071426] text-[#FFE5A0]"
                : "text-slate-400 hover:bg-slate-500/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {stage === 1 && (
        <div className="glass-obsidian rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter students by name or PS ID..."
              className="w-full max-w-sm rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedIds(students.map((s) => s.studentUserId))}
                className="rounded-xl border border-white/15 px-3 py-2 font-semibold"
              >
                Select All Visible ({students.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="rounded-xl border border-white/15 px-3 py-2 font-semibold"
              >
                Clear ({selectedIds.length})
              </button>
              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={() => setStage(2)}
                className="btn-gold rounded-xl px-4 py-2 font-semibold disabled:opacity-40"
              >
                Continue to Action →
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                  <th className="p-2.5">Select</th>
                  <th className="p-2.5">Student ID</th>
                  <th className="p-2.5">Name &amp; Email</th>
                  <th className="p-2.5">Destination</th>
                  <th className="p-2.5">Email Verification</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.studentUserId} className="border-b border-white/10">
                    <td className="p-2.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(s.studentUserId)}
                        onChange={() => toggleId(s.studentUserId)}
                      />
                    </td>
                    <td className="p-2.5 font-mono text-[#38BDF8]">{s.studentId}</td>
                    <td className="p-2.5">
                      <strong className="text-white">{s.fullName}</strong>
                      <div className="text-[11px] text-slate-400">{s.email}</div>
                    </td>
                    <td className="p-2.5">{s.targetCountryCode || "UNDECIDED"}</td>
                    <td className="p-2.5">
                      <StatusBadge status={s.emailVerified ? "verified" : "pending"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="glass-obsidian rounded-2xl p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Layers className="h-4 w-4 text-[#D4AF37]" />
            <span>Configure Permitted Bulk Operation ({selectedIds.length} students selected)</span>
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="font-semibold text-white">Permitted Bulk Action *</span>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value as BulkActionKey)}
                className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
              >
                <option value="add_tags">Add CRM Tags</option>
                <option value="remove_tags">Remove CRM Tags</option>
                <option value="assign_mentor">Assign Clinical Mentor</option>
                <option value="assign_counsellor">Assign Country Counsellor</option>
                <option value="send_verification_reminder">Send Email Verification Reminder</option>
                <option value="archive_accounts">Archive Student Accounts</option>
              </select>
            </label>

            {(action === "add_tags" || action === "remove_tags") && (
              <label className="space-y-1">
                <span className="font-semibold text-white">Comma-separated Tags *</span>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="priority-cohort, npte-aspirant"
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
            )}

            {action === "assign_mentor" && (
              <label className="space-y-1">
                <span className="font-semibold text-white">Select Mentor *</span>
                <select
                  value={mentorUserId}
                  onChange={(e) => setMentorUserId(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                >
                  <option value="">Choose Clinical Mentor...</option>
                  {mentors.map((m) => (
                    <option key={m.userId} value={m.userId}>
                      {m.fullName}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {action === "assign_counsellor" && (
              <label className="space-y-1">
                <span className="font-semibold text-white">Counsellor User ID *</span>
                <input
                  type="text"
                  value={counsellorUserId}
                  onChange={(e) => setCounsellorUserId(e.target.value)}
                  placeholder="Staff ObjectId"
                  className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
                />
              </label>
            )}
          </div>

          <label className="block space-y-1">
            <span className="font-semibold text-white">Mandatory Audit Log Reason *</span>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this bulk operation is being executed..."
              className="w-full rounded-xl border border-white/15 bg-[#050E1D] px-3 py-2"
            />
          </label>

          <div className="flex justify-between pt-2">
            <button
              type="button"
              onClick={() => setStage(1)}
              className="rounded-xl border border-white/15 px-4 py-2 font-semibold"
            >
              ← Back to Selection
            </button>
            <button
              type="button"
              disabled={reason.trim().length < 3}
              onClick={() => void handleLoadPreview()}
              className="btn-cerulean rounded-xl px-5 py-2 font-semibold disabled:opacity-40"
            >
              Run Dry-Run Preview →
            </button>
          </div>
        </div>
      )}

      {stage === 3 && previewData && (
        <div className="glass-obsidian rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white">
            Stage 3 · Confirm Execution ({previewData.totalMatched} matched students)
          </h2>

          {previewData.warnings.map((w, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-amber-200"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{w}</span>
            </div>
          ))}

          <div className="max-h-56 overflow-y-auto rounded-xl border border-white/10 p-3 space-y-1">
            {previewData.students.map((st) => (
              <div key={st.studentUserId} className="flex justify-between border-b border-white/5 py-1">
                <span>
                  <code className="text-[#38BDF8] mr-2">{st.studentId}</code>
                  <strong className="text-white">{st.fullName}</strong>
                </span>
                <StatusBadge status={st.emailVerified ? "verified" : "pending"} />
              </div>
            ))}
          </div>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setStage(2)}
              className="rounded-xl border border-white/15 px-4 py-2 font-semibold"
            >
              ← Modify Action
            </button>
            <button
              type="button"
              onClick={() => void handleExecute()}
              className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-5 py-2 font-semibold"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Confirm &amp; Execute Bulk Action</span>
            </button>
          </div>

          {execResult && (
            <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 space-y-2">
              <strong className="text-emerald-300">
                Completed `{execResult.action}`: {execResult.succeeded} succeeded · {execResult.failed} failed (out of {execResult.totalRequested})
              </strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminBulkActionsPage() {
  return (
    <AdminPortalShell
      title="Bulk Student Actions"
      subtitle="3-Stage Audited Bulk Operations Wizard with Safeguards & Partial-Failure Tracking"
    >
      <Suspense fallback={<div className="text-xs text-slate-400">Loading wizard...</div>}>
        <BulkActionsContent />
      </Suspense>
    </AdminPortalShell>
  );
}
