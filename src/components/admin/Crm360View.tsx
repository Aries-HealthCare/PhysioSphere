"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Lock, Search, UserCheck, Users } from "lucide-react";
import { apiClient } from "@/lib/apiClient";

interface CrmStudentSummary {
  studentUserId: string;
  studentId: string;
  fullName: string;
  email: string;
  destinationDecision: string;
  targetCountryCode: string | null;
  targetAuthorityCode: string | null;
}

export interface Student360Record {
  overview: {
    studentUserId: string;
    studentId: string;
    fullName: string;
    email: string;
    destinationDecision: string;
    targetCountryCode: string | null;
    targetAuthorityCode: string | null;
  };
  documentsRestricted: boolean;
  documents: { _id: string; category: string; title: string; status: string }[] | null;
  orders: { _id: string; orderNumber: string; totalMinorUnits: number; currency: string; status: string }[];
  examResults: { _id: string; examCode: string; mode: string; percentage: number; scoredAt: string }[];
  studentGuidance: { _id: string; authorName: string; title: string; body: string; createdAt: string }[];
  internalNotes: {
    _id: string;
    authorName: string;
    confidentialityLevel: string;
    body: string;
    createdAt: string;
  }[];
  timeline: { timestamp: string; type: string; summary: string }[];
}

export function Crm360View({
  initialDetail,
  initialSearch = "",
}: {
  initialDetail?: Student360Record | null;
  initialSearch?: string;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [students, setStudents] = useState<CrmStudentSummary[]>([]);
  const [selected, setSelected] = useState<Student360Record | null>(initialDetail ?? null);
  const [activeTab, setActiveTab] = useState<
    "overview" | "guidance_notes" | "billing_exams" | "documents" | "timeline"
  >("guidance_notes");

  const [guidanceTitle, setGuidanceTitle] = useState("");
  const [guidanceBody, setGuidanceBody] = useState("");
  const [internalBody, setInternalBody] = useState("");
  const [mentors, setMentors] = useState<{ userId: string; fullName: string; email: string }[]>([]);
  const [assignMentorId, setAssignMentorId] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadList = useCallback(async (q = "") => {
    try {
      const res = await apiClient.get<{ students: CrmStudentSummary[] }>(
        `/dashboard/crm/students?search=${encodeURIComponent(q)}&limit=30`
      );
      setStudents(res.students);
    } catch {
      setStudents([]);
    }
  }, []);

  useEffect(() => {
    if (!initialDetail) {
      setSearch(initialSearch);
      void loadList(initialSearch);
      void apiClient
        .get<{ mentors: { userId: string; fullName: string; email: string }[] }>("/mentors")
        .then((r) => setMentors(r.mentors))
        .catch(() => setMentors([]));
    }
  }, [initialDetail, initialSearch, loadList]);

  const selectStudent = async (userId: string) => {
    setFeedback(null);
    const detail = await apiClient.get<Student360Record>(`/dashboard/crm/students/${userId}`);
    setSelected(detail);
  };

  const handleAssignMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !assignMentorId) return;
    await apiClient.post("/mentors/assignments", {
      studentUserId: selected.overview.studentUserId,
      mentorUserId: assignMentorId,
      assignmentRole: "clinical_mentor",
    });
    setFeedback("Mentor assigned successfully.");
    await selectStudent(selected.overview.studentUserId);
  };

  const handleAddGuidance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !guidanceTitle.trim() || !guidanceBody.trim()) return;
    await apiClient.post(`/mentors/students/${selected.overview.studentUserId}/guidance`, {
      category: "exam_prep",
      title: guidanceTitle,
      body: guidanceBody,
    });
    setGuidanceTitle("");
    setGuidanceBody("");
    setFeedback("Student-visible guidance published.");
    await selectStudent(selected.overview.studentUserId);
  };

  const handleAddInternalNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !internalBody.trim()) return;
    await apiClient.post(`/mentors/students/${selected.overview.studentUserId}/internal-notes`, {
      confidentialityLevel: "internal_staff",
      body: internalBody,
      tags: ["crm"],
    });
    setInternalBody("");
    setFeedback("Confidential internal note recorded (never visible to student).");
    await selectStudent(selected.overview.studentUserId);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="glass-sapphire-card rounded-3xl p-6">
        <p className="text-xs font-semibold tracking-wider text-[#D4AF37] uppercase">
          Enterprise Student CRM
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
          Student 360° Profiles &amp; Mentor Guidance Workspace
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="glass-obsidian rounded-3xl p-5 lg:col-span-4 space-y-4">
          <div className="flex items-center gap-2 text-[#38BDF8]">
            <Users className="h-4 w-4" />
            <h2 className="text-sm font-semibold text-white">Student Directory</h2>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Search name or PS ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 rounded-xl border border-white/15 bg-[#071426] px-3 py-1.5 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => void loadList(search)}
              className="btn-cerulean rounded-xl px-3 py-1.5 text-xs"
            >
              <Search className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
            {students.map((s) => (
              <button
                key={s.studentUserId}
                type="button"
                onClick={() => void selectStudent(s.studentUserId)}
                className={`w-full rounded-xl border p-3 text-left text-xs ${
                  selected?.overview.studentUserId === s.studentUserId
                    ? "border-[#D4AF37]/60 bg-[#D4AF37]/15"
                    : "border-white/10 bg-[#071426] hover:bg-white/5"
                }`}
              >
                <p className="font-mono text-[11px] text-[#38BDF8]">{s.studentId}</p>
                <p className="font-semibold text-white">{s.fullName}</p>
                <p className="text-[11px] text-slate-400">
                  {s.targetCountryCode || "Undecided"}{" "}
                  {s.targetAuthorityCode ? `· ${s.targetAuthorityCode}` : ""}
                </p>
              </button>
            ))}
          </div>
        </aside>

        <div className="glass-obsidian rounded-3xl p-6 lg:col-span-8 space-y-5">
          {!selected ? (
            <p className="text-xs text-slate-400">
              Select a student from the left directory to open their 360° record.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <span className="font-mono text-xs text-[#38BDF8]">
                    {selected.overview.studentId}
                  </span>
                  <h2 className="text-xl font-semibold text-white">{selected.overview.fullName}</h2>
                  <p className="text-xs text-slate-400">{selected.overview.email}</p>
                </div>
                {mentors.length > 0 && (
                  <form onSubmit={handleAssignMentor} className="flex items-center gap-2 text-xs">
                    <UserCheck className="h-4 w-4 text-[#D4AF37]" />
                    <select
                      value={assignMentorId}
                      onChange={(e) => setAssignMentorId(e.target.value)}
                      className="rounded-xl border border-white/15 bg-[#071426] px-2.5 py-1.5 text-white"
                    >
                      <option value="">Assign Mentor...</option>
                      {mentors.map((m) => (
                        <option key={m.userId} value={m.userId}>
                          {m.fullName}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="btn-gold rounded-xl px-3 py-1.5 font-semibold">
                      Assign
                    </button>
                  </form>
                )}
              </div>

              {feedback && <p className="text-xs text-emerald-300">{feedback}</p>}

              <div className="flex flex-wrap gap-2 text-xs">
                {(
                  [
                    ["guidance_notes", "Guidance & Confidential Notes"],
                    ["billing_exams", "Orders & Exam Results"],
                    ["documents", "Documents"],
                    ["timeline", "Chronological Timeline"],
                    ["overview", "Overview"],
                  ] as const
                ).map(([tabKey, label]) => (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => setActiveTab(tabKey)}
                    className={`rounded-xl px-3 py-1.5 font-semibold ${
                      activeTab === tabKey
                        ? "bg-[#D4AF37] text-[#071426]"
                        : "border border-white/15 bg-white/5 text-slate-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {activeTab === "guidance_notes" && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="rounded-2xl border border-sky-400/30 bg-[#071426] p-4 text-xs space-y-3">
                    <h3 className="font-semibold text-[#7DD3FC]">
                      Student-Visible Guidance ({selected.studentGuidance.length})
                    </h3>
                    <form onSubmit={handleAddGuidance} className="space-y-2">
                      <input
                        type="text"
                        placeholder="Guidance title"
                        value={guidanceTitle}
                        onChange={(e) => setGuidanceTitle(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-[#0A192F] px-3 py-1.5 text-white"
                      />
                      <textarea
                        rows={2}
                        placeholder="Guidance visible to student..."
                        value={guidanceBody}
                        onChange={(e) => setGuidanceBody(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-[#0A192F] px-3 py-1.5 text-white"
                      />
                      <button type="submit" className="btn-cerulean rounded-lg px-3 py-1.5 font-semibold">
                        Publish Student Guidance
                      </button>
                    </form>
                    <div className="space-y-2">
                      {selected.studentGuidance.map((g) => (
                        <div key={g._id} className="rounded-lg border border-white/10 p-2.5">
                          <strong className="text-white">{g.title}</strong>
                          <p className="mt-1 text-slate-300">{g.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-rose-500/40 bg-rose-950/20 p-4 text-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="flex items-center gap-1.5 font-semibold text-rose-200">
                        <Lock className="h-3.5 w-3.5" />
                        <span>Confidential Internal Notes ({selected.internalNotes.length})</span>
                      </h3>
                      <span className="rounded-full bg-rose-500/25 px-2 py-0.5 text-[10px] font-semibold text-rose-200 uppercase">
                        Staff Only · Hidden From Student
                      </span>
                    </div>
                    <form onSubmit={handleAddInternalNote} className="space-y-2">
                      <textarea
                        rows={2}
                        placeholder="Internal clinical/staff note..."
                        value={internalBody}
                        onChange={(e) => setInternalBody(e.target.value)}
                        className="w-full rounded-lg border border-rose-400/30 bg-[#0A192F] px-3 py-1.5 text-white"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-500"
                      >
                        Save Internal Note
                      </button>
                    </form>
                    <div className="space-y-2">
                      {selected.internalNotes.map((n) => (
                        <div key={n._id} className="rounded-lg border border-rose-400/25 bg-[#071426] p-2.5">
                          <p className="text-[10px] font-semibold text-rose-300">
                            {n.confidentialityLevel} · {n.authorName}
                          </p>
                          <p className="mt-1 text-slate-200">{n.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "documents" && (
                <div className="text-xs">
                  {selected.documentsRestricted ? (
                    <div className="rounded-2xl border border-amber-400/30 bg-amber-950/25 p-4 text-amber-200">
                      Academic and identity documents are restricted for your role permission scope.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(selected.documents ?? []).map((d) => (
                        <div
                          key={d._id}
                          className="flex justify-between rounded-xl border border-white/10 bg-[#071426] p-3"
                        >
                          <span className="text-white">{d.title} ({d.category})</span>
                          <span className="text-[#38BDF8]">{d.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "billing_exams" && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
                  <div className="space-y-2">
                    <h3 className="font-semibold text-[#D4AF37]">Orders ({selected.orders.length})</h3>
                    {selected.orders.map((o) => (
                      <div key={o._id} className="rounded-xl border border-white/10 bg-[#071426] p-3">
                        <strong className="text-white">{o.orderNumber}</strong> · {o.currency}{" "}
                        {(o.totalMinorUnits / 100).toFixed(0)} · {o.status}
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-[#38BDF8]">
                      Exam Results ({selected.examResults.length})
                    </h3>
                    {selected.examResults.map((r) => (
                      <div key={r._id} className="rounded-xl border border-white/10 bg-[#071426] p-3">
                        <strong className="text-white">{r.examCode}</strong> ({r.mode}) ·{" "}
                        {r.percentage}%
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "timeline" && (
                <div className="space-y-2 text-xs">
                  {selected.timeline.map((ev, idx) => (
                    <div key={idx} className="flex justify-between rounded-xl border border-white/10 bg-[#071426] px-3 py-2">
                      <span className="text-slate-200">{ev.summary}</span>
                      <span className="text-slate-500">
                        {new Date(ev.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "overview" && (
                <div className="rounded-2xl border border-white/10 bg-[#071426] p-4 text-xs text-slate-300 space-y-1">
                  <p>
                    Destination:{" "}
                    <strong className="text-white">
                      {selected.overview.targetCountryCode || "Not Decided"}
                    </strong>{" "}
                    {selected.overview.targetAuthorityCode
                      ? `(${selected.overview.targetAuthorityCode})`
                      : ""}
                  </p>
                  <p>Decision Status: {selected.overview.destinationDecision}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
