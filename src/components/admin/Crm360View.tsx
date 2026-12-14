"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Globe,
  Lock,
  Mail,
  Pencil,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface CrmStudentSummary {
  studentUserId: string;
  studentId: string;
  fullName: string;
  email: string;
  destinationDecision: string;
  targetCountryCode: string | null;
  targetAuthorityCode: string | null;
}

export interface StudentAcademicProfile {
  qualification?: string | null;
  university?: string | null;
  college?: string | null;
  graduationYear?: number | null;
  internshipStatus?: string | null;
  experienceYears?: number | null;
  registrationNumber?: string | null;
  englishTest?: string | null;
  englishScore?: string | null;
}

export interface Student360Record {
  overview: {
    studentUserId: string;
    studentId: string;
    fullName: string;
    email: string;
    emailVerified?: boolean;
    accountStatus?: string;
    destinationDecision: string;
    targetCountryCode: string | null;
    targetAuthorityCode: string | null;
    targetExamCode?: string | null;
  };
  personalInfo?: {
    fullName?: string;
    age?: number | null;
    gender?: string | null;
    residentialAddress?: string | null;
    residentialCountry?: string | null;
    phoneCountryCode?: string | null;
    phoneNumber?: string | null;
    targetState?: string | null;
    academicProfile?: StudentAcademicProfile | null;
    profileVerificationStatus?: string;
    academicVerificationStatus?: string;
    registrationVerificationStatus?: string;
  };
  pathways?: {
    _id: string;
    countryCode: string;
    authorityCode: string;
    examCode?: string | null;
    status: string;
    progressPercent?: number;
    currentStage?: string | null;
    pathwayRole?: string;
  }[];
  entitlements?: {
    _id: string;
    serviceName?: string | null;
    sourceItemCode: string;
    status: string;
    totalCredits?: number;
    remainingCredits?: number;
    validUntil?: string | null;
  }[];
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

type CrmTab =
  | "guidance_notes"
  | "edit_profile"
  | "destination"
  | "overview"
  | "billing_exams"
  | "documents"
  | "timeline";

const COUNTRY_DEFAULTS: Record<
  string,
  { label: string; authorityCode: string; examCode: string }
> = {
  UK: { label: "United Kingdom", authorityCode: "HCPC", examCode: "" },
  US: { label: "United States", authorityCode: "FSBPT", examCode: "NPTE" },
  CA: { label: "Canada", authorityCode: "CAPR", examCode: "CPTE Written" },
  AU: { label: "Australia", authorityCode: "APC", examCode: "APC Written" },
  IE: { label: "Ireland", authorityCode: "CORU", examCode: "" },
  AE: { label: "UAE (Dubai / Abu Dhabi / MOHAP)", authorityCode: "DHA", examCode: "DHA Exam" },
};

const UAE_AUTHORITY_EXAMS: Record<string, string> = {
  DHA: "DHA Exam",
  DOH: "DOH / HAAD Exam",
  MOHAP: "MOHAP Exam",
};

const VERIFICATION_STATUS_OPTIONS = [
  { value: "pending_review", label: "Pending Review" },
  { value: "verified", label: "Verified" },
  { value: "changes_requested", label: "Changes Requested" },
  { value: "rejected", label: "Rejected" },
];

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
  const [activeTab, setActiveTab] = useState<CrmTab>("guidance_notes");

  const [guidanceTitle, setGuidanceTitle] = useState("");
  const [guidanceBody, setGuidanceBody] = useState("");
  const [internalBody, setInternalBody] = useState("");
  const [mentors, setMentors] = useState<{ userId: string; fullName: string; email: string }[]>([]);
  const [assignMentorId, setAssignMentorId] = useState("");
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);

  // Editable student personal & academic profile state
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    age: "",
    gender: "",
    phoneCountryCode: "+91",
    phoneNumber: "",
    residentialCountry: "",
    residentialAddress: "",
    targetState: "",
    qualification: "",
    university: "",
    college: "",
    graduationYear: "",
    internshipStatus: "",
    experienceYears: "",
    registrationNumber: "",
    englishTest: "",
    englishScore: "",
    reason: "Administrative profile update",
  });

  // Verification status form state
  const [verifyForm, setVerifyForm] = useState({
    profileVerificationStatus: "pending_review",
    academicVerificationStatus: "pending_review",
    registrationVerificationStatus: "pending_review",
    reason: "Document and profile verification review",
  });

  // Safe destination change form state
  const [destForm, setDestForm] = useState({
    destinationDecision: "decided" as "decided" | "not_decided",
    targetCountryCode: "AU",
    targetAuthorityCode: "APC",
    targetExamCode: "APC Written",
    targetState: "",
    reason: "",
  });

  const syncFormsFromRecord = useCallback((rec: Student360Record) => {
    const p = rec.personalInfo;
    const acad = p?.academicProfile;
    setProfileForm({
      fullName: p?.fullName ?? rec.overview.fullName ?? "",
      age: p?.age !== undefined && p?.age !== null ? String(p.age) : "",
      gender: p?.gender ?? "",
      phoneCountryCode: p?.phoneCountryCode ?? "+91",
      phoneNumber: p?.phoneNumber ?? "",
      residentialCountry: p?.residentialCountry ?? "",
      residentialAddress: p?.residentialAddress ?? "",
      targetState: p?.targetState ?? "",
      qualification: acad?.qualification ?? "",
      university: acad?.university ?? "",
      college: acad?.college ?? "",
      graduationYear:
        acad?.graduationYear !== undefined && acad?.graduationYear !== null
          ? String(acad.graduationYear)
          : "",
      internshipStatus: acad?.internshipStatus ?? "",
      experienceYears:
        acad?.experienceYears !== undefined && acad?.experienceYears !== null
          ? String(acad.experienceYears)
          : "",
      registrationNumber: acad?.registrationNumber ?? "",
      englishTest: acad?.englishTest ?? "",
      englishScore: acad?.englishScore ?? "",
      reason: "Administrative profile update",
    });

    setVerifyForm({
      profileVerificationStatus: p?.profileVerificationStatus ?? "pending_review",
      academicVerificationStatus: p?.academicVerificationStatus ?? "pending_review",
      registrationVerificationStatus: p?.registrationVerificationStatus ?? "pending_review",
      reason: "Document and profile verification review",
    });

    const country = rec.overview.targetCountryCode ?? "AU";
    const defaults = COUNTRY_DEFAULTS[country] ?? COUNTRY_DEFAULTS.AU;
    setDestForm({
      destinationDecision:
        rec.overview.destinationDecision === "not_decided" ? "not_decided" : "decided",
      targetCountryCode: country,
      targetAuthorityCode: rec.overview.targetAuthorityCode ?? defaults.authorityCode,
      targetExamCode: rec.overview.targetExamCode ?? defaults.examCode,
      targetState: p?.targetState ?? "",
      reason: "",
    });
  }, []);

  useEffect(() => {
    if (initialDetail) {
      syncFormsFromRecord(initialDetail);
    }
  }, [initialDetail, syncFormsFromRecord]);

  const selectStudent = useCallback(
    async (userId: string) => {
      try {
        const detail = await apiClient.get<Student360Record>(`/dashboard/crm/students/${userId}`);
        setSelected(detail);
        syncFormsFromRecord(detail);
      } catch (err) {
        setFeedback({
          tone: "error",
          text: err instanceof Error ? err.message : "Failed to load student 360 record.",
        });
      }
    },
    [syncFormsFromRecord]
  );

  const loadList = useCallback(
    async (q = "", autoSelectFirst = false) => {
      try {
        const res = await apiClient.get<{ students: CrmStudentSummary[] }>(
          `/dashboard/crm/students?search=${encodeURIComponent(q)}&limit=30`
        );
        const list = Array.isArray(res.students) ? res.students : [];
        setStudents(list);
        if (autoSelectFirst && list.length > 0) {
          await selectStudent(list[0].studentUserId);
        }
      } catch {
        setStudents([]);
      }
    },
    [selectStudent]
  );

  useEffect(() => {
    if (!initialDetail) {
      setSearch(initialSearch);
      void loadList(initialSearch, Boolean(initialSearch.trim()));
      void apiClient
        .get<{ mentors: { userId: string; fullName: string; email: string }[] }>("/mentors")
        .then((r) => setMentors(r.mentors))
        .catch(() => setMentors([]));
    }
  }, [initialDetail, initialSearch, loadList]);

  const handleAssignMentor = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selected || !assignMentorId) return;
    setFeedback(null);
    await apiClient.post("/mentors/assignments", {
      studentUserId: selected.overview.studentUserId,
      mentorUserId: assignMentorId,
      assignmentRole: "clinical_mentor",
    });
    setFeedback({ tone: "success", text: "Mentor assigned successfully." });
    await selectStudent(selected.overview.studentUserId);
  };

  const handleAddGuidance = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selected || !guidanceTitle.trim() || !guidanceBody.trim()) return;
    setFeedback(null);
    await apiClient.post(`/mentors/students/${selected.overview.studentUserId}/guidance`, {
      category: "exam_prep",
      title: guidanceTitle,
      body: guidanceBody,
    });
    setGuidanceTitle("");
    setGuidanceBody("");
    setFeedback({ tone: "success", text: "Student-visible guidance published." });
    await selectStudent(selected.overview.studentUserId);
  };

  const handleAddInternalNote = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selected || !internalBody.trim()) return;
    setFeedback(null);
    await apiClient.post(`/mentors/students/${selected.overview.studentUserId}/internal-notes`, {
      confidentialityLevel: "internal_staff",
      body: internalBody,
      tags: ["crm"],
    });
    setInternalBody("");
    setFeedback({
      tone: "success",
      text: "Confidential internal note recorded (never visible to student).",
    });
    await selectStudent(selected.overview.studentUserId);
  };

  const handleSaveProfile = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setFeedback(null);
    try {
      const payload: Record<string, unknown> = {
        fullName: profileForm.fullName.trim(),
        residentialAddress: profileForm.residentialAddress.trim(),
        residentialCountry: profileForm.residentialCountry.trim(),
        phoneCountryCode: profileForm.phoneCountryCode.trim(),
        phoneNumber: profileForm.phoneNumber.trim(),
        targetState: profileForm.targetState.trim() || null,
        reason: profileForm.reason.trim() || "Administrative profile update",
        academicProfile: {
          qualification: profileForm.qualification.trim() || null,
          university: profileForm.university.trim() || null,
          college: profileForm.college.trim() || null,
          graduationYear: profileForm.graduationYear ? Number(profileForm.graduationYear) : null,
          internshipStatus: profileForm.internshipStatus.trim() || null,
          experienceYears:
            profileForm.experienceYears !== "" ? Number(profileForm.experienceYears) : null,
          registrationNumber: profileForm.registrationNumber.trim() || null,
          englishTest: profileForm.englishTest.trim() || null,
          englishScore: profileForm.englishScore.trim() || null,
        },
      };
      if (profileForm.age) payload.age = Number(profileForm.age);
      if (profileForm.gender) payload.gender = profileForm.gender;

      await apiClient.patch(`/admin/students/${selected.overview.studentUserId}`, payload);
      await selectStudent(selected.overview.studentUserId);
      await loadList(search);
      setFeedback({
        tone: "success",
        text: "Student profile & academic record updated cleanly.",
      });
    } catch (err) {
      setFeedback({
        tone: "error",
        text: err instanceof Error ? err.message : "Failed to save student profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveVerifications = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setFeedback(null);
    try {
      await apiClient.patch(
        `/admin/students/${selected.overview.studentUserId}/verifications`,
        {
          profileVerificationStatus: verifyForm.profileVerificationStatus,
          academicVerificationStatus: verifyForm.academicVerificationStatus,
          registrationVerificationStatus: verifyForm.registrationVerificationStatus,
          reason: verifyForm.reason.trim() || "Verification review updated",
        }
      );
      await selectStudent(selected.overview.studentUserId);
      setFeedback({ tone: "success", text: "Student verification statuses updated." });
    } catch (err) {
      setFeedback({
        tone: "error",
        text: err instanceof Error ? err.message : "Failed to update verification statuses.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCountrySelectChange = (countryCode: string) => {
    const def = COUNTRY_DEFAULTS[countryCode] ?? COUNTRY_DEFAULTS.AU;
    setDestForm((prev) => ({
      ...prev,
      targetCountryCode: countryCode,
      targetAuthorityCode: def.authorityCode,
      targetExamCode: def.examCode,
      targetState: countryCode === "US" ? prev.targetState : "",
    }));
  };

  const handleSaveDestination = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selected) return;
    if (destForm.reason.trim().length < 3) {
      setFeedback({
        tone: "error",
        text: "Please enter an audit reason (at least 3 characters) before changing destination.",
      });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await apiClient.patch(
        `/admin/students/${selected.overview.studentUserId}/destination`,
        destForm.destinationDecision === "decided"
          ? {
              destinationDecision: "decided",
              targetCountryCode: destForm.targetCountryCode,
              targetAuthorityCode: destForm.targetAuthorityCode || null,
              targetExamCode: destForm.targetExamCode.trim() || null,
              targetState:
                destForm.targetCountryCode === "US" ? destForm.targetState.trim() || null : null,
              reason: destForm.reason.trim(),
            }
          : {
              destinationDecision: "not_decided",
              targetCountryCode: null,
              targetAuthorityCode: null,
              targetExamCode: null,
              targetState: null,
              reason: destForm.reason.trim(),
            }
      );
      await selectStudent(selected.overview.studentUserId);
      await loadList(search);
      setFeedback({
        tone: "success",
        text: "Destination updated. Previous pathways archived safely; student ID, payments, results & documents preserved.",
      });
    } catch (err) {
      setFeedback({
        tone: "error",
        text: err instanceof Error ? err.message : "Failed to change student destination.",
      });
    } finally {
      setSaving(false);
    }
  };

  const activePathways = (selected?.pathways ?? []).filter((p) => p.status === "active");
  const archivedPathways = (selected?.pathways ?? []).filter((p) => p.status !== "active");

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="ps-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p
              className="text-xs font-semibold tracking-wider uppercase"
              style={{ color: "var(--ps-accent)" }}
            >
              Enterprise Student CRM · 360° Dossier
            </p>
            <h1
              className="mt-1 font-serif text-2xl font-semibold"
              style={{ color: "var(--ps-text)" }}
            >
              Student Profiles, Editable Records, Destination Controls &amp; Mentorship
            </h1>
          </div>
          {selected && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className="rounded-full px-3 py-1 font-mono font-semibold"
                style={{
                  background: "var(--ps-blue-soft)",
                  color: "var(--ps-blue)",
                }}
              >
                {selected.overview.studentId}
              </span>
              <span
                className="rounded-full px-3 py-1 font-semibold"
                style={{
                  background: "var(--ps-accent-soft)",
                  color: "var(--ps-accent)",
                }}
              >
                {selected.overview.destinationDecision === "decided"
                  ? `${selected.overview.targetCountryCode || ""}${
                      selected.overview.targetAuthorityCode
                        ? ` · ${selected.overview.targetAuthorityCode}`
                        : ""
                    }`
                  : "Destination Not Decided"}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="ps-card rounded-2xl p-5 lg:col-span-4 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" style={{ color: "var(--ps-blue)" }} />
            <h2 className="text-sm font-semibold" style={{ color: "var(--ps-text)" }}>
              Student Directory
            </h2>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Search name or PS ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void loadList(search, true);
                }
              }}
              className="ps-input flex-1 rounded-xl px-3 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={() => void loadList(search, true)}
              className="ps-btn-primary inline-flex items-center justify-center rounded-xl px-3 py-1.5 text-xs font-semibold"
              aria-label="Search students"
            >
              <Search className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="max-h-115 space-y-2 overflow-y-auto pr-1">
            {students.length === 0 ? (
              <p className="py-6 text-center text-xs" style={{ color: "var(--ps-text-muted)" }}>
                No students loaded. Use Search above or select from All Students.
              </p>
            ) : (
              students.map((s) => {
                const isSelected = selected?.overview.studentUserId === s.studentUserId;
                return (
                  <button
                    key={s.studentUserId}
                    type="button"
                    onClick={() => {
                      setFeedback(null);
                      void selectStudent(s.studentUserId);
                    }}
                    className="w-full rounded-xl border p-3 text-left text-xs transition-colors"
                    style={{
                      borderColor: isSelected ? "var(--ps-accent)" : "var(--ps-border)",
                      background: isSelected ? "var(--ps-accent-soft)" : "var(--ps-surface-muted)",
                    }}
                  >
                    <p
                      className="font-mono text-[11px] font-semibold"
                      style={{ color: "var(--ps-blue)" }}
                    >
                      {s.studentId}
                    </p>
                    <p className="font-semibold" style={{ color: "var(--ps-text)" }}>
                      {s.fullName}
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--ps-text-muted)" }}>
                      {s.targetCountryCode || "Undecided"}{" "}
                      {s.targetAuthorityCode ? `· ${s.targetAuthorityCode}` : ""}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <div className="ps-card rounded-2xl p-6 lg:col-span-8 space-y-5">
          {!selected ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold" style={{ color: "var(--ps-text)" }}>
                Select a student to inspect or edit their 360° record
              </p>
              <p className="mt-1 text-xs" style={{ color: "var(--ps-text-muted)" }}>
                Choose any candidate from the directory on the left to manage personal details, academics, destination switching, guidance, documents, and audit timeline.
              </p>
            </div>
          ) : (
            <>
              <div
                className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"
                style={{ borderColor: "var(--ps-border)" }}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="font-mono text-xs font-semibold"
                      style={{ color: "var(--ps-blue)" }}
                    >
                      {selected.overview.studentId}
                    </span>
                    {selected.overview.emailVerified === false && (
                      <>
                        <span
                          className="rounded-full border px-2 py-0.5 text-[10px] font-semibold"
                          style={{
                            borderColor: "var(--ps-accent)",
                            color: "var(--ps-accent)",
                          }}
                        >
                          Email Pending
                        </span>
                        <button
                          type="button"
                          disabled={resendingVerification}
                          onClick={async () => {
                            setResendingVerification(true);
                            setFeedback(null);
                            try {
                              const res = await apiClient.post<{ message: string }>(
                                `/admin/students/${selected.overview.studentUserId}/resend-verification`,
                                {}
                              );
                              setFeedback({
                                tone: "success",
                                text:
                                  res.message ||
                                  `Verification link sent to ${selected.overview.email}.`,
                              });
                            } catch (err) {
                              setFeedback({
                                tone: "error",
                                text:
                                  err instanceof ApiClientError
                                    ? err.message
                                    : "Could not resend verification link.",
                              });
                            } finally {
                              setResendingVerification(false);
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold disabled:opacity-60"
                          style={{
                            borderColor: "var(--ps-blue)",
                            color: "var(--ps-blue)",
                          }}
                        >
                          <Mail className="h-3 w-3" />
                          <span>
                            {resendingVerification ? "Sending..." : "Resend Verification Link"}
                          </span>
                        </button>
                      </>
                    )}
                  </div>
                  <h2
                    className="text-xl font-semibold"
                    style={{ color: "var(--ps-text)" }}
                  >
                    {selected.overview.fullName}
                  </h2>
                  <p className="text-xs" style={{ color: "var(--ps-text-muted)" }}>
                    {selected.overview.email}
                  </p>
                </div>

                {mentors.length > 0 && (
                  <form onSubmit={handleAssignMentor} className="flex items-center gap-2 text-xs">
                    <UserCheck className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
                    <select
                      value={assignMentorId}
                      onChange={(e) => setAssignMentorId(e.target.value)}
                      className="ps-input rounded-xl px-2.5 py-1.5 text-xs"
                    >
                      <option value="">Assign Mentor...</option>
                      {mentors.map((m) => (
                        <option key={m.userId} value={m.userId}>
                          {m.fullName}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="ps-btn-accent rounded-xl px-3 py-1.5 font-semibold"
                    >
                      Assign
                    </button>
                  </form>
                )}
              </div>

              {feedback && (
                <div
                  className="flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium"
                  style={{
                    borderColor:
                      feedback.tone === "success" ? "var(--ps-emerald)" : "var(--ps-rose)",
                    background:
                      feedback.tone === "success" ? "var(--ps-emerald-soft)" : "var(--ps-rose-soft)",
                    color: feedback.tone === "success" ? "var(--ps-emerald)" : "var(--ps-rose)",
                  }}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{feedback.text}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2 text-xs">
                {(
                  [
                    ["guidance_notes", "Guidance & Confidential Notes"],
                    ["edit_profile", "Edit Profile & Academics"],
                    ["destination", "Country & Destination Change"],
                    ["overview", "Overview & Pathways"],
                    ["billing_exams", "Orders & Exam Results"],
                    ["documents", "Documents"],
                    ["timeline", "Chronological Timeline"],
                  ] as const
                ).map(([tabKey, label]) => {
                  const isActive = activeTab === tabKey;
                  return (
                    <button
                      key={tabKey}
                      type="button"
                      onClick={() => setActiveTab(tabKey)}
                      className="rounded-xl border px-3 py-1.5 font-semibold transition-colors"
                      style={{
                        borderColor: isActive ? "var(--ps-primary)" : "var(--ps-border)",
                        background: isActive ? "var(--ps-primary)" : "var(--ps-surface-muted)",
                        color: isActive ? "#FFFFFF" : "var(--ps-text)",
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {activeTab === "guidance_notes" && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="ps-card-muted rounded-2xl p-4 text-xs space-y-3">
                    <h3 className="font-semibold" style={{ color: "var(--ps-blue)" }}>
                      Student-Visible Guidance ({selected.studentGuidance.length})
                    </h3>
                    <form onSubmit={handleAddGuidance} className="space-y-2">
                      <input
                        type="text"
                        placeholder="Guidance title"
                        value={guidanceTitle}
                        onChange={(e) => setGuidanceTitle(e.target.value)}
                        className="ps-input w-full rounded-lg px-3 py-1.5 text-xs"
                      />
                      <textarea
                        rows={2}
                        placeholder="Guidance visible to student..."
                        value={guidanceBody}
                        onChange={(e) => setGuidanceBody(e.target.value)}
                        className="ps-input w-full rounded-lg px-3 py-1.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="ps-btn-primary rounded-lg px-3 py-1.5 font-semibold"
                      >
                        Publish Student Guidance
                      </button>
                    </form>
                    <div className="space-y-2">
                      {selected.studentGuidance.map((g) => (
                        <div key={g._id} className="ps-card rounded-lg p-2.5">
                          <strong style={{ color: "var(--ps-text)" }}>{g.title}</strong>
                          <p className="mt-1" style={{ color: "var(--ps-text-muted)" }}>
                            {g.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className="rounded-2xl border p-4 text-xs space-y-3"
                    style={{
                      borderColor: "var(--ps-rose)",
                      background: "var(--ps-rose-soft)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className="flex items-center gap-1.5 font-semibold"
                        style={{ color: "var(--ps-rose)" }}
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Confidential Internal Notes ({selected.internalNotes.length})</span>
                      </h3>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
                        style={{
                          background: "var(--ps-surface)",
                          color: "var(--ps-rose)",
                          border: "1px solid var(--ps-rose)",
                        }}
                      >
                        Staff Only · Hidden From Student
                      </span>
                    </div>
                    <form onSubmit={handleAddInternalNote} className="space-y-2">
                      <textarea
                        rows={2}
                        placeholder="Internal clinical/staff note..."
                        value={internalBody}
                        onChange={(e) => setInternalBody(e.target.value)}
                        className="ps-input w-full rounded-lg px-3 py-1.5 text-xs"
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
                        <div key={n._id} className="ps-card rounded-lg p-2.5">
                          <p className="text-[10px] font-semibold" style={{ color: "var(--ps-rose)" }}>
                            {n.confidentialityLevel} · {n.authorName}
                          </p>
                          <p className="mt-1" style={{ color: "var(--ps-text)" }}>
                            {n.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "edit_profile" && (
                <div className="space-y-6 text-xs">
                  <form onSubmit={handleSaveProfile} className="ps-card-muted rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2">
                      <Pencil className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
                      <h3 className="text-sm font-semibold" style={{ color: "var(--ps-text)" }}>
                        Personal, Residential &amp; Academic Information
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={profileForm.fullName}
                          onChange={(e) =>
                            setProfileForm((f) => ({ ...f, fullName: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                            Age
                          </label>
                          <input
                            type="number"
                            min={17}
                            max={100}
                            value={profileForm.age}
                            onChange={(e) => setProfileForm((f) => ({ ...f, age: e.target.value }))}
                            className="ps-input w-full rounded-xl px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                            Gender
                          </label>
                          <select
                            value={profileForm.gender}
                            onChange={(e) =>
                              setProfileForm((f) => ({ ...f, gender: e.target.value }))
                            }
                            className="ps-input w-full rounded-xl px-3 py-2"
                          >
                            <option value="">Unspecified</option>
                            <option value="female">Female</option>
                            <option value="male">Male</option>
                            <option value="non_binary">Non-binary</option>
                            <option value="prefer_not_to_say">Prefer not to say</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Phone Country Code &amp; Number
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={profileForm.phoneCountryCode}
                            onChange={(e) =>
                              setProfileForm((f) => ({ ...f, phoneCountryCode: e.target.value }))
                            }
                            className="ps-input w-20 rounded-xl px-2.5 py-2"
                          />
                          <input
                            type="text"
                            value={profileForm.phoneNumber}
                            onChange={(e) =>
                              setProfileForm((f) => ({ ...f, phoneNumber: e.target.value }))
                            }
                            className="ps-input flex-1 rounded-xl px-3 py-2"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Residential Country
                        </label>
                        <input
                          type="text"
                          value={profileForm.residentialCountry}
                          onChange={(e) =>
                            setProfileForm((f) => ({ ...f, residentialCountry: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Residential Address
                        </label>
                        <input
                          type="text"
                          value={profileForm.residentialAddress}
                          onChange={(e) =>
                            setProfileForm((f) => ({ ...f, residentialAddress: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Qualification (e.g. BPT / MPT)
                        </label>
                        <input
                          type="text"
                          value={profileForm.qualification}
                          onChange={(e) =>
                            setProfileForm((f) => ({ ...f, qualification: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          College / Institution
                        </label>
                        <input
                          type="text"
                          value={profileForm.college}
                          onChange={(e) =>
                            setProfileForm((f) => ({ ...f, college: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          University
                        </label>
                        <input
                          type="text"
                          value={profileForm.university}
                          onChange={(e) =>
                            setProfileForm((f) => ({ ...f, university: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                            Graduation Year
                          </label>
                          <input
                            type="number"
                            value={profileForm.graduationYear}
                            onChange={(e) =>
                              setProfileForm((f) => ({ ...f, graduationYear: e.target.value }))
                            }
                            className="ps-input w-full rounded-xl px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                            Experience (Years)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={profileForm.experienceYears}
                            onChange={(e) =>
                              setProfileForm((f) => ({ ...f, experienceYears: e.target.value }))
                            }
                            className="ps-input w-full rounded-xl px-3 py-2"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Council Registration Number
                        </label>
                        <input
                          type="text"
                          value={profileForm.registrationNumber}
                          onChange={(e) =>
                            setProfileForm((f) => ({ ...f, registrationNumber: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                            English Test
                          </label>
                          <input
                            type="text"
                            placeholder="IELTS / OET / PTE"
                            value={profileForm.englishTest}
                            onChange={(e) =>
                              setProfileForm((f) => ({ ...f, englishTest: e.target.value }))
                            }
                            className="ps-input w-full rounded-xl px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                            English Score
                          </label>
                          <input
                            type="text"
                            value={profileForm.englishScore}
                            onChange={(e) =>
                              setProfileForm((f) => ({ ...f, englishScore: e.target.value }))
                            }
                            className="ps-input w-full rounded-xl px-3 py-2"
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Audit Reason
                        </label>
                        <input
                          type="text"
                          value={profileForm.reason}
                          onChange={(e) =>
                            setProfileForm((f) => ({ ...f, reason: e.target.value }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={saving}
                        className="ps-btn-accent rounded-xl px-4 py-2 font-semibold disabled:opacity-60"
                      >
                        {saving ? "Saving..." : "Save Profile & Academics"}
                      </button>
                    </div>
                  </form>

                  <form onSubmit={handleSaveVerifications} className="ps-card-muted rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4" style={{ color: "var(--ps-emerald)" }} />
                      <h3 className="text-sm font-semibold" style={{ color: "var(--ps-text)" }}>
                        Credential &amp; KYC Verification Statuses
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Profile Verification
                        </label>
                        <select
                          value={verifyForm.profileVerificationStatus}
                          onChange={(e) =>
                            setVerifyForm((v) => ({
                              ...v,
                              profileVerificationStatus: e.target.value,
                            }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          {VERIFICATION_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Academic Verification
                        </label>
                        <select
                          value={verifyForm.academicVerificationStatus}
                          onChange={(e) =>
                            setVerifyForm((v) => ({
                              ...v,
                              academicVerificationStatus: e.target.value,
                            }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          {VERIFICATION_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Registration Verification
                        </label>
                        <select
                          value={verifyForm.registrationVerificationStatus}
                          onChange={(e) =>
                            setVerifyForm((v) => ({
                              ...v,
                              registrationVerificationStatus: e.target.value,
                            }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          {VERIFICATION_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={saving}
                        className="ps-btn-primary rounded-xl px-4 py-2 font-semibold disabled:opacity-60"
                      >
                        Update Verifications
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === "destination" && (
                <form onSubmit={handleSaveDestination} className="space-y-4 text-xs">
                  <div
                    className="rounded-2xl border p-4 space-y-1.5"
                    style={{
                      borderColor: "var(--ps-blue)",
                      background: "var(--ps-blue-soft)",
                    }}
                  >
                    <p className="font-semibold" style={{ color: "var(--ps-text)" }}>
                      Non-Destructive Country &amp; Destination Switching Policy
                    </p>
                    <p style={{ color: "var(--ps-text-muted)" }}>
                      Permanent Student ID (<strong>{selected.overview.studentId}</strong>), historical orders, invoices, payment receipts, exam results, uploaded documents, and historical pathways are preserved intact. Incompatible examination credits are never transferred automatically across authorities.
                    </p>
                  </div>

                  <div className="ps-card-muted rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4" style={{ color: "var(--ps-accent)" }} />
                      <h3 className="text-sm font-semibold" style={{ color: "var(--ps-text)" }}>
                        Destination &amp; Licensing Authority Configuration
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Destination Decision
                        </label>
                        <select
                          value={destForm.destinationDecision}
                          onChange={(e) =>
                            setDestForm((d) => ({
                              ...d,
                              destinationDecision: e.target.value as "decided" | "not_decided",
                            }))
                          }
                          className="ps-input w-full rounded-xl px-3 py-2"
                        >
                          <option value="decided">Decided (Country Selected)</option>
                          <option value="not_decided">Not Decided (Discovery Mode)</option>
                        </select>
                      </div>

                      {destForm.destinationDecision === "decided" && (
                        <>
                          <div>
                            <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                              Target Destination Country
                            </label>
                            <select
                              value={destForm.targetCountryCode}
                              onChange={(e) => handleCountrySelectChange(e.target.value)}
                              className="ps-input w-full rounded-xl px-3 py-2"
                            >
                              {Object.entries(COUNTRY_DEFAULTS).map(([code, meta]) => (
                                <option key={code} value={code}>
                                  {meta.label} ({code})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                              Licensing Authority
                            </label>
                            {destForm.targetCountryCode === "AE" ? (
                              <select
                                value={destForm.targetAuthorityCode}
                                onChange={(e) =>
                                  setDestForm((d) => ({
                                    ...d,
                                    targetAuthorityCode: e.target.value,
                                    targetExamCode: UAE_AUTHORITY_EXAMS[e.target.value] ?? "",
                                  }))
                                }
                                className="ps-input w-full rounded-xl px-3 py-2"
                              >
                                <option value="DHA">DHA (Dubai Health Authority)</option>
                                <option value="DOH">DOH (Department of Health Abu Dhabi)</option>
                                <option value="MOHAP">MOHAP (UAE Federal)</option>
                              </select>
                            ) : (
                              <input
                                type="text"
                                readOnly
                                value={destForm.targetAuthorityCode}
                                className="ps-input w-full rounded-xl px-3 py-2 opacity-80"
                              />
                            )}
                          </div>

                          <div>
                            <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                              Target Examination
                            </label>
                            <input
                              type="text"
                              value={destForm.targetExamCode}
                              onChange={(e) =>
                                setDestForm((d) => ({ ...d, targetExamCode: e.target.value }))
                              }
                              placeholder="Optional (e.g. APC Written, CPTE Written, NPTE)"
                              className="ps-input w-full rounded-xl px-3 py-2"
                            />
                          </div>

                          {destForm.targetCountryCode === "US" && (
                            <div className="sm:col-span-2">
                              <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                                US Target State (Optional)
                              </label>
                              <input
                                type="text"
                                value={destForm.targetState}
                                onChange={(e) =>
                                  setDestForm((d) => ({ ...d, targetState: e.target.value }))
                                }
                                placeholder="e.g. New York, Texas, California"
                                className="ps-input w-full rounded-xl px-3 py-2"
                              />
                            </div>
                          )}
                        </>
                      )}

                      <div className="sm:col-span-2">
                        <label className="mb-1 block font-medium" style={{ color: "var(--ps-text-muted)" }}>
                          Audit Reason (Required)
                        </label>
                        <input
                          type="text"
                          required
                          minLength={3}
                          placeholder="e.g. Student switched licensing target from Canada CAPR to Australia APC"
                          value={destForm.reason}
                          onChange={(e) => setDestForm((d) => ({ ...d, reason: e.target.value }))}
                          className="ps-input w-full rounded-xl px-3 py-2"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={saving}
                        className="ps-btn-accent rounded-xl px-4 py-2 font-semibold disabled:opacity-60"
                      >
                        {saving ? "Updating Destination..." : "Save Destination Change"}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {activeTab === "overview" && (
                <div className="space-y-4 text-xs">
                  <div className="ps-card-muted rounded-2xl p-4 space-y-1.5">
                    <p style={{ color: "var(--ps-text-muted)" }}>
                      Destination:{" "}
                      <strong style={{ color: "var(--ps-text)" }}>
                        {selected.overview.targetCountryCode || "Not Decided"}
                      </strong>{" "}
                      {selected.overview.targetAuthorityCode
                        ? `(${selected.overview.targetAuthorityCode})`
                        : ""}
                    </p>
                    <p style={{ color: "var(--ps-text-muted)" }}>
                      Decision Status:{" "}
                      <strong style={{ color: "var(--ps-text)" }}>
                        {selected.overview.destinationDecision}
                      </strong>
                    </p>
                    {selected.personalInfo?.residentialAddress && (
                      <p style={{ color: "var(--ps-text-muted)" }}>
                        Address:{" "}
                        <strong style={{ color: "var(--ps-text)" }}>
                          {selected.personalInfo.residentialAddress}
                          {selected.personalInfo.residentialCountry
                            ? `, ${selected.personalInfo.residentialCountry}`
                            : ""}
                        </strong>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="ps-card-muted rounded-2xl p-4 space-y-2">
                      <h3 className="font-semibold" style={{ color: "var(--ps-text)" }}>
                        Active Pathways ({activePathways.length})
                      </h3>
                      {activePathways.length === 0 ? (
                        <p style={{ color: "var(--ps-text-muted)" }}>No active pathway.</p>
                      ) : (
                        activePathways.map((pw) => (
                          <div key={pw._id} className="ps-card rounded-xl p-3">
                            <div className="flex items-center justify-between font-semibold">
                              <span style={{ color: "var(--ps-text)" }}>
                                {pw.countryCode} · {pw.authorityCode}
                              </span>
                              <span style={{ color: "var(--ps-emerald)" }}>{pw.status}</span>
                            </div>
                            <p className="mt-1" style={{ color: "var(--ps-text-muted)" }}>
                              Progress: {pw.progressPercent ?? 0}%{" "}
                              {pw.currentStage ? `· ${pw.currentStage}` : ""}
                            </p>
                          </div>
                        ))
                      )}

                      {archivedPathways.length > 0 && (
                        <div className="pt-2 space-y-1.5">
                          <p
                            className="text-[11px] font-semibold uppercase"
                            style={{ color: "var(--ps-text-muted)" }}
                          >
                            Archived Pathways ({archivedPathways.length})
                          </p>
                          {archivedPathways.map((pw) => (
                            <div key={pw._id} className="ps-card rounded-xl p-2.5 opacity-80">
                              <span style={{ color: "var(--ps-text)" }}>
                                {pw.countryCode} · {pw.authorityCode}
                              </span>{" "}
                              —{" "}
                              <span style={{ color: "var(--ps-amber)" }}>{pw.status}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="ps-card-muted rounded-2xl p-4 space-y-2">
                      <h3 className="font-semibold" style={{ color: "var(--ps-text)" }}>
                        Entitlements &amp; Validity ({(selected.entitlements ?? []).length})
                      </h3>
                      {(selected.entitlements ?? []).length === 0 ? (
                        <p style={{ color: "var(--ps-text-muted)" }}>No entitlements recorded.</p>
                      ) : (
                        (selected.entitlements ?? []).map((ent) => (
                          <div key={ent._id} className="ps-card rounded-xl p-3">
                            <div className="flex items-center justify-between font-semibold">
                              <span style={{ color: "var(--ps-text)" }}>
                                {ent.serviceName || ent.sourceItemCode}
                              </span>
                              <span style={{ color: "var(--ps-blue)" }}>{ent.status}</span>
                            </div>
                            <p className="mt-1" style={{ color: "var(--ps-text-muted)" }}>
                              Credits: {ent.remainingCredits ?? 0}/{ent.totalCredits ?? 0}
                              {ent.validUntil
                                ? ` · Valid Until ${new Date(ent.validUntil).toLocaleDateString()}`
                                : ""}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "documents" && (
                <div className="text-xs">
                  {selected.documentsRestricted ? (
                    <div
                      className="rounded-2xl border p-4"
                      style={{
                        borderColor: "var(--ps-amber)",
                        background: "var(--ps-amber-soft)",
                        color: "var(--ps-amber)",
                      }}
                    >
                      Academic and identity documents are restricted for your role permission scope.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(selected.documents ?? []).length === 0 ? (
                        <p className="py-4" style={{ color: "var(--ps-text-muted)" }}>
                          No documents uploaded yet.
                        </p>
                      ) : (
                        (selected.documents ?? []).map((d) => (
                          <div
                            key={d._id}
                            className="ps-card-muted flex justify-between rounded-xl p-3"
                          >
                            <span style={{ color: "var(--ps-text)" }}>
                              {d.title} ({d.category})
                            </span>
                            <span className="font-semibold" style={{ color: "var(--ps-blue)" }}>
                              {d.status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "billing_exams" && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
                  <div className="space-y-2">
                    <h3 className="font-semibold" style={{ color: "var(--ps-accent)" }}>
                      Orders ({selected.orders.length})
                    </h3>
                    {selected.orders.length === 0 ? (
                      <p style={{ color: "var(--ps-text-muted)" }}>No orders found.</p>
                    ) : (
                      selected.orders.map((o) => (
                        <div key={o._id} className="ps-card-muted rounded-xl p-3">
                          <strong style={{ color: "var(--ps-text)" }}>{o.orderNumber}</strong> ·{" "}
                          {o.currency} {(o.totalMinorUnits / 100).toFixed(0)} · {o.status}
                        </div>
                      ))
                    )}
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold" style={{ color: "var(--ps-blue)" }}>
                      Exam Results ({selected.examResults.length})
                    </h3>
                    {selected.examResults.length === 0 ? (
                      <p style={{ color: "var(--ps-text-muted)" }}>No exam attempts yet.</p>
                    ) : (
                      selected.examResults.map((r) => (
                        <div key={r._id} className="ps-card-muted rounded-xl p-3">
                          <strong style={{ color: "var(--ps-text)" }}>{r.examCode}</strong> ({r.mode}
                          ) · {r.percentage}%
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeTab === "timeline" && (
                <div className="space-y-2 text-xs">
                  {selected.timeline.map((ev) => (
                    <div
                      key={`${ev.timestamp}-${ev.type}-${ev.summary}`}
                      className="ps-card-muted flex flex-wrap justify-between gap-2 rounded-xl px-3 py-2"
                    >
                      <span style={{ color: "var(--ps-text)" }}>{ev.summary}</span>
                      <span style={{ color: "var(--ps-text-muted)" }}>
                        {new Date(ev.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
