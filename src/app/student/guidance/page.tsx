"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Calendar, GraduationCap, MessageSquare } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StudentPortalLayout } from "@/components/student/StudentPortalLayout";
import { apiClient } from "@/lib/apiClient";

interface GuidanceItem {
  _id: string;
  authorName: string;
  category: string;
  title: string;
  body: string;
  recommendedExamCode: string | null;
  createdAt: string;
}

interface CoachingProgramme {
  _id: string;
  code: string;
  title: string;
  examCategory: string;
  description: string;
  scheduleSummary: string;
  isEnrolled?: boolean;
}

interface AppointmentItem {
  _id: string;
  hostName: string;
  hostRole: string;
  topic: string;
  scheduledFor: string;
  durationMinutes: number;
  status: string;
}

function GuidanceContent() {
  const [guidance, setGuidance] = useState<GuidanceItem[]>([]);
  const [programmes, setProgrammes] = useState<CoachingProgramme[]>([]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [topic, setTopic] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [bookingMsg, setBookingMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [gRes, cRes, aRes] = await Promise.allSettled([
      apiClient.get<{ guidance: GuidanceItem[] }>("/mentors/guidance/me"),
      apiClient.get<{ programmes: CoachingProgramme[] }>("/coaching"),
      apiClient.get<{ appointments: AppointmentItem[] }>("/appointments"),
    ]);
    if (gRes.status === "fulfilled") setGuidance(gRes.value.guidance);
    if (cRes.status === "fulfilled") setProgrammes(cRes.value.programmes);
    if (aRes.status === "fulfilled") setAppointments(aRes.value.appointments);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !scheduledFor) return;
    await apiClient.post("/appointments", {
      topic,
      scheduledFor: new Date(scheduledFor).toISOString(),
      durationMinutes: 45,
    });
    setTopic("");
    setScheduledFor("");
    setBookingMsg("Appointment scheduled with your guidance team.");
    await loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="glass-sapphire-card rounded-3xl p-6">
        <p className="text-xs font-semibold tracking-wider text-[#D4AF37] uppercase">
          Mentorship &amp; Academic Coaching
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-white">
          Mentor Guidance, Coaching Cohorts &amp; Appointments
        </h1>
      </div>

      {/* Mentor Guidance Feed (Student-visible only) */}
      <div className="glass-obsidian rounded-3xl p-6">
        <div className="flex items-center gap-2 text-[#D4AF37]">
          <MessageSquare className="h-5 w-5" />
          <h2 className="text-base font-semibold text-white">
            Mentor Guidance Notes ({guidance.length})
          </h2>
        </div>
        {guidance.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">
            No mentor guidance notes published yet. Your mentor&apos;s recommendations will appear here.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {guidance.map((g) => (
              <div key={g._id} className="rounded-2xl border border-white/10 bg-[#071426] p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-sm text-white">{g.title}</strong>
                  <span className="rounded-full bg-[#38BDF8]/15 px-2.5 py-0.5 text-[11px] text-[#7DD3FC]">
                    {g.category}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-slate-300">{g.body}</p>
                <p className="mt-2 text-[11px] text-slate-500">
                  By {g.authorName} · {new Date(g.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Coaching Programmes */}
      <div className="glass-obsidian rounded-3xl p-6">
        <div className="flex items-center gap-2 text-[#38BDF8]">
          <GraduationCap className="h-5 w-5" />
          <h2 className="text-base font-semibold text-white">
            Coaching Programmes ({programmes.length})
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {programmes.map((p) => (
            <div key={p._id} className="rounded-2xl border border-white/10 bg-[#071426] p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[#D4AF37]">{p.code}</span>
                {p.isEnrolled && (
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                    Enrolled
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-white">{p.title}</h3>
              <p className="mt-1 text-slate-300">{p.description}</p>
              <p className="mt-2 text-[11px] text-[#7DD3FC]">{p.scheduleSummary}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Appointments */}
      <div className="glass-obsidian rounded-3xl p-6">
        <div className="flex items-center gap-2 text-[#D4AF37]">
          <Calendar className="h-5 w-5" />
          <h2 className="text-base font-semibold text-white">Appointments</h2>
        </div>
        <form onSubmit={handleBookAppointment} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Session topic (e.g. NPTE Pacing Review)"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
          />
          <input
            type="datetime-local"
            required
            value={scheduledFor}
            onChange={(e) => setScheduledFor(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#071426] px-3 py-2 text-xs text-white"
          />
          <button type="submit" className="btn-gold rounded-xl px-4 py-2 text-xs font-semibold">
            Request Appointment
          </button>
        </form>
        {bookingMsg && <p className="mt-2 text-xs text-emerald-300">{bookingMsg}</p>}
        <div className="mt-4 space-y-2">
          {appointments.map((a) => (
            <div
              key={a._id}
              className="flex flex-wrap items-center justify-between rounded-xl border border-white/10 bg-[#071426] px-4 py-2.5 text-xs"
            >
              <div>
                <strong className="text-white">{a.topic}</strong>
                <span className="ml-2 text-slate-400">
                  with {a.hostName} · {new Date(a.scheduledFor).toLocaleString()}
                </span>
              </div>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-slate-200">
                {a.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function StudentGuidancePage() {
  return (
    <PageShell
      currentPath="/student/guidance/"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Student Portal", path: "/student/" },
        { name: "Mentor Guidance", path: "/student/guidance/" },
      ]}
    >
      <section className="stage-sapphire-dark min-h-[70vh]">
        <ProtectedRoute requiredAccountType="student">
          <StudentPortalLayout>
            <GuidanceContent />
          </StudentPortalLayout>
        </ProtectedRoute>
      </section>
    </PageShell>
  );
}
