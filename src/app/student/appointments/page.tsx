"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Calendar, CheckCircle2, Clock, Plus, Video, XCircle } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient, ApiClientError } from "@/lib/apiClient";

interface AppointmentItem {
  _id: string;
  hostName: string;
  hostRole: string;
  topic: string;
  scheduledFor: string;
  durationMinutes: number;
  meetingUrl: string;
  status: string;
  studentNotes: string;
  summaryNotes: string;
}

function AppointmentsContent() {
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [topic, setTopic] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [studentNotes, setStudentNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAppointments = useCallback(async () => {
    const res = await apiClient
      .get<{ appointments: AppointmentItem[] }>("/appointments")
      .catch(() => ({ appointments: [] }));
    setAppointments(res.appointments);
  }, []);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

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
        topic: topic.trim(),
        scheduledFor: new Date(scheduledDate).toISOString(),
        durationMinutes,
        studentNotes: studentNotes.trim(),
      });
      setTopic("");
      setScheduledDate("");
      setStudentNotes("");
      setFeedback("Appointment scheduled and confirmed with your advisor.");
      await loadAppointments();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not book appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await apiClient.patch(`/appointments/${id}`, { status: "cancelled" });
      await loadAppointments();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-obsidian rounded-3xl border border-white/10 p-6">
        <p className="text-[11px] font-bold tracking-[0.2em] text-[#D4AF37] uppercase">
          Advisory &amp; Mentorship Scheduling
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
          Appointments &amp; 1-on-1 Sessions
        </h1>
        <p className="mt-1 text-xs text-slate-300">
          Book documentation review calls, study-plan check-ins, and mentor guidance sessions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleBook}
          className="glass-obsidian space-y-4 rounded-3xl border border-white/10 p-6 text-xs lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-white">
            <Plus className="h-4 w-4 text-[#D4AF37]" /> Book New Appointment
          </h2>

          {feedback && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/30 p-3 text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-rose-400/40 bg-rose-950/30 p-3 text-rose-200">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block font-medium text-slate-300">Session Topic</label>
            <input
              required
              minLength={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. NPTE Cardiopulmonary Strategy Review"
              className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">
              Preferred Date &amp; Time
            </label>
            <input
              required
              type="datetime-local"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">Duration (minutes)</label>
            <select
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
            >
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-300">Agenda / Questions</label>
            <textarea
              rows={3}
              value={studentNotes}
              onChange={(e) => setStudentNotes(e.target.value)}
              placeholder="Optional notes for your mentor or documentation specialist"
              className="w-full rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold w-full rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-50"
          >
            {submitting ? "Scheduling..." : "Schedule Appointment"}
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {appointments.length === 0 ? (
            <div className="glass-obsidian rounded-3xl p-8 text-center text-xs text-slate-400">
              <Calendar className="mx-auto h-10 w-10 text-[#38BDF8]" />
              <p className="mt-3 text-sm font-semibold text-white">No appointments scheduled yet.</p>
            </div>
          ) : (
            appointments.map((appt) => (
              <div
                key={appt._id}
                className="glass-obsidian rounded-2xl border border-white/10 p-5 text-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#163D73] px-2.5 py-0.5 text-[10px] font-semibold text-[#7DD3FC] uppercase">
                        {appt.status}
                      </span>
                      <span className="text-slate-400">{appt.hostRole}</span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-lg font-semibold text-white">
                      {appt.topic}
                    </h3>
                    <p className="mt-0.5 text-slate-300">Specialist: {appt.hostName}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#FFE5A0]">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(appt.scheduledFor).toLocaleString()} · {appt.durationMinutes} min
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {appt.meetingUrl && appt.status === "scheduled" && (
                      <a
                        href={appt.meetingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-cerulean inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold"
                      >
                        <Video className="h-3.5 w-3.5" /> Join Link
                      </a>
                    )}
                    {appt.status === "scheduled" && (
                      <button
                        type="button"
                        onClick={() => void handleCancel(appt._id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-400/35 px-3 py-1.5 text-[11px] text-rose-200 hover:bg-rose-950/40"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                </div>
                {appt.summaryNotes && (
                  <p className="mt-3 rounded-xl border border-white/10 bg-[#071426] p-3 text-[11px] text-slate-300">
                    Summary: {appt.summaryNotes}
                  </p>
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
