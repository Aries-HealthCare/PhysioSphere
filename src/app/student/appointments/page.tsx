"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Plus,
  RefreshCw,
  UserCheck,
  Video,
  XCircle,
} from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface AvailableProfessional {
  userId: string;
  fullName: string;
  designation: string;
  qualifications: string;
  experienceYears: number;
  assignedCountryCodes: string[];
  consultationFeeMinorUnits: number;
  currency: string;
  timezone: string;
  googleCalendarConnected: boolean;
  availabilitySlots: { dayOfWeek: number; startTime: string; endTime: string; isActive: boolean }[];
}

interface AppointmentItem {
  _id: string;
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
  status: string;
  studentNotes: string;
  summaryNotes: string;
  rescheduleCount: number;
  consultationReport?: {
    published: boolean;
    publishedAt?: string | null;
    studentVisibleRecommendations?: string;
    weakSubjects?: string[];
    assignedTasks?: string[];
    recommendedServiceCodes?: string[];
  };
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function AppointmentsContent() {
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [professionals, setProfessionals] = useState<AvailableProfessional[]>([]);
  const [hostUserId, setHostUserId] = useState("");
  const [consultationType, setConsultationType] = useState("clinical_mentorship");
  const [topic, setTopic] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [useConsultationCredit, setUseConsultationCredit] = useState(false);
  const [studentNotes, setStudentNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [apptRes, profRes] = await Promise.allSettled([
      apiClient.get<{ appointments: AppointmentItem[] }>("/appointments"),
      apiClient.get<{ professionals: AvailableProfessional[] }>("/mentors/available"),
    ]);
    if (apptRes.status === "fulfilled") setAppointments(apptRes.value.appointments);
    if (profRes.status === "fulfilled") {
      setProfessionals(profRes.value.professionals);
      if (profRes.value.professionals.length > 0 && !hostUserId) {
        setHostUserId(profRes.value.professionals[0].userId);
      }
    }
  }, [hostUserId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const selectedProf = professionals.find((p) => p.userId === hostUserId) || null;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduledDate) {
      setError("Please choose a preferred date and time.");
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    setError(null);
    try {
      await apiClient.post("/appointments", {
        hostUserId: hostUserId || null,
        consultationType,
        topic: topic.trim(),
        scheduledFor: new Date(scheduledDate).toISOString(),
        durationMinutes,
        timezone: selectedProf?.timezone || "Asia/Kolkata",
        useConsultationCredit,
        studentNotes: studentNotes.trim(),
      });
      setTopic("");
      setScheduledDate("");
      setStudentNotes("");
      setFeedback("Appointment scheduled and confirmed. Check session notifications & Meet status below.");
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not book appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReschedule = async (id: string) => {
    if (!rescheduleDate) return;
    setError(null);
    setFeedback(null);
    try {
      await apiClient.patch(`/appointments/${id}/reschedule`, {
        scheduledFor: new Date(rescheduleDate).toISOString(),
      });
      setRescheduleId(null);
      setRescheduleDate("");
      setFeedback("Appointment rescheduled successfully.");
      await loadData();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not reschedule appointment.");
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await apiClient.patch(`/appointments/${id}`, { status: "cancelled" });
      await loadData();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="ps-card rounded-2xl p-6">
        <p className="text-[11px] font-bold tracking-[0.2em] text-[var(--ps-accent)] uppercase">
          Advisory, Mentorship &amp; Google Meet Scheduling
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-[var(--ps-text-primary)]">
          Appointments &amp; 1-on-1 Faculty Sessions
        </h1>
        <p className="mt-1 text-xs text-[var(--ps-text-secondary)]">
          Book clinical strategy consultations, inspect verified Google Meet links, reschedule within
          policy, and review published post-session reports.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleBook} className="ps-card space-y-4 rounded-2xl p-6 text-xs lg:col-span-5">
          <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-[var(--ps-text-primary)]">
            <Plus className="h-4 w-4 text-[var(--ps-accent)]" /> Book New Appointment
          </h2>

          {feedback && (
            <div className="flex items-center gap-2 rounded-xl border border-[var(--ps-badge-emerald-border)] bg-[var(--ps-badge-emerald-bg)] p-3 text-[var(--ps-badge-emerald-text)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-[var(--ps-badge-rose-border)] bg-[var(--ps-badge-rose-bg)] p-3 text-[var(--ps-badge-rose-text)]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
              Select Professor / Mentor
            </label>
            <select
              value={hostUserId}
              onChange={(e) => setHostUserId(e.target.value)}
              className="ps-input w-full rounded-xl px-3 py-2"
            >
              {professionals.length === 0 ? (
                <option value="">Assigned Advisor</option>
              ) : (
                professionals.map((p) => (
                  <option key={p.userId} value={p.userId}>
                    {p.fullName} — {p.designation} (₹
                    {Math.round((p.consultationFeeMinorUnits || 99900) / 100)})
                  </option>
                ))
              )}
            </select>
            {selectedProf && (
              <div className="ps-card-muted mt-2 rounded-xl p-3 text-[11px] space-y-1">
                <p className="font-semibold text-[var(--ps-text-primary)] flex items-center gap-1.5">
                  <UserCheck className="h-3.5 w-3.5 text-[var(--ps-blue)]" />
                  {selectedProf.qualifications || selectedProf.designation} ·{" "}
                  {selectedProf.experienceYears} yrs
                </p>
                <p className="text-[var(--ps-text-secondary)]">
                  Timezone: {selectedProf.timezone} · Slots:{" "}
                  {selectedProf.availabilitySlots.length > 0
                    ? selectedProf.availabilitySlots
                        .map((s) => `${DAY_NAMES[s.dayOfWeek]} ${s.startTime}-${s.endTime}`)
                        .join(", ")
                    : "Flexible Advisor Schedule"}
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
              Consultation Type
            </label>
            <select
              value={consultationType}
              onChange={(e) => setConsultationType(e.target.value)}
              className="ps-input w-full rounded-xl px-3 py-2"
            >
              <option value="clinical_mentorship">1-on-1 Clinical Mentorship</option>
              <option value="exam_strategy">Exam Strategy &amp; Blueprint Coaching</option>
              <option value="document_review">Regulatory Document Review</option>
              <option value="country_guidance">Country Pathway Selection</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
              Session Topic *
            </label>
            <input
              required
              minLength={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. CPTE Cardiopulmonary Strategy Review"
              className="ps-input w-full rounded-xl px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
                Preferred Date &amp; Time *
              </label>
              <input
                required
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="ps-input w-full rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
                Duration
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="ps-input w-full rounded-xl px-3 py-2"
              >
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-[var(--ps-text-secondary)]">
            <input
              type="checkbox"
              checked={useConsultationCredit}
              onChange={(e) => setUseConsultationCredit(e.target.checked)}
            />
            <span>Use an active Consultation / Mentorship Credit from my account</span>
          </label>

          <div>
            <label className="mb-1 block font-medium text-[var(--ps-text-secondary)]">
              Agenda / Clinical Questions
            </label>
            <textarea
              rows={2}
              value={studentNotes}
              onChange={(e) => setStudentNotes(e.target.value)}
              placeholder="Topics or questions for your professor or mentor"
              className="ps-input w-full rounded-xl px-3 py-2"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="ps-btn-accent w-full rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-50"
          >
            {submitting ? "Confirming Slot..." : "Schedule Appointment"}
          </button>
        </form>

        <div className="space-y-4 lg:col-span-7">
          {appointments.length === 0 ? (
            <div className="ps-card rounded-2xl p-8 text-center text-xs text-[var(--ps-text-secondary)]">
              <Calendar className="mx-auto h-10 w-10 text-[var(--ps-blue)]" />
              <p className="mt-3 text-sm font-semibold text-[var(--ps-text-primary)]">
                No appointments scheduled yet.
              </p>
            </div>
          ) : (
            appointments.map((appt) => (
              <div key={appt._id} className="ps-card rounded-2xl p-5 text-xs space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase"
                        style={{
                          backgroundColor:
                            appt.status === "completed"
                              ? "var(--ps-badge-emerald-bg)"
                              : appt.status === "cancelled"
                              ? "var(--ps-badge-rose-bg)"
                              : "var(--ps-badge-blue-bg)",
                          color:
                            appt.status === "completed"
                              ? "var(--ps-badge-emerald-text)"
                              : appt.status === "cancelled"
                              ? "var(--ps-badge-rose-text)"
                              : "var(--ps-badge-blue-text)",
                        }}
                      >
                        {appt.status}
                      </span>
                      <span className="text-[var(--ps-text-secondary)]">{appt.hostRole}</span>
                      <span className="rounded-full px-2 py-0.5 text-[10px] bg-[var(--ps-badge-gold-bg)] text-[var(--ps-badge-gold-text)]">
                        {appt.billingStatus.replace(/_/g, " ")}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-lg font-semibold text-[var(--ps-text-primary)]">
                      {appt.topic}
                    </h3>
                    <p className="mt-0.5 text-[var(--ps-text-secondary)]">
                      Faculty: {appt.hostName}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[var(--ps-accent)] font-medium">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(appt.scheduledFor).toLocaleString()} ({appt.timezone || "Asia/Kolkata"}
                      ) · {appt.durationMinutes} min
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {appt.meetingUrl && appt.status === "scheduled" ? (
                      <a
                        href={appt.meetingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="ps-btn-primary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold"
                      >
                        <Video className="h-3.5 w-3.5" /> Join Google Meet
                      </a>
                    ) : (
                      appt.status === "scheduled" && (
                        <span className="inline-flex items-center gap-1 rounded-xl border border-[var(--ps-border)] px-3 py-1.5 text-[11px] text-[var(--ps-text-secondary)]">
                          <Video className="h-3.5 w-3.5" />
                          {appt.googleMeetStatus === "pending"
                            ? "Meet Link Pending"
                            : "Meet via Calendar Pending"}
                        </span>
                      )
                    )}
                    {appt.status === "scheduled" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setRescheduleId(rescheduleId === appt._id ? null : appt._id)
                          }
                          className="ps-btn-secondary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold"
                        >
                          <RefreshCw className="h-3.5 w-3.5" /> Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCancel(appt._id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[var(--ps-badge-rose-border)] px-3 py-1.5 text-[11px] text-[var(--ps-badge-rose-text)]"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {rescheduleId === appt._id && (
                  <div className="ps-card-muted flex flex-wrap items-center gap-2 rounded-xl p-3">
                    <input
                      type="datetime-local"
                      value={rescheduleDate}
                      onChange={(e) => setRescheduleDate(e.target.value)}
                      className="ps-input rounded-lg px-2.5 py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => void handleReschedule(appt._id)}
                      className="ps-btn-primary rounded-lg px-3 py-1.5 font-semibold"
                    >
                      Confirm New Slot
                    </button>
                  </div>
                )}

                {appt.consultationReport?.published && (
                  <div className="ps-card-muted rounded-xl p-4 space-y-2 border-l-4 border-l-[var(--ps-accent)]">
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--ps-text-primary)]">
                      <FileText className="h-4 w-4 text-[var(--ps-accent)]" />
                      <span>Published Consultation Report</span>
                    </div>
                    <p className="text-[var(--ps-text-secondary)]">
                      {appt.consultationReport.studentVisibleRecommendations}
                    </p>
                    {appt.consultationReport.weakSubjects &&
                      appt.consultationReport.weakSubjects.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {appt.consultationReport.weakSubjects.map((sub) => (
                            <span
                              key={sub}
                              className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold bg-[var(--ps-badge-amber-bg)] text-[var(--ps-badge-amber-text)]"
                            >
                              Focus: {sub}
                            </span>
                          ))}
                        </div>
                      )}
                    {appt.consultationReport.assignedTasks &&
                      appt.consultationReport.assignedTasks.length > 0 && (
                        <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-[var(--ps-text-primary)]">
                          {appt.consultationReport.assignedTasks.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function StudentAppointmentsPage() {
  return (
    <ProtectedRoute requiredAccountType="student">
      <StudentPortalLayout
        title="Appointments"
        subtitle="1-on-1 mentorship calls, country consultations, and documentation reviews"
      >
        <AppointmentsContent />
      </StudentPortalLayout>
    </ProtectedRoute>
  );
}
