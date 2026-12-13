"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Link2,
  MessageSquare,
  Plus,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  Video,
} from "lucide-react";
import { AdminPortalShell } from "@/components/admin/AdminPortalShell";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface AvailabilitySlot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

interface MentorRow {
  userId: string;
  email: string;
  fullName: string;
  designation: string;
  department: string;
  roleKeys: string[];
  qualifications: string;
  experienceYears: number;
  specialisations: string[];
  assignedCountryCodes: string[];
  supportedExamCategories: string[];
  subjects: string[];
  consultationFeeMinorUnits: number;
  currency: "INR" | "USD";
  timezone: string;
  availabilitySlots: AvailabilitySlot[];
  googleCalendarConnected: boolean;
  googleCalendarEmail: string | null;
  activeAssignedStudents: number;
  upcomingAppointments: number;
  completedAppointments: number;
}

interface CoachingSessionItem {
  _id?: string;
  title: string;
  scheduledAt: string;
  durationMinutes: number;
  topic: string;
  meetingUrl?: string;
  status: string;
}

interface CoachingMaterialItem {
  _id?: string;
  title: string;
  resourceType: string;
  url: string;
  description: string;
}

interface CoachingAssignmentItem {
  _id?: string;
  title: string;
  instructions: string;
  dueDate: string;
  maxScore: number;
}

interface CoachingRow {
  _id: string;
  code: string;
  title: string;
  examCategory: string;
  description: string;
  scheduleSummary: string;
  enrolledCount: number;
  status: string;
  sessions: CoachingSessionItem[];
  materials: CoachingMaterialItem[];
  assignments: CoachingAssignmentItem[];
}

interface AppointmentRow {
  _id: string;
  studentUserId: string;
  studentId: string;
  hostUserId?: string | null;
  hostName: string;
  hostRole: string;
  consultationType: string;
  topic: string;
  scheduledFor: string;
  durationMinutes: number;
  timezone: string;
  billingStatus: string;
  meetingUrl: string;
  googleMeetStatus: "not_configured" | "pending" | "created" | "failed";
  googleMeetError?: string | null;
  status: "scheduled" | "completed" | "cancelled" | "no_show";
  studentNotes: string;
  summaryNotes: string;
  internalNotes?: string;
  notificationDelivery?: {
    emailStatus: string;
    whatsappStatus: string;
  };
  consultationReport?: {
    published: boolean;
    publishedAt?: string | null;
    studentVisibleRecommendations?: string;
    weakSubjects?: string[];
    assignedTasks?: string[];
  };
}

interface GoogleCalendarStatus {
  serverConfigured: boolean;
  redirectUri: string;
  connected: boolean;
  calendarId: string;
  googleEmail: string | null;
  connectedAt: string | null;
  lastSyncError: string | null;
}

interface TeachingReportRow {
  userId: string;
  fullName: string;
  designation: string;
  department: string;
  googleCalendarConnected: boolean;
  assignedStudents: number;
  scheduledCount: number;
  completedCount: number;
  cancelledCount: number;
  totalTeachingMinutes: number;
  publishedReportsCount: number;
}

interface ReportsResponse {
  summary: {
    totalFaculty: number;
    connectedGoogleCalendars: number;
    totalScheduledCalls: number;
    totalCompletedCalls: number;
    totalPublishedReports: number;
    totalCohorts: number;
  };
  teachingReports: TeachingReportRow[];
  coachingReports: {
    programmeId: string;
    code: string;
    title: string;
    examCategory: string;
    status: string;
    enrolledStudents: number;
    sessionsCount: number;
    materialsCount: number;
    assignmentsCount: number;
  }[];
}

interface StudentListItem {
  userId: string;
  studentId: string;
  fullName: string;
  targetCountryCode: string | null;
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function MentorshipContent() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<string>(searchParams.get("tab") || "mentors");
  const [mentors, setMentors] = useState<MentorRow[]>([]);
  const [programmes, setProgrammes] = useState<CoachingRow[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [gcalStatus, setGcalStatus] = useState<GoogleCalendarStatus | null>(null);
  const [reports, setReports] = useState<ReportsResponse | null>(null);
  const [students, setStudents] = useState<StudentListItem[]>([]);

  const [banner, setBanner] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Assign student state
  const [assignStudentId, setAssignStudentId] = useState("");
  const [assignMentorId, setAssignMentorId] = useState("");
  const [assignRole, setAssignRole] = useState<
    "clinical_mentor" | "country_counsellor" | "documentation_specialist"
  >("clinical_mentor");

  // Edit faculty profile & availability state
  const [selectedFacultyId, setSelectedFacultyId] = useState("");
  const [editQuals, setEditQuals] = useState("");
  const [editExpYears, setEditExpYears] = useState(5);
  const [editSpecs, setEditSpecs] = useState("");
  const [editCountries, setEditCountries] = useState("");
  const [editFeeInr, setEditFeeInr] = useState(999);
  const [editTimezone, setEditTimezone] = useState("Asia/Kolkata");
  const [editSlots, setEditSlots] = useState<AvailabilitySlot[]>([
    { dayOfWeek: 1, startTime: "10:00", endTime: "13:00", isActive: true },
    { dayOfWeek: 3, startTime: "14:00", endTime: "17:00", isActive: true },
    { dayOfWeek: 5, startTime: "10:00", endTime: "13:00", isActive: false },
  ]);

  // Create cohort & add session/material/assignment state
  const [newCode, setNewCode] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newExamCategory, setNewExamCategory] = useState("CPTE_WRITTEN");
  const [newScheduleSummary, setNewScheduleSummary] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [activeProgrammeId, setActiveProgrammeId] = useState("");
  const [sessTitle, setSessTitle] = useState("");
  const [sessDate, setSessDate] = useState("");
  const [sessTopic, setSessTopic] = useState("");
  const [matTitle, setMatTitle] = useState("");
  const [matUrl, setMatUrl] = useState("");
  const [assignTitle, setAssignTitle] = useState("");
  const [assignInstructions, setAssignInstructions] = useState("");
  const [assignDueDate, setAssignDueDate] = useState("");

  // Appointment filter, reschedule & consultation report state
  const [apptFilter, setApptFilter] = useState("all");
  const [reportApptId, setReportApptId] = useState("");
  const [reportRecs, setReportRecs] = useState("");
  const [reportInternalNotes, setReportInternalNotes] = useState("");
  const [reportWeakSubjects, setReportWeakSubjects] = useState("");
  const [reportTasks, setReportTasks] = useState("");

  useEffect(() => {
    const t = searchParams.get("tab");
    if (t) setTab(t);
  }, [searchParams]);

  const loadData = useCallback(async () => {
    const [mRes, cRes, aRes, gRes, rRes, sRes] = await Promise.allSettled([
      apiClient.get<{ mentors: MentorRow[] }>("/mentors"),
      apiClient.get<{ programmes: CoachingRow[] }>("/coaching"),
      apiClient.get<{ appointments: AppointmentRow[] }>("/appointments"),
      apiClient.get<GoogleCalendarStatus>("/mentors/google-calendar/status"),
      apiClient.get<ReportsResponse>("/mentors/reports"),
      apiClient.get<{ students: StudentListItem[] }>("/mentors/my-students"),
    ]);
    if (mRes.status === "fulfilled") {
      setMentors(mRes.value.mentors);
      if (mRes.value.mentors.length > 0 && !selectedFacultyId) {
        const first = mRes.value.mentors[0];
        setSelectedFacultyId(first.userId);
        setAssignMentorId(first.userId);
      }
    }
    if (cRes.status === "fulfilled") {
      setProgrammes(cRes.value.programmes);
      if (cRes.value.programmes.length > 0 && !activeProgrammeId) {
        setActiveProgrammeId(cRes.value.programmes[0]._id);
      }
    }
    if (aRes.status === "fulfilled") {
      setAppointments(aRes.value.appointments);
      if (aRes.value.appointments.length > 0 && !reportApptId) {
        setReportApptId(aRes.value.appointments[0]._id);
      }
    }
    if (gRes.status === "fulfilled") setGcalStatus(gRes.value);
    if (rRes.status === "fulfilled") setReports(rRes.value);
    if (sRes.status === "fulfilled") {
      setStudents(sRes.value.students);
      if (sRes.value.students.length > 0 && !assignStudentId) {
        setAssignStudentId(sRes.value.students[0].userId);
      }
    }
  }, [selectedFacultyId, activeProgrammeId, reportApptId, assignStudentId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    const found = mentors.find((m) => m.userId === selectedFacultyId);
    if (!found) return;
    setEditQuals(found.qualifications || "");
    setEditExpYears(found.experienceYears || 0);
    setEditSpecs((found.specialisations || []).join(", "));
    setEditCountries((found.assignedCountryCodes || []).join(", "));
    setEditFeeInr(Math.round((found.consultationFeeMinorUnits || 99900) / 100));
    setEditTimezone(found.timezone || "Asia/Kolkata");
    if (found.availabilitySlots && found.availabilitySlots.length > 0) {
      setEditSlots(found.availabilitySlots);
    }
  }, [selectedFacultyId, mentors]);

  const handleAssignStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    try {
      await apiClient.post("/mentors/assignments", {
        studentUserId: assignStudentId,
        mentorUserId: assignMentorId,
        assignmentRole: assignRole,
      });
      setBanner({ kind: "ok", text: "Faculty assignment saved and student notified." });
      await loadData();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Could not assign student.",
      });
    }
  };

  const handleSaveFacultyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacultyId) return;
    setBanner(null);
    try {
      await apiClient.patch(`/mentors/${selectedFacultyId}/profile`, {
        qualifications: editQuals,
        experienceYears: Number(editExpYears),
        specialisations: editSpecs
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        assignedCountryCodes: editCountries
          .split(",")
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean),
        consultationFeeMinorUnits: Math.round(Number(editFeeInr) * 100),
        timezone: editTimezone,
        availabilitySlots: editSlots,
      });
      setBanner({ kind: "ok", text: "Faculty profile and weekly availability saved." });
      await loadData();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to save faculty profile.",
      });
    }
  };

  const handleConnectGoogle = async () => {
    setBanner(null);
    try {
      const res = await apiClient.get<{ authUrl: string }>("/mentors/google-calendar/auth-url");
      window.location.href = res.authUrl;
    } catch (err) {
      setBanner({
        kind: "err",
        text:
          err instanceof ApiClientError
            ? err.message
            : "Google Calendar OAuth is not configured on this server.",
      });
    }
  };

  const handleDisconnectGoogle = async () => {
    setBanner(null);
    try {
      await apiClient.delete("/mentors/google-calendar/disconnect");
      setBanner({ kind: "ok", text: "Google Calendar account disconnected." });
      await loadData();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Could not disconnect Google Calendar.",
      });
    }
  };

  const handleCreateProgramme = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    try {
      await apiClient.post("/coaching", {
        code: newCode,
        title: newTitle,
        examCategory: newExamCategory,
        scheduleSummary: newScheduleSummary,
        description: newDescription,
        mentorUserId: selectedFacultyId || null,
        status: "active",
      });
      setNewCode("");
      setNewTitle("");
      setNewScheduleSummary("");
      setNewDescription("");
      setBanner({ kind: "ok", text: "Coaching cohort created." });
      await loadData();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Failed to create coaching cohort.",
      });
    }
  };

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProgrammeId || !sessDate) return;
    setBanner(null);
    try {
      await apiClient.post(`/coaching/${activeProgrammeId}/sessions`, {
        title: sessTitle,
        scheduledAt: new Date(sessDate).toISOString(),
        durationMinutes: 90,
        topic: sessTopic,
        timezone: "Asia/Kolkata",
      });
      setSessTitle("");
      setSessDate("");
      setSessTopic("");
      setBanner({ kind: "ok", text: "Live online class session added to cohort." });
      await loadData();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Could not add session.",
      });
    }
  };

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProgrammeId) return;
    setBanner(null);
    try {
      await apiClient.post(`/coaching/${activeProgrammeId}/materials`, {
        title: matTitle,
        resourceType: "pdf",
        url: matUrl,
        description: "Cohort reference resource",
      });
      setMatTitle("");
      setMatUrl("");
      setBanner({ kind: "ok", text: "Study material added to cohort." });
      await loadData();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Could not add study material.",
      });
    }
  };

  const handleAddAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProgrammeId || !assignDueDate) return;
    setBanner(null);
    try {
      await apiClient.post(`/coaching/${activeProgrammeId}/assignments`, {
        title: assignTitle,
        instructions: assignInstructions,
        dueDate: new Date(assignDueDate).toISOString(),
        maxScore: 50,
      });
      setAssignTitle("");
      setAssignInstructions("");
      setAssignDueDate("");
      setBanner({ kind: "ok", text: "Assignment published to cohort." });
      await loadData();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Could not add assignment.",
      });
    }
  };

  const handlePublishReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportApptId) return;
    setBanner(null);
    try {
      await apiClient.post(`/appointments/${reportApptId}/report`, {
        studentVisibleRecommendations: reportRecs,
        internalNotes: reportInternalNotes,
        weakSubjects: reportWeakSubjects
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        assignedTasks: reportTasks
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        markCompleted: true,
        createStudyTasks: true,
      });
      setReportRecs("");
      setReportInternalNotes("");
      setReportWeakSubjects("");
      setReportTasks("");
      setBanner({
        kind: "ok",
        text: "Consultation report published, confidential notes isolated, and student tasks queued.",
      });
      await loadData();
    } catch (err) {
      setBanner({
        kind: "err",
        text: err instanceof ApiClientError ? err.message : "Could not publish consultation report.",
      });
    }
  };

  const filteredAppointments = appointments.filter((a) =>
    apptFilter === "all" ? true : a.status === apptFilter
  );

  return (
    <div className="space-y-6">
      {banner && (
        <div
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-medium ${
            banner.kind === "ok"
              ? "border-[var(--ps-badge-emerald-border)] bg-[var(--ps-badge-emerald-bg)] text-[var(--ps-badge-emerald-text)]"
              : "border-[var(--ps-badge-rose-border)] bg-[var(--ps-badge-rose-bg)] text-[var(--ps-badge-rose-text)]"
          }`}
        >
          {banner.kind === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <ShieldAlert className="h-4 w-4 shrink-0" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          ["mentors", `Professors & Mentors (${mentors.length})`],
          ["availability", "Availability & Google Meet"],
          ["coaching", `Coaching & Online Classes (${programmes.length})`],
          ["appointments", `Consultations & Appointments (${appointments.length})`],
          ["reports", "Teaching & Consultation Reports"],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-xl px-4 py-2 font-semibold transition-colors ${
              tab === k ? "ps-btn-primary" : "ps-btn-secondary"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: PROFESSORS & MENTORS */}
      {tab === "mentors" && (
        <div className="space-y-6">
          <div className="ps-card rounded-2xl p-6 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                  <UserCheck className="h-5 w-5 text-[var(--ps-accent)]" />
                  <span>Professors, Mentors &amp; Faculty Directory ({mentors.length})</span>
                </h2>
                <p className="mt-0.5 text-[var(--ps-text-secondary)]">
                  Clinical specialisations, country scopes, workload, and Google Meet readiness.
                </p>
              </div>
              <Link
                href="/admin/crm/"
                className="ps-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold"
              >
                Open Student 360° CRM →
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {mentors.map((m) => (
                <div
                  key={m.userId}
                  className="ps-card-muted flex flex-col justify-between rounded-2xl p-4 space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <strong className="text-sm font-semibold text-[var(--ps-text-primary)]">
                          {m.fullName}
                        </strong>
                        <p className="text-[11px] text-[var(--ps-text-secondary)]">
                          {m.designation} · {m.department}
                        </p>
                      </div>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: m.googleCalendarConnected
                            ? "var(--ps-badge-emerald-bg)"
                            : "var(--ps-badge-slate-bg)",
                          color: m.googleCalendarConnected
                            ? "var(--ps-badge-emerald-text)"
                            : "var(--ps-badge-slate-text)",
                          border: `1px solid ${
                            m.googleCalendarConnected
                              ? "var(--ps-badge-emerald-border)"
                              : "var(--ps-badge-slate-border)"
                          }`,
                        }}
                      >
                        {m.googleCalendarConnected ? "Meet Connected" : "Meet Offline"}
                      </span>
                    </div>

                    {m.qualifications && (
                      <p className="text-[11px] font-medium text-[var(--ps-blue)]">
                        {m.qualifications} ({m.experienceYears} yrs)
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1 pt-1">
                      {m.assignedCountryCodes.length > 0 ? (
                        m.assignedCountryCodes.map((cc) => (
                          <span
                            key={cc}
                            className="rounded-md px-2 py-0.5 text-[10px] font-semibold"
                            style={{
                              backgroundColor: "var(--ps-badge-gold-bg)",
                              color: "var(--ps-badge-gold-text)",
                              border: "1px solid var(--ps-badge-gold-border)",
                            }}
                          >
                            {cc}
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] text-[var(--ps-text-muted)]">
                          Global Country Scope
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-[var(--ps-border)] pt-2.5 flex items-center justify-between text-[11px] text-[var(--ps-text-secondary)]">
                    <span>Students: {m.activeAssignedStudents}</span>
                    <span>Upcoming: {m.upcomingAppointments}</span>
                    <span>
                      Fee: ₹{Math.round((m.consultationFeeMinorUnits || 99900) / 100)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Assign Student to Professor / Mentor */}
          <form onSubmit={handleAssignStudent} className="ps-card rounded-2xl p-6 text-xs">
            <h3 className="text-sm font-semibold text-[var(--ps-text-primary)]">
              Assign Student to Professor / Clinical Mentor
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
              <select
                value={assignStudentId}
                onChange={(e) => setAssignStudentId(e.target.value)}
                className="ps-input rounded-xl px-3 py-2"
              >
                {students.map((s) => (
                  <option key={s.userId} value={s.userId}>
                    {s.studentId} — {s.fullName} ({s.targetCountryCode || "Undecided"})
                  </option>
                ))}
              </select>
              <select
                value={assignMentorId}
                onChange={(e) => setAssignMentorId(e.target.value)}
                className="ps-input rounded-xl px-3 py-2"
              >
                {mentors.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.fullName} ({m.designation})
                  </option>
                ))}
              </select>
              <select
                value={assignRole}
                onChange={(e) =>
                  setAssignRole(
                    e.target.value as
                      | "clinical_mentor"
                      | "country_counsellor"
                      | "documentation_specialist"
                  )
                }
                className="ps-input rounded-xl px-3 py-2"
              >
                <option value="clinical_mentor">Clinical Mentor / Professor</option>
                <option value="country_counsellor">Country Counsellor</option>
                <option value="documentation_specialist">Documentation Specialist</option>
              </select>
              <button type="submit" className="ps-btn-accent rounded-xl px-4 py-2 font-semibold">
                Save Student Assignment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 2: AVAILABILITY & GOOGLE MEET */}
      {tab === "availability" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="ps-card rounded-2xl p-6 text-xs lg:col-span-5 space-y-4">
            <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
              <Video className="h-5 w-5 text-[var(--ps-accent)]" />
              <span>Google Calendar &amp; Google Meet OAuth</span>
            </h2>
            <p className="text-[var(--ps-text-secondary)]">
              Connect each professor&apos;s Google Workspace account to generate real verified
              Google Meet conferences on booking confirmation. Unconfigured environments never
              fabricate mock Meet links.
            </p>

            {gcalStatus && (
              <div className="ps-card-muted rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--ps-text-primary)]">
                    Server OAuth Config
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: gcalStatus.serverConfigured
                        ? "var(--ps-badge-emerald-bg)"
                        : "var(--ps-badge-amber-bg)",
                      color: gcalStatus.serverConfigured
                        ? "var(--ps-badge-emerald-text)"
                        : "var(--ps-badge-amber-text)",
                    }}
                  >
                    {gcalStatus.serverConfigured ? "Configured" : "Not Configured in Env"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--ps-text-primary)]">Your Account</span>
                  <span className="text-[var(--ps-text-secondary)]">
                    {gcalStatus.connected
                      ? `Connected (${gcalStatus.googleEmail || gcalStatus.calendarId})`
                      : "Not Connected"}
                  </span>
                </div>
                <div className="pt-1 text-[11px] text-[var(--ps-text-muted)] break-all">
                  Redirect URI: <code className="font-mono">{gcalStatus.redirectUri}</code>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleConnectGoogle()}
                className="ps-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
              >
                <Link2 className="h-4 w-4" /> Connect Google Calendar
              </button>
              {gcalStatus?.connected && (
                <button
                  type="button"
                  onClick={() => void handleDisconnectGoogle()}
                  className="ps-btn-secondary rounded-xl px-4 py-2 font-semibold"
                >
                  Disconnect
                </button>
              )}
            </div>
          </div>

          <form
            onSubmit={handleSaveFacultyProfile}
            className="ps-card rounded-2xl p-6 text-xs lg:col-span-7 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                <Clock className="h-5 w-5 text-[var(--ps-blue)]" />
                <span>Faculty Qualifications, Fees &amp; Weekly Availability</span>
              </h2>
              <select
                value={selectedFacultyId}
                onChange={(e) => setSelectedFacultyId(e.target.value)}
                className="ps-input rounded-xl px-3 py-1.5 font-medium"
              >
                {mentors.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
                  Qualifications
                </label>
                <input
                  value={editQuals}
                  onChange={(e) => setEditQuals(e.target.value)}
                  className="ps-input w-full rounded-xl px-3 py-2"
                  placeholder="MPT Musculoskeletal, PhD"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={editExpYears}
                  onChange={(e) => setEditExpYears(Number(e.target.value))}
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
                  Specialisations (comma separated)
                </label>
                <input
                  value={editSpecs}
                  onChange={(e) => setEditSpecs(e.target.value)}
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
                  Supported Country Codes
                </label>
                <input
                  value={editCountries}
                  onChange={(e) => setEditCountries(e.target.value)}
                  placeholder="CA, US, AU"
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
                  Consultation Fee (INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={editFeeInr}
                  onChange={(e) => setEditFeeInr(Number(e.target.value))}
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
                  Host Timezone
                </label>
                <input
                  value={editTimezone}
                  onChange={(e) => setEditTimezone(e.target.value)}
                  className="ps-input w-full rounded-xl px-3 py-2"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[var(--ps-text-primary)]">
                  Weekly Consulting Slots
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setEditSlots((prev) => [
                      ...prev,
                      { dayOfWeek: 2, startTime: "10:00", endTime: "12:00", isActive: true },
                    ])
                  }
                  className="ps-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px]"
                >
                  <Plus className="h-3 w-3" /> Add Slot
                </button>
              </div>
              {editSlots.map((slot, idx) => (
                <div
                  key={`${slot.dayOfWeek}-${idx}`}
                  className="ps-card-muted flex flex-wrap items-center gap-2 rounded-xl px-3 py-2"
                >
                  <select
                    value={slot.dayOfWeek}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setEditSlots((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, dayOfWeek: v } : s))
                      );
                    }}
                    className="ps-input rounded-lg px-2 py-1"
                  >
                    {DAY_NAMES.map((d, dIdx) => (
                      <option key={d} value={dIdx}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <input
                    type="time"
                    value={slot.startTime}
                    onChange={(e) => {
                      const v = e.target.value;
                      setEditSlots((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, startTime: v } : s))
                      );
                    }}
                    className="ps-input rounded-lg px-2 py-1"
                  />
                  <span>to</span>
                  <input
                    type="time"
                    value={slot.endTime}
                    onChange={(e) => {
                      const v = e.target.value;
                      setEditSlots((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, endTime: v } : s))
                      );
                    }}
                    className="ps-input rounded-lg px-2 py-1"
                  />
                  <label className="ml-auto inline-flex items-center gap-1.5 text-[11px]">
                    <input
                      type="checkbox"
                      checked={slot.isActive}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setEditSlots((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, isActive: checked } : s))
                        );
                      }}
                    />
                    Active
                  </label>
                </div>
              ))}
            </div>

            <button type="submit" className="ps-btn-accent rounded-xl px-5 py-2.5 font-semibold">
              Save Profile &amp; Availability
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: COACHING & ONLINE CLASSES */}
      {tab === "coaching" && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateProgramme}
              className="ps-card rounded-2xl p-6 space-y-3 lg:col-span-5"
            >
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                <GraduationCap className="h-5 w-5 text-[var(--ps-accent)]" />
                <span>Create Coaching Cohort</span>
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="Cohort Code (CPTE-NOV)"
                  className="ps-input rounded-xl px-3 py-2"
                />
                <select
                  value={newExamCategory}
                  onChange={(e) => setNewExamCategory(e.target.value)}
                  className="ps-input rounded-xl px-3 py-2"
                >
                  <option value="CPTE_WRITTEN">CPTE Written (CA)</option>
                  <option value="NPTE">NPTE (US)</option>
                  <option value="APC_WRITTEN">APC Written (AU)</option>
                  <option value="DHA">DHA (Dubai)</option>
                  <option value="DOH">DOH (Abu Dhabi)</option>
                  <option value="MOHAP">MOHAP (UAE)</option>
                </select>
              </div>
              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Cohort Title"
                className="ps-input w-full rounded-xl px-3 py-2"
              />
              <input
                required
                value={newScheduleSummary}
                onChange={(e) => setNewScheduleSummary(e.target.value)}
                placeholder="Schedule Summary (Mon & Thu 7:00 PM IST)"
                className="ps-input w-full rounded-xl px-3 py-2"
              />
              <textarea
                required
                rows={2}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Cohort curriculum scope and clinical focus..."
                className="ps-input w-full rounded-xl px-3 py-2"
              />
              <button type="submit" className="ps-btn-primary rounded-xl px-4 py-2 font-semibold">
                Create Active Cohort
              </button>
            </form>

            <div className="ps-card rounded-2xl p-6 space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                  <BookOpen className="h-5 w-5 text-[var(--ps-blue)]" />
                  <span>Schedule Online Class, Material &amp; Assignment</span>
                </h2>
                <select
                  value={activeProgrammeId}
                  onChange={(e) => setActiveProgrammeId(e.target.value)}
                  className="ps-input rounded-xl px-3 py-1.5 font-medium"
                >
                  {programmes.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.code} — {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <form onSubmit={handleAddSession} className="ps-card-muted rounded-xl p-3 space-y-2">
                  <strong className="text-[var(--ps-text-primary)]">+ Online Class</strong>
                  <input
                    required
                    value={sessTitle}
                    onChange={(e) => setSessTitle(e.target.value)}
                    placeholder="Class Title"
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  />
                  <input
                    required
                    type="datetime-local"
                    value={sessDate}
                    onChange={(e) => setSessDate(e.target.value)}
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  />
                  <input
                    required
                    value={sessTopic}
                    onChange={(e) => setSessTopic(e.target.value)}
                    placeholder="Clinical Topic"
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  />
                  <button type="submit" className="ps-btn-accent w-full rounded-lg py-1.5 font-semibold">
                    Add Class
                  </button>
                </form>

                <form onSubmit={handleAddMaterial} className="ps-card-muted rounded-xl p-3 space-y-2">
                  <strong className="text-[var(--ps-text-primary)]">+ Study Material</strong>
                  <input
                    required
                    value={matTitle}
                    onChange={(e) => setMatTitle(e.target.value)}
                    placeholder="Material Title"
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  />
                  <input
                    required
                    type="url"
                    value={matUrl}
                    onChange={(e) => setMatUrl(e.target.value)}
                    placeholder="https://..."
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  />
                  <button type="submit" className="ps-btn-primary w-full rounded-lg py-1.5 font-semibold">
                    Attach Resource
                  </button>
                </form>

                <form onSubmit={handleAddAssignment} className="ps-card-muted rounded-xl p-3 space-y-2">
                  <strong className="text-[var(--ps-text-primary)]">+ Assignment</strong>
                  <input
                    required
                    value={assignTitle}
                    onChange={(e) => setAssignTitle(e.target.value)}
                    placeholder="Assignment Title"
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  />
                  <input
                    required
                    type="datetime-local"
                    value={assignDueDate}
                    onChange={(e) => setAssignDueDate(e.target.value)}
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  />
                  <input
                    required
                    value={assignInstructions}
                    onChange={(e) => setAssignInstructions(e.target.value)}
                    placeholder="Case instructions..."
                    className="ps-input w-full rounded-lg px-2.5 py-1.5"
                  />
                  <button type="submit" className="ps-btn-primary w-full rounded-lg py-1.5 font-semibold">
                    Publish Task
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div className="ps-card rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-[var(--ps-text-primary)]">
              Active Coaching Cohorts ({programmes.length})
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {programmes.map((p) => (
                <div key={p._id} className="ps-card-muted rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[var(--ps-accent)]">{p.code}</span>
                    <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase bg-[var(--ps-badge-emerald-bg)] text-[var(--ps-badge-emerald-text)]">
                      {p.status} · {p.examCategory}
                    </span>
                  </div>
                  <strong className="block text-sm text-[var(--ps-text-primary)]">{p.title}</strong>
                  <p className="text-[var(--ps-text-secondary)]">{p.scheduleSummary}</p>
                  <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-[var(--ps-blue)]">
                    <span>{p.enrolledCount} Enrolled</span>
                    <span>{p.sessions?.length || 0} Classes</span>
                    <span>{p.materials?.length || 0} Materials</span>
                    <span>{p.assignments?.length || 0} Assignments</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CONSULTATIONS, APPOINTMENTS & REPORT PUBLISHING */}
      {tab === "appointments" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 text-xs">
          <div className="ps-card rounded-2xl p-6 space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
                <Calendar className="h-5 w-5 text-[var(--ps-accent)]" />
                <span>Appointment Calendar &amp; Queue ({filteredAppointments.length})</span>
              </h2>
              <div className="flex items-center gap-2">
                <select
                  value={apptFilter}
                  onChange={(e) => setApptFilter(e.target.value)}
                  className="ps-input rounded-xl px-3 py-1.5"
                >
                  <option value="all">All Statuses</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <button
                  type="button"
                  onClick={() => void loadData()}
                  className="ps-btn-secondary inline-flex items-center gap-1 rounded-xl px-3 py-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Refresh
                </button>
              </div>
            </div>

            {filteredAppointments.length === 0 ? (
              <p className="text-[var(--ps-text-secondary)]">No appointments match this filter.</p>
            ) : (
              <div className="space-y-3">
                {filteredAppointments.map((a) => (
                  <div key={a._id} className="ps-card-muted rounded-2xl p-4 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <strong className="text-sm text-[var(--ps-text-primary)]">{a.topic}</strong>
                        <p className="text-[11px] text-[var(--ps-text-secondary)]">
                          Student {a.studentId} · Host: {a.hostName} ·{" "}
                          {new Date(a.scheduledFor).toLocaleString()} ({a.timezone || "Asia/Kolkata"})
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase"
                          style={{
                            backgroundColor:
                              a.status === "completed"
                                ? "var(--ps-badge-emerald-bg)"
                                : a.status === "cancelled"
                                ? "var(--ps-badge-rose-bg)"
                                : "var(--ps-badge-blue-bg)",
                            color:
                              a.status === "completed"
                                ? "var(--ps-badge-emerald-text)"
                                : a.status === "cancelled"
                                ? "var(--ps-badge-rose-text)"
                                : "var(--ps-badge-blue-text)",
                          }}
                        >
                          {a.status}
                        </span>
                        <span className="rounded-full px-2 py-0.5 text-[10px] font-medium bg-[var(--ps-badge-gold-bg)] text-[var(--ps-badge-gold-text)]">
                          Meet: {a.googleMeetStatus}
                        </span>
                        {a.notificationDelivery && (
                          <span className="rounded-full px-2 py-0.5 text-[10px] font-medium bg-[var(--ps-badge-slate-bg)] text-[var(--ps-badge-slate-text)]">
                            WA: {a.notificationDelivery.whatsappStatus}
                          </span>
                        )}
                      </div>
                    </div>

                    {a.consultationReport?.published && (
                      <div className="rounded-xl border border-[var(--ps-border)] bg-[var(--ps-surface)] p-3 space-y-1">
                        <p className="font-semibold text-[var(--ps-emerald)]">
                          Student-Visible Report Published
                        </p>
                        <p className="text-[var(--ps-text-secondary)]">
                          {a.consultationReport.studentVisibleRecommendations}
                        </p>
                        {a.internalNotes && (
                          <p className="pt-1 text-[11px] text-[var(--ps-rose)]">
                            Staff-Only Internal Note: {a.internalNotes}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setReportApptId(a._id)}
                        className="ps-btn-secondary rounded-lg px-3 py-1 text-[11px] font-semibold"
                      >
                        <FileText className="mr-1 inline h-3 w-3" />
                        Select for Report
                      </button>
                      {a.meetingUrl && (
                        <a
                          href={a.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="ps-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-semibold"
                        >
                          <Video className="h-3 w-3" /> Join Google Meet
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handlePublishReport}
            className="ps-card rounded-2xl p-6 space-y-3 lg:col-span-5"
          >
            <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
              <MessageSquare className="h-5 w-5 text-[var(--ps-blue)]" />
              <span>Publish Consultation Report</span>
            </h2>
            <p className="text-[var(--ps-text-secondary)]">
              Student-visible recommendations and tasks sync directly to the Student Portal. Internal
              staff notes are stored strictly server-side and never sent to students.
            </p>

            <div>
              <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
                Target Appointment
              </label>
              <select
                value={reportApptId}
                onChange={(e) => setReportApptId(e.target.value)}
                className="ps-input w-full rounded-xl px-3 py-2"
              >
                {appointments.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.studentId} — {a.topic} ({a.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
                Student-Visible Recommendations *
              </label>
              <textarea
                required
                minLength={5}
                rows={3}
                value={reportRecs}
                onChange={(e) => setReportRecs(e.target.value)}
                placeholder="Actionable guidance visible on Student Portal..."
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
                Weak Subjects (comma separated)
              </label>
              <input
                value={reportWeakSubjects}
                onChange={(e) => setReportWeakSubjects(e.target.value)}
                placeholder="Cardiopulmonary, Differential Screening"
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
                Assigned Study Tasks (one per line)
              </label>
              <textarea
                rows={2}
                value={reportTasks}
                onChange={(e) => setReportTasks(e.target.value)}
                placeholder="Complete 25 Cardiopulmonary MCQs&#10;Review ICU Contraindications"
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium text-[var(--ps-rose)]">
                Confidential Internal Notes (Staff Only — Hidden from Student)
              </label>
              <textarea
                rows={2}
                value={reportInternalNotes}
                onChange={(e) => setReportInternalNotes(e.target.value)}
                placeholder="Internal faculty observations..."
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>

            <button type="submit" className="ps-btn-accent w-full rounded-xl py-2.5 font-semibold">
              Complete Session &amp; Publish Report
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: TEACHING & CONSULTATION REPORTS */}
      {tab === "reports" && reports && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {[
              ["Total Faculty", reports.summary.totalFaculty],
              ["Google Meet Linked", reports.summary.connectedGoogleCalendars],
              ["Scheduled Sessions", reports.summary.totalScheduledCalls],
              ["Completed Calls", reports.summary.totalCompletedCalls],
              ["Published Reports", reports.summary.totalPublishedReports],
              ["Active Cohorts", reports.summary.totalCohorts],
            ].map(([label, val]) => (
              <div key={String(label)} className="ps-card rounded-2xl p-4">
                <p className="text-[11px] font-medium text-[var(--ps-text-secondary)] uppercase">
                  {label}
                </p>
                <p className="mt-1 font-serif text-2xl font-bold text-[var(--ps-text-primary)]">
                  {val}
                </p>
              </div>
            ))}
          </div>

          <div className="ps-card rounded-2xl p-6 space-y-3 overflow-x-auto">
            <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--ps-text-primary)]">
              <BarChart3 className="h-5 w-5 text-[var(--ps-accent)]" />
              <span>Professor &amp; Mentor Teaching Report</span>
            </h2>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--ps-border)] text-[var(--ps-text-secondary)]">
                  <th className="py-2 pr-4">Faculty Member</th>
                  <th className="py-2 pr-4">Assigned Students</th>
                  <th className="py-2 pr-4">Scheduled</th>
                  <th className="py-2 pr-4">Completed</th>
                  <th className="py-2 pr-4">Teaching Minutes</th>
                  <th className="py-2">Published Reports</th>
                </tr>
              </thead>
              <tbody>
                {reports.teachingReports.map((row) => (
                  <tr key={row.userId} className="border-b border-[var(--ps-border)]/60">
                    <td className="py-2.5 pr-4 font-semibold text-[var(--ps-text-primary)]">
                      {row.fullName}
                      <span className="block text-[11px] font-normal text-[var(--ps-text-secondary)]">
                        {row.designation}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4">{row.assignedStudents}</td>
                    <td className="py-2.5 pr-4">{row.scheduledCount}</td>
                    <td className="py-2.5 pr-4">{row.completedCount}</td>
                    <td className="py-2.5 pr-4">{row.totalTeachingMinutes} min</td>
                    <td className="py-2.5">{row.publishedReportsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminMentorshipPage() {
  return (
    <AdminPortalShell
      title="Professors & Mentorship"
      subtitle="Faculty Directory, Availability & Google Meet, Live Cohorts, Consultations & Teaching Reports"
    >
      <Suspense fallback={<div className="text-xs text-[var(--ps-text-secondary)]">Loading mentorship workspace...</div>}>
        <MentorshipContent />
      </Suspense>
    </AdminPortalShell>
  );
}
